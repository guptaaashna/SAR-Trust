import math


class FaultVerifier:

    def verify(self, status, level,
               reference_level=None,
               reference_verified=False):

        if status != "SUSPECTED_STUCK":
            return status

        if not reference_verified:
            return "SUSPECTED_STUCK"

        for value in (level, reference_level):
            if (
                isinstance(value, bool)
                or not isinstance(value, (int, float))
                or not math.isfinite(value)
                or not 0 <= value <= 4
            ):
                return "SUSPECTED_STUCK"

        if abs(level - reference_level) > 0.2:
            return "CONFIRMED_STUCK"

        return "SUSPECTED_STUCK"