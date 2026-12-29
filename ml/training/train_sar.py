import argparse
import json
from pathlib import Path

import numpy as np
import pandas as pd
import joblib
from sklearn.ensemble import RandomForestClassifier

ROOT = Path(__file__).resolve().parents[1]


def train(data_dir):
    with open(ROOT / "config/training_config.json") as f:
        config = json.load(f)

    settings = config["sar_model"]
    features = settings["features"]

    files = sorted(data_dir.glob("*.npz"))

    if not files:
        raise ValueError("No NPZ training files found")

    rng = np.random.default_rng(config["random_state"])

    X_samples = []
    y_samples = []

    for file in files:
        with np.load(file, allow_pickle=False) as data:
            X = data["X"]
            y = data["y"]

        if X.ndim != 2 or X.shape[1] != len(features):
            raise ValueError(f"Invalid feature shape: {file.name}")

        if y.ndim != 1 or len(X) != len(y):
            raise ValueError(f"Feature-label mismatch: {file.name}")

        valid = np.isfinite(X).all(axis=1) & np.isin(y, [0, 1])

        X = X[valid]
        y = y[valid]

        for label in [0, 1]:
            indices = np.flatnonzero(y == label)

            if len(indices) == 0:
                continue

            selected = rng.choice(
                indices,
                size=min(1000, len(indices)),
                replace=False
            )

            X_samples.append(X[selected])
            y_samples.append(y[selected])

        print("Processed:", file.name)

    if not X_samples:
        raise ValueError("No valid training pixels found")

    X_train = pd.DataFrame(
        np.concatenate(X_samples),
        columns=features
    )

    y_train = np.concatenate(y_samples)

    if len(np.unique(y_train)) != 2:
        raise ValueError("Both water and non-water classes required")

    model = RandomForestClassifier(
        n_estimators=settings["n_estimators"],
        random_state=config["random_state"],
        class_weight="balanced",
        n_jobs=-1,
        max_depth=20
    )

    model.fit(X_train, y_train)

    model_dir = ROOT / "models"
    model_dir.mkdir(parents=True, exist_ok=True)

    joblib.dump(
        model,
        model_dir / "sar_flood_model.joblib"
    )

    print("\nTraining images:", len(files))
    print("Training pixels:", len(X_train))
    print("Class distribution:")
    print(pd.Series(y_train).value_counts())
    print("SAR flood model trained successfully!")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--data-dir",
        type=Path,
        required=True
    )

    args = parser.parse_args()
    train(args.data_dir)