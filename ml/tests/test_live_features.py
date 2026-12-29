import sys
from pathlib import Path

import numpy as np
import pandas as pd

sys.path.insert(
    0, str(Path(__file__).resolve().parents[1])
)

from utils.feature_pipeline import SensorFeaturePipeline

pipeline = SensorFeaturePipeline(window_size=10)

readings = (
    [2.0 + i * 0.01 for i in range(12)]
    + [None]
    + [2.5] * 12
)

offline = pd.DataFrame({
    "heartbeat": 1,
    "water_level_m": readings
})

offline["water_level_missing"] = (
    offline["water_level_m"].isna().astype(int)
)

offline["level_change"] = (
    offline["water_level_m"].diff()
)

offline["rolling_std"] = (
    offline["water_level_m"]
    .rolling(10, min_periods=10).std()
)

features = [
    "heartbeat",
    "water_level_missing",
    "level_change",
    "rolling_std"
]

live = []

for level in readings:
    result = pipeline.transform({
        "sensor_id": "WL_001",
        "water_level_m": level,
        "heartbeat": 1
    })

    live.append(result)

live = pd.concat(live, ignore_index=True)

np.testing.assert_allclose(
    offline[features].to_numpy(),
    live[features].to_numpy(),
    equal_nan=True,
    atol=1e-10
)

print("Offline vs Live Feature Matching: PASS")

pipeline.reset("WL_001")

result = pipeline.transform({
    "sensor_id": "WL_001",
    "water_level_m": 2.0,
    "heartbeat": 1
})

assert pd.isna(result.iloc[0]["rolling_std"])
assert pd.isna(result.iloc[0]["level_change"])

print("Sensor History Reset: PASS")
print("All Feature Compatibility Tests: PASS")