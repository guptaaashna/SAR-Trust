import csv
from datetime import datetime, timezone
from pathlib import Path

LOG_DIR = Path(__file__).parent / "logs"
LOG_DIR.mkdir(exist_ok=True)

LOG_FILE = LOG_DIR / "sensor_logs.csv"

def log_data(sensor_id, level, actual_status, detected_status,
             heartbeat, trust, reason, decision):

    new_file = not LOG_FILE.exists()

    with open(LOG_FILE, "a", newline="", encoding="utf-8") as file:
        writer = csv.writer(file)

        if new_file:
            writer.writerow([
                "timestamp", "sensor_id", "water_level_m",
                "actual_status", "detected_status", "heartbeat",
                "trust_score", "fault_reason", "data_source",
                "system_action", "decision_reason"
            ])

        writer.writerow([
            datetime.now(timezone.utc).isoformat(),
            sensor_id, level, actual_status, detected_status,
            heartbeat, trust, reason, decision["source"],
            decision["action"], decision["reason"]
        ])