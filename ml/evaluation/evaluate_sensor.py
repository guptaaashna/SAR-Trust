import argparse
import json
from pathlib import Path

import pandas as pd
import joblib

from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix
)

ROOT = Path(__file__).resolve().parents[1]


def evaluate(data_dir):

    with open(ROOT / "config/training_config.json") as f:
        config = json.load(f)

    settings = config["sensor_model"]

    test_data = pd.read_csv(
        data_dir / "sensor_test.csv"
    )

    model = joblib.load(
        ROOT / "models/sensor_fault_model.joblib"
    )

    X_test = test_data[settings["features"]]
    y_test = test_data[settings["target"]]

    predictions = model.predict(X_test)

    accuracy = accuracy_score(y_test, predictions)

    report = classification_report(
        y_test,
        predictions,
        output_dict=True,
        zero_division=0
    )

    labels = sorted(set(y_test) | set(predictions))

    matrix = confusion_matrix(
        y_test, predictions, labels=labels
    )

    results = ROOT / "results"
    results.mkdir(parents=True, exist_ok=True)

    pd.DataFrame(report).transpose().to_csv(
        results / "sensor_classification_report.csv"
    )

    pd.DataFrame(
        matrix, index=labels, columns=labels
    ).to_csv(
        results / "sensor_confusion_matrix.csv"
    )

    pd.DataFrame({
        "actual": y_test,
        "predicted": predictions
    }).to_csv(
        results / "sensor_predictions.csv",
        index=False
    )

    print("Accuracy:", accuracy)

    print(classification_report(
        y_test, predictions, zero_division=0
    ))

    print("Evaluation results saved!")


if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--data-dir",
        type=Path,
        required=True
    )

    args = parser.parse_args()
    evaluate(args.data_dir)