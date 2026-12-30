import sys
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from ml.utils.feature_pipeline import SensorFeaturePipeline
from model_loader import ModelLoader


class MLInference:

    def __init__(self):

        self.loader = ModelLoader()
        self.loader.load_all()
        self.pipeline = SensorFeaturePipeline()

        self.features = [
            "heartbeat",
            "water_level_missing",
            "level_change",
            "rolling_std"
        ]

    def process_telemetry(self, telemetry):

        features = self.pipeline.transform(telemetry)

        return self.predict_sensor(features)

    def predict_sensor(self, features):

        if not self.loader.is_ready("sensor"):
            return {
                "status": "MODEL_UNAVAILABLE",
                "prediction": None,
                "confidence": None
            }

        try:

            model = self.loader.get_model("sensor")

            if isinstance(features, pd.DataFrame):
                data = features[self.features]
            else:
                data = pd.DataFrame(
                    [features],
                    columns=self.features
                )

            prediction = model.predict(data)[0]
            confidence = float(
                model.predict_proba(data)[0].max()
            )

            return {
                "status": "PREDICTED",
                "prediction": str(prediction),
                "confidence": confidence
            }

        except Exception as error:

            return {
                "status": "INFERENCE_ERROR",
                "prediction": None,
                "confidence": None,
                "error": str(error)
            }

    def reset(self, sensor_id):

        self.pipeline.reset(sensor_id)

    def get_model_status(self):

        return self.loader.get_status()


if __name__ == "__main__":

    inference = MLInference()

    sample = {
        "sensor_id": "WL_001",
        "water_level_m": 2.1,
        "heartbeat": 1
    }

    print(inference.process_telemetry(sample))
    print(inference.get_model_status())