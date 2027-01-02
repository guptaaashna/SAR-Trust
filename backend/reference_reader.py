import json
import math
import time
from pathlib import Path


class ReferenceReader:

    def __init__(self):
        self.path = Path(__file__).with_name(
            "reference_metadata.json"
        )

    def get_reference(self, sensor_id):

        try:
            data = json.loads(
                self.path.read_text(encoding="utf-8")
            )

            if (
                data.get("enabled") is not True
                or data.get("verified") is not True
                or data.get("sensor_id") != sensor_id
                or data.get("source") != "SIMULATED_REFERENCE"
            ):
                return None, False

            level = data.get("reference_level_m")
            timestamp = data.get("timestamp")

            for value in (level, timestamp):
                if (
                    isinstance(value, bool)
                    or not isinstance(value, (int, float))
                    or not math.isfinite(value)
                ):
                    return None, False

            if not 0 <= level <= 4:
                return None, False

            age = time.time() - timestamp

            if not 0 <= age <= 60:
                return None, False

            return level, True

        except (OSError, ValueError, TypeError, AttributeError):
            return None, False