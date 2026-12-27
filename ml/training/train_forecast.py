import argparse
from pathlib import Path

import pandas as pd
import joblib

from sklearn.ensemble import GradientBoostingRegressor

ROOT = Path(__file__).resolve().parents[1]


def prepare_data(df, value_column):

    df = df.copy()

    df = df[
        df["parameter_code"].astype(str).str.zfill(5) == "00065"
    ].copy()

    df["datetime"] = pd.to_datetime(
        df["datetime"], utc=True
    )

    df = df.sort_values(
        ["station_id", "datetime"]
    )

    groups = df.groupby("station_id")

    df["target"] = groups[value_column].shift(-1)
    df["target_date"] = groups["datetime"].shift(-1)

    df = df[
        df["target_date"] - df["datetime"]
        == pd.Timedelta(days=1)
    ]

    features = [
        value_column,
        "lag_1_day",
        "lag_7_days",
        "rolling_mean_7",
        "rolling_std_7"
    ]

    df = df.dropna(subset=features + ["target"])

    return df, features


def train(data_dir, value_column):

    raw = pd.read_csv(
        data_dir / "river_train.csv",
        dtype={"station_id": str, "parameter_code": str}
    )

    data, features = prepare_data(raw, value_column)

    if data.empty:
        raise ValueError("No valid forecasting records")

    models = {}

    for station, group in data.groupby("station_id"):

        if len(group) < 100:
            continue

        model = GradientBoostingRegressor(
            n_estimators=100,
            learning_rate=0.05,
            max_depth=3,
            random_state=42
        )

        model.fit(
            group[features],
            group["target"]
        )

        models[station] = model

        print("Station:", station)
        print("Training records:", len(group))

    if not models:
        raise ValueError("Insufficient training data")

    model_dir = ROOT / "models"
    model_dir.mkdir(parents=True, exist_ok=True)

    joblib.dump({
        "models": models,
        "features": features,
        "value_column": value_column,
        "forecast_horizon_days": 1
    }, model_dir / "river_forecast_model.joblib")

    print("River forecasting models saved!")


if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--data-dir",
        type=Path,
        required=True
    )

    parser.add_argument(
        "--value-column",
        required=True
    )

    args = parser.parse_args()

    train(args.data_dir, args.value_column)