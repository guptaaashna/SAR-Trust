from collections import deque
import statistics
import math


class FaultDetector:

    def __init__(self):
        self.readings = deque(maxlen=10)
        self.spike_threshold = 0.75
        self.stuck_variance = 0.0001

    def detect(self, level, reference_level=None):

        # 1. Sensor range validation
        if (
            not isinstance(level, (int, float))
            or isinstance(level, bool)
            or not math.isfinite(level)
            or not 0 <= level <= 4
        ):
            self.readings.clear()
            return "SENSOR_FAILURE", 0, "Invalid sensor reading"

        # 2. Sudden spike detection
        if len(self.readings) >= 3:

            baseline = statistics.median(
                list(self.readings)[-3:]
            )

            difference = abs(level - baseline)

            if difference > self.spike_threshold:
                return (
                    "SUSPECTED_SPIKE",
                    20,
                    "Sudden abnormal water level change"
                )

        self.readings.append(level)

        # 3. Initial monitoring
        if len(self.readings) < 10:
            return "MONITORING", 80, "Collecting readings"

        # 4. Stuck sensor detection
        variance = statistics.pvariance(self.readings)

        if variance < self.stuck_variance:

            if (
                isinstance(reference_level, (int, float))
                and not isinstance(reference_level, bool)
                and math.isfinite(reference_level)
                and 0 <= reference_level <= 4
            ):

                difference = abs(level - reference_level)

                if difference > 0.2:
                    return (
                        "SUSPECTED_STUCK",
                        20,
                        "Constant reading disagrees with reference"
                    )

                return (
                    "NORMAL",
                    90,
                    "Stable reading agrees with reference"
                )

            return (
                "SUSPECTED_STUCK",
                40,
                "Constant readings - verification required"
            )

        # 5. Normal operation
        return "NORMAL", 100, "Readings varying normally"