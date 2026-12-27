import argparse
import sys
from pathlib import Path

import pandas as pd
import numpy as np
import joblib

from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error,
    r2_score
)

ROOT = Path(__file__).resolve().parents[1]

sys.path.insert(0, str(ROOT))

from training.train_forecast import prepare_data


def evaluate(data_dir, split):

    artifact = joblib.load(
        ROOT / "models/river_forecast_model.joblib"
    )

    raw = pd.read_csv(
        data_dir / f"river_{split}.csv",
        dtype={
            "station_id": str,
            "parameter_code": str
        }
    )

    data, features = prepare_data(
        raw, artifact["value_column"]
    )

    records = []
    prediction_frames = []

    for station, group in data.groupby("station_id"):

        if station not in artifact["models"]:
            continue

        model = artifact["models"][station]

        actual = group["target"]
        predicted = model.predict(group[features])

        baseline = group[artifact["value_column"]]

        records.append({
            "station_id": station,
            "samples": len(group),
            "MAE": mean_absolute_error(actual, predicted),
            "RMSE": np.sqrt(
                mean_squared_error(actual, predicted)
            ),
            "R2": r2_score(actual, predicted)
                if len(group) > 1 else np.nan,
            "baseline_MAE": mean_absolute_error(
                actual, baseline
            )
        })

        prediction_frames.append(pd.DataFrame({
            "station_id": station,
            "date": group["target_date"],
            "actual": actual,
            "predicted": predicted,
            "baseline": baseline
        }))

    if not records:
        raise ValueError("No valid evaluation records")

    results = ROOT / "results" / f"forecast_{split}"
    results.mkdir(parents=True, exist_ok=True)

    report = pd.DataFrame(records)

    report.to_csv(
        results / "forecast_metrics.csv",
        index=False
    )

    pd.concat(
        prediction_frames, ignore_index=True
    ).to_csv(
        results / "forecast_predictions.csv",
        index=False
    )

    print(report.to_string(index=False))
    print("Forecast evaluation completed!")


if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--data-dir",
        type=Path,
        required=True
    )

    parser.add_argument(
        "--split",
        choices=["valid", "test"],
        required=True
    )

    args = parser.parse_args()

    evaluate(args.data_dir, args.split)