import argparse
from pathlib import Path

import numpy as np
import pandas as pd
import joblib

from sklearn.metrics import confusion_matrix

ROOT = Path(__file__).resolve().parents[1]


def evaluate(data_dir):

    model = joblib.load(
        ROOT / "models/sar_flood_model.joblib"
    )

    features = ["VV", "VH", "VV_minus_VH"]

    files = sorted(data_dir.rglob("*.csv"))

    if not files:
        raise ValueError("No evaluation files found")

    matrix = np.zeros((2, 2), dtype=np.int64)
    image_results = []

    for file in files:

        df = pd.read_csv(file)
        df = df[features + ["label"]]
        df = df.replace([np.inf, -np.inf], np.nan)
        df = df.dropna()
        df = df[df["label"].isin([0, 1])]

        if df.empty:
            continue

        predictions = model.predict(df[features])

        cm = confusion_matrix(
            df["label"], predictions, labels=[0, 1]
        )

        matrix += cm

        tn, fp, fn, tp = cm.ravel()

        union = tp + fp + fn

        image_results.append({
            "image": str(file.relative_to(data_dir)),
            "valid_pixels": len(df),
            "accuracy": (tp + tn) / len(df),
            "water_iou": tp / union if union else np.nan
        })

    tn, fp, fn, tp = matrix.ravel()
    total = matrix.sum()

    if total == 0:
        raise ValueError("No valid evaluation pixels")

    metrics = {
        "accuracy": (tp + tn) / total,
        "precision": tp / max(tp + fp, 1),
        "recall": tp / max(tp + fn, 1),
        "f1_score": 2 * tp / max(2 * tp + fp + fn, 1),
        "water_iou": tp / max(tp + fp + fn, 1)
    }

    results = ROOT / "results" / data_dir.name
    results.mkdir(parents=True, exist_ok=True)

    pd.DataFrame([metrics]).to_csv(
        results / "sar_metrics.csv", index=False
    )

    pd.DataFrame(
        matrix,
        index=["Actual Non-Water", "Actual Water"],
        columns=["Predicted Non-Water", "Predicted Water"]
    ).to_csv(results / "sar_confusion_matrix.csv")

    pd.DataFrame(image_results).to_csv(
        results / "sar_image_results.csv", index=False
    )

    for name, value in metrics.items():
        print(f"{name}: {value:.4f}")

    print("SAR evaluation completed!")


if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--data-dir",
        type=Path,
        required=True
    )

    args = parser.parse_args()
    evaluate(args.data_dir)