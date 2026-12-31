from threading import Lock
from datetime import datetime, timezone
from copy import deepcopy

lock = Lock()

state = {
    "sensor_id": "WL_001",
    "water_level_m": None,
    "heartbeat": None,
    "actual_status": "UNKNOWN",
    "detected_status": "WAITING_FOR_DATA",
    "trust_score": None,
    "reason": "Waiting for sensor telemetry",
    "data_source": "UNAVAILABLE",
    "system_action": "WAIT",
    "decision_reason": None,
    "communication_status": "WAITING",
    "ml_status": "NOT_INITIALIZED",
    "ml_prediction": None,
    "ml_confidence": None,
    "model_status": {},
    "accepted_packets": 0,
    "blocked_packets": 0,
    "security_status": "WAITING",
    "hmac_status": "NOT_VERIFIED",
    "timestamp_status": "NOT_VERIFIED",
    "replay_status": "NOT_VERIFIED",
    "last_security_alert": None,
    "last_updated": None
}


def update_state(**values):

    with lock:
        state.update(values)
        state["last_updated"] = datetime.now(
            timezone.utc
        ).isoformat()


def get_state():

    with lock:
        return deepcopy(state)