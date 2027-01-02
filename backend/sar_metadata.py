import json
from pathlib import Path
from datetime import datetime, timezone
import math


class SARMetadata:

    def __init__(self):
        self.path = Path(__file__).resolve().parent / "sar_metadata.json"

    def get_metadata(self):

        unavailable = {
            "available": False,
            "age_hours": None,
            "quality": None
        }

        if not self.path.exists():
            return unavailable

        try:
            data = json.loads(
                self.path.read_text(encoding="utf-8")
            )

            if data.get("available") is not True:
                return unavailable

            acquired = datetime.fromisoformat(
                data["acquisition_time"].replace("Z", "+00:00")
            )

            if acquired.tzinfo is None:
                return unavailable

            age = (
                datetime.now(timezone.utc) - acquired
            ).total_seconds() / 3600

            if not math.isfinite(age):
                return unavailable

            return {
                "available": True,
                "age_hours": age,
                "quality": data.get("quality")
            }

        except (OSError, ValueError, TypeError, KeyError, AttributeError):
            return unavailable