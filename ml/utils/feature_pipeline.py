from collections import deque
import math

import numpy as np
import pandas as pd


class SensorFeaturePipeline:

    def __init__(self, window_size=10):
        self.window_size = window_size
        self.history = {}

    def transform(self, telemetry):

        sensor_id = telemetry["sensor_id"]
        heartbeat = telemetry.get("heartbeat", 0)
        level = telemetry.get("water_level_m")

        if sensor_id not in self.history:
            self.history[sensor_id] = deque(
                maxlen=self.window_size
            )

        history = self.history[sensor_id]

        try:
            level = float(level)

            if not math.isfinite(level):
                level = np.nan

        except (TypeError, ValueError):
            level = np.nan

        missing = int(pd.isna(level))

        previous = history[-1] if history else np.nan

        level_change = (
            level - previous
            if not pd.isna(level)
            and not pd.isna(previous)
            else np.nan
        )

        history.append(level)

        valid = [
            value for value in history
            if not pd.isna(value)
        ]

        rolling_std = (
            np.std(valid, ddof=1)
            if len(valid) == self.window_size
            else np.nan
        )

        return pd.DataFrame([{
            "heartbeat": heartbeat,
            "water_level_missing": missing,
            "level_change": level_change,
            "rolling_std": rolling_std
        }])

    def reset(self, sensor_id):
        self.history.pop(sensor_id, None)