from pathlib import Path
import joblib


class ModelLoader:

    def __init__(self):

        self.model_dir = (
            Path(__file__).resolve().parents[1]
            / "ml" / "models"
        )

        self.model_files = {
            "sensor": "sensor_fault_model.joblib",
            "sar": "sar_flood_model.joblib",
            "forecast": "river_forecast_model.joblib"
        }

        self.models = {}
        self.status = {}

    def load_all(self):

        for name, filename in self.model_files.items():

            self.models[name] = None
            path = self.model_dir / filename

            if not path.exists():

                self.status[name] = "NOT_TRAINED"
                print(f"{name.upper()}: Model not available")
                continue

            try:

                self.models[name] = joblib.load(path)
                self.status[name] = "LOADED"

                print(f"{name.upper()}: Model loaded")

            except Exception as error:

                self.status[name] = "LOAD_ERROR"

                print(f"{name.upper()}: {error}")

        return self.status

    def get_model(self, name):

        return self.models.get(name)

    def is_ready(self, name):

        return (
            self.status.get(name) == "LOADED"
            and self.models.get(name) is not None
        )

    def get_status(self):

        return self.status.copy()


if __name__ == "__main__":

    loader = ModelLoader()

    loader.load_all()

    print("\nML Model Status:")

    for name, status in loader.get_status().items():

        print(f"{name}: {status}")