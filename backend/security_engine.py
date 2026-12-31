import hashlib
import hmac
import json
import secrets
import time
from pathlib import Path

KEY_FILE = Path(__file__).parent / "demo_device_secret.key"

if not KEY_FILE.exists():
    with KEY_FILE.open("x") as file:
        file.write(secrets.token_hex(32))

KEY = bytes.fromhex(KEY_FILE.read_text().strip())


class SecurityEngine:

    def __init__(self):
        self.seen = {}
        self.alerts = []

    def signature(self, data):
        message = json.dumps(
            data, sort_keys=True,
            separators=(",", ":")
        ).encode()

        return hmac.new(
            KEY, message, hashlib.sha256
        ).hexdigest()

    def sign(self, payload):
        packet = {
            "payload": payload,
            "timestamp": int(time.time()),
            "nonce": secrets.token_hex(16)
        }

        packet["signature"] = self.signature(packet)
        return packet

    def reject(self, reason):
        self.alerts.append(reason)
        return "BLOCKED", reason

    def verify(self, packet):
        if not isinstance(packet, dict):
            return self.reject("Invalid packet")

        data = packet.copy()
        received = data.pop("signature", "")

        if not isinstance(received, str):
            return self.reject("Invalid signature")

        if not hmac.compare_digest(
            received, self.signature(data)
        ):
            return self.reject(
                "Authentication or integrity failure"
            )

        payload = data.get("payload")
        timestamp = data.get("timestamp")
        nonce = data.get("nonce")

        if not isinstance(payload, dict):
            return self.reject("Invalid payload")

        if payload.get("sensor_id") != "WL_001":
            return self.reject("Unknown device")

        if type(timestamp) is not int:
            return self.reject("Invalid timestamp")

        if not isinstance(nonce, str) or not nonce:
            return self.reject("Invalid nonce")

        now = int(time.time())

        print("ESP32 Timestamp:", timestamp)
        print("Backend Timestamp:", now)
        print("Clock Difference:", now - timestamp, "seconds")

        if abs(now - timestamp) > 60:
            return self.reject("Expired packet")

        self.seen = {
            n: expiry for n, expiry in self.seen.items()
            if expiry >= now
        }

        if nonce in self.seen:
            return self.reject("Replay attack detected")

        self.seen[nonce] = timestamp + 60

        return "ACCEPTED", "Authenticated packet"


if __name__ == "__main__":

    engine = SecurityEngine()

    packet = engine.sign({
        "sensor_id": "WL_001",
        "water_level_m": 2.5
    })

    print("Valid packet:", engine.verify(packet))

    print("Replay packet:", engine.verify(packet))

    modified = engine.sign({
        "sensor_id": "WL_001",
        "water_level_m": 2.5
    })

    modified["payload"]["water_level_m"] = 4.0

    print("Modified packet:", engine.verify(modified))

    unknown = engine.sign({
        "sensor_id": "UNKNOWN",
        "water_level_m": 2.5
    })

    print("Unknown device:", engine.verify(unknown))

    expired = engine.sign({
        "sensor_id": "WL_001",
        "water_level_m": 2.5
    })

    expired["timestamp"] -= 120
    expired.pop("signature")
    expired["signature"] = engine.signature(expired)

    print("Expired packet:", engine.verify(expired))

    print("IDS Alerts:", engine.alerts)