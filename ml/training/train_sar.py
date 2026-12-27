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
    target = settings["target"]

    files = sorted(data_dir.rglob("*.csv"))

    if not files:
        raise ValueError("No training feature files found")

    rng = np.random.default_rng(config["random_state"])
    samples = []

    for file in files:

        df = pd.read_csv(file)

        df = df[features + [target]]
        df = df.replace([np.inf, -np.inf], np.nan)
        df = df.dropna()
        df = df[df[target].isin([0, 1])]

        for label, group in df.groupby(target):

            sample = group.sample(
                n=min(1000, len(group)),
                random_state=int(rng.integers(0, 1000000))
            )

            samples.append(sample)

    if not samples:
        raise ValueError("No valid training pixels")

    data = pd.concat(samples, ignore_index=True)

    X_train = data[features]
    y_train = data[target]

    if y_train.nunique() != 2:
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

    print("Training pixels:", len(data))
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