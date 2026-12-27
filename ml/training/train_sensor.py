import argparse
import json
from pathlib import Path

import pandas as pd
import joblib

from sklearn.ensemble import RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline


ROOT = Path(__file__).resolve().parents[1]


def train(data_dir):

    with open(ROOT / "config/training_config.json") as f:
        config = json.load(f)

    settings = config["sensor_model"]

    train_data = pd.read_csv(
        data_dir / "sensor_train.csv"
    )

    features = settings["features"]
    target = settings["target"]

    X_train = train_data[features]
    y_train = train_data[target]

    model = Pipeline([
        ("imputer", SimpleImputer(
            strategy="median",
            add_indicator=True
        )),
        ("classifier", RandomForestClassifier(
            n_estimators=settings["n_estimators"],
            random_state=config["random_state"],
            class_weight="balanced",
            n_jobs=-1
        ))
    ])

    model.fit(X_train, y_train)

    model_dir = ROOT / "models"
    model_dir.mkdir(parents=True, exist_ok=True)

    joblib.dump(
        model,
        model_dir / "sensor_fault_model.joblib"
    )

    print("Sensor model trained successfully!")


if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--data-dir",
        type=Path,
        required=True
    )

    args = parser.parse_args()
    train(args.data_dir)