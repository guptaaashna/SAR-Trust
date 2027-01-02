import argparse
from pathlib import Path

import numpy as np
import pandas as pd
import joblib
from sklearn.metrics import confusion_matrix

ROOT = Path(__file__).resolve().parents[1]

FEATURES = ["VV", "VH", "VV_minus_VH"]


def divide(a, b):
    return a / b if b else np.nan


def evaluate(data_dir):
    model_path = ROOT / "models/sar_flood_model.joblib"

    if not model_path.exists():
        raise FileNotFoundError("Train the SAR model first")

    model = joblib.load(model_path)

    files = sorted(data_dir.glob("*.npz"))

    if not files:
        raise ValueError("No NPZ evaluation files found")

    total_cm = np.zeros((2, 2), dtype=np.int64)
    image_results = []

    for file in files:
        with np.load(file, allow_pickle=False) as data:
            X = data["X"]
            y = data["y"]

        if X.ndim != 2 or X.shape[1] != len(FEATURES):
            raise ValueError(f"Invalid feature shape: {file.name}")

        if y.ndim != 1 or len(X) != len(y):
            raise ValueError(f"Feature-label mismatch: {file.name}")

        valid = np.isfinite(X).all(axis=1) & np.isin(y, [0, 1])

        X = X[valid]
        y = y[valid]

        if len(y) == 0:
            print("Skipped:", file.name)
            continue

        X = pd.DataFrame(X, columns=FEATURES)

        predictions = model.predict(X)

        cm = confusion_matrix(y, predictions, labels=[0, 1])
        total_cm += cm

        tn, fp, fn, tp = cm.ravel()

        image_results.append({
            "image": file.name,
            "valid_pixels": len(y),
            "accuracy": divide(tp + tn, cm.sum()),
            "iou": divide(tp, tp + fp + fn)
        })

        print("Evaluated:", file.name)

    if total_cm.sum() == 0:
        raise ValueError("No valid evaluation pixels found")

    tn, fp, fn, tp = total_cm.ravel()

    metrics = {
        "split": data_dir.name,
        "images_evaluated": len(image_results),
        "total_pixels": int(total_cm.sum()),
        "accuracy": divide(tp + tn, total_cm.sum()),
        "precision": divide(tp, tp + fp),
        "recall": divide(tp, tp + fn),
        "f1_score": divide(2 * tp, 2 * tp + fp + fn),
        "iou": divide(tp, tp + fp + fn)
    }

    results_dir = ROOT / "results" / data_dir.name
    results_dir.mkdir(parents=True, exist_ok=True)

    pd.DataFrame([metrics]).to_csv(
        results_dir / "sar_metrics.csv", index=False
    )

    pd.DataFrame(
        total_cm,
        index=["Actual_Non_Water", "Actual_Water"],
        columns=["Predicted_Non_Water", "Predicted_Water"]
    ).to_csv(results_dir / "sar_confusion_matrix.csv")

    pd.DataFrame(image_results).to_csv(
        results_dir / "sar_image_results.csv", index=False
    )

    print("\nSAR Evaluation Results:")

    for key, value in metrics.items():
        print(f"{key}: {value}")

    print("\nResults saved to:", results_dir)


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
        default="valid"
    )
    args = parser.parse_args()
    evaluate(Path(args.data_dir) if Path(args.data_dir).name in ("valid", "test") else Path(args.data_dir) / args.split)