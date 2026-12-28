import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from utils.feature_pipeline import SensorFeaturePipeline

pipeline = SensorFeaturePipeline(window_size=10)

readings = [1.98, 2.01, 2.05, 2.05, 2.05, None]

expected = [
    "heartbeat",
    "water_level_missing",
    "level_change",
    "rolling_std"
]

for level in readings:
    telemetry = {
        "sensor_id": "WL_001",
        "water_level_m": level,
        "heartbeat": 1
    }

    features = pipeline.transform(telemetry)

    assert features.columns.tolist() == expected
    assert features.iloc[0]["water_level_missing"] == int(level is None)

    print("\nWater Level:", level)
    print(features.to_string(index=False))

print("\nLive Feature Compatibility: PASS")