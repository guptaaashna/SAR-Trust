from pathlib import Path
import pandas as pd


class DataLoader:

    def __init__(self, data_dir):

        self.data_dir = Path(data_dir)

        if not self.data_dir.is_dir():
            raise FileNotFoundError(
                f"Dataset folder not found: {self.data_dir}"
            )

    def load_csv(self, filename, required_columns=None):

        path = self.data_dir / filename

        if not path.is_file():
            raise FileNotFoundError(
                f"File not found: {path}"
            )

        df = pd.read_csv(path)

        if df.empty:
            raise ValueError(f"Empty dataset: {filename}")

        if required_columns:

            missing = [
                col for col in required_columns
                if col not in df.columns
            ]

            if missing:
                raise ValueError(
                    f"Missing columns: {missing}"
                )

        print(f"Loaded: {filename}")
        print(f"Shape: {df.shape}")

        return df

    def list_csv_files(self):

        return sorted(self.data_dir.rglob("*.csv"))

    def validate_files(self, filenames):

        return {
            name: (self.data_dir / name).is_file()
            for name in filenames
        }