class SARAvailability:

    def check(self, available, age_hours, quality):

        if not available:
            return "SAR_UNAVAILABLE", "No satellite data available"

        if age_hours is None or age_hours < 0:
            return "SAR_INVALID", "Invalid acquisition time"

        if age_hours > 24:
            return "SAR_OUTDATED", "Satellite data is too old"

        if quality not in ("GOOD", "POOR"):
            return "SAR_INVALID", "Unknown data quality"

        if quality == "POOR":
            return "SAR_REJECTED", "Poor image quality"

        return "SAR_READY", "Satellite data eligible for backup"


if __name__ == "__main__":

    sar = SARAvailability()

    print(sar.check(True, 6, "GOOD"))
    print(sar.check(True, 48, "GOOD"))
    print(sar.check(False, None, None))
    print(sar.check(True, 6, "POOR"))