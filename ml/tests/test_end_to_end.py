import sys
import shutil
import tempfile
import subprocess
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
rng = np.random.default_rng(42)

with tempfile.TemporaryDirectory() as temp:

    temp = Path(temp)
    ml = temp / "ml"

    for folder in ["training", "evaluation", "config", "utils"]:
        shutil.copytree(ROOT / folder, ml / folder)

    sensor = temp / "sensor"
    sar = temp / "sar"
    river = temp / "river"

    for folder in [sensor, sar, river]:
        folder.mkdir()

    # Dummy sensor dataset

    scenarios = [
        "Normal",
        "Sensor_Degradation",
        "Stuck_Sensor",
        "Sensor_Failure",
        "Communication_Failure",
        "False_Data_Injection"
    ]

    for split in ["train", "test"]:

        df = pd.DataFrame({
            "heartbeat": rng.integers(0, 2, 120),
            "water_level_missing": rng.integers(0, 2, 120),
            "level_change": rng.normal(0, 0.1, 120),
            "rolling_std": rng.random(120),
            "scenario": scenarios * 20,
            "episode_id": np.arange(120) +
                (0 if split == "train" else 120)
        })

        df.to_csv(
            sensor / f"sensor_{split}.csv",
            index=False
        )

    # Dummy SAR dataset

    for split in ["train", "valid", "test"]:

        folder = sar / split
        folder.mkdir()

        for i in range(3):

            vv = rng.normal(-15, 3, 100)
            vh = rng.normal(-20, 3, 100)

            X = np.column_stack([vv, vh, vv - vh])
            y = np.array([0, 1] * 50)

            np.savez_compressed(
                folder / f"image_{i}.npz",
                X=X.astype(np.float32),
                y=y.astype(np.uint8),
                valid_mask=np.ones((10, 10), dtype=bool)
            )

    # Dummy river dataset

    for split, year in [
        ("train", 2023),
        ("valid", 2024),
        ("test", 2025)
    ]:

        dates = pd.date_range(
            f"{year}-01-01", periods=180
        )

        values = 2 + np.sin(np.arange(180) / 10)

        df = pd.DataFrame({
            "station_id": "02358000",
            "parameter_code": "00065",
            "datetime": dates,
            "value_si": values,
            "unit_si": "m"
        })

        df["lag_1_day"] = df["value_si"].shift(1)
        df["lag_7_days"] = df["value_si"].shift(7)

        df["rolling_mean_7"] = (
            df["value_si"].rolling(7).mean()
        )

        df["rolling_std_7"] = (
            df["value_si"].rolling(7).std()
        )

        df.to_csv(
            river / f"river_{split}.csv",
            index=False
        )

    def run(script, *args):

        subprocess.run(
            [sys.executable, str(ml / script),
             *map(str, args)],
            check=True
        )

    # Sensor pipeline

    run("training/train_sensor.py",
        "--data-dir", sensor)

    run("evaluation/evaluate_sensor.py",
        "--data-dir", sensor)

    print("SENSOR END-TO-END: PASS")

    # SAR pipeline

    run("training/train_sar.py",
        "--data-dir", sar / "train")

    run("evaluation/evaluate_sar.py",
        "--data-dir", sar / "valid")

    run("evaluation/evaluate_sar.py",
        "--data-dir", sar / "test")

    print("SAR END-TO-END: PASS")

    # Forecasting pipeline

    run("training/train_forecast.py",
        "--data-dir", river,
        "--value-column", "value_si")

    for split in ["valid", "test"]:

        run("evaluation/evaluate_forecast.py",
            "--data-dir", river,
            "--split", split)

    print("FORECASTING END-TO-END: PASS")

print("\nALL END-TO-END TESTS PASSED")
print("Temporary test files cleaned up.")