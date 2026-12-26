from sar_availability import SARAvailability

class FallbackEngine:

    def __init__(self):
        self.sar = SARAvailability()

    def decide(self, status, trust, available=False,
               age_hours=None, quality=None):

        if status in ("COMMUNICATION_FAILURE", "SENSOR_FAILURE"):

            sar_status, reason = self.sar.check(
                available, age_hours, quality
            )

            if sar_status == "SAR_READY":
                return {
                    "source": "SAR_CANDIDATE",
                    "action": "REQUEST_SAR_PROCESSING",
                    "reason": reason
                }

            return {
                "source": "UNAVAILABLE",
                "action": "REQUEST_FALLBACK",
                "reason": sar_status + ": " + reason
            }

        if status == "SUSPECTED_STUCK":
            return {
                "source": "UNVERIFIED",
                "action": "VERIFY_SENSOR",
                "reason": "Possible stuck sensor fault"
            }

        if status == "NORMAL" and trust >= 80:
            return {
                "source": "GROUND_SENSOR",
                "action": "CONTINUE_MONITORING",
                "reason": "Sensor readings acceptable"
            }

        return {
            "source": "UNVERIFIED",
            "action": "WAIT",
            "reason": "Insufficient reliable data"
        }


if __name__ == "__main__":

    engine = FallbackEngine()

    print(engine.decide("NORMAL", 100))
    print(engine.decide("SUSPECTED_STUCK", 40))
    print(engine.decide("COMMUNICATION_FAILURE", 0,
                        True, 6, "GOOD"))
    print(engine.decide("COMMUNICATION_FAILURE", 0,
                        True, 48, "GOOD"))
    print(engine.decide("COMMUNICATION_FAILURE", 0))