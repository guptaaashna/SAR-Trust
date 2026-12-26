from collections import deque
import statistics
import math

class FaultDetector:
    def __init__(self):
        self.readings = deque(maxlen=10)

    def detect(self, level, reference_level=None):

        if (
            not isinstance(level, (int, float))
            or isinstance(level, bool)
            or not math.isfinite(level)
            or not 0 <= level <= 4
        ):
            self.readings.clear()
            return "SENSOR_FAILURE", 0, "Invalid reading"

        self.readings.append(level)

        if len(self.readings) < 10:
            return "MONITORING", 80, "Collecting readings"

        variance = statistics.pvariance(self.readings)

        if variance < 0.0001:

            if reference_level is not None:

                difference = abs(level - reference_level)

                if difference > 0.2:
                    return "SUSPECTED_STUCK", 20, \
                        "Constant reading disagrees with reference"

                return "NORMAL", 90, \
                    "Stable reading agrees with reference"

            return "SUSPECTED_STUCK", 40, \
                "Constant readings - verification required"

        return "NORMAL", 100, "Readings varying normally"