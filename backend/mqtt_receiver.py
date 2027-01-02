import paho.mqtt.client as mqtt
import json
import time
import math
from fault_verifier import FaultVerifier
from reference_reader import ReferenceReader
from threading import RLock
from sar_metadata import SARMetadata

from fault_detector import FaultDetector
from fallback_engine import FallbackEngine
from data_logger import log_data
from ml_inference import MLInference
from live_state import update_state
from security_engine import SecurityEngine

BROKER = "broker.hivemq.com"
PORT = 8883
TOPIC = "sartrust/demo/484288110581790721/telemetry"
SENSOR_ID = "WL_001"
TIMEOUT = 10

detector = FaultDetector()
fallback = FallbackEngine()
fault_verifier = FaultVerifier()
reference_reader = ReferenceReader()
sar_metadata = SARMetadata()
ml_engine = MLInference()
security = SecurityEngine()

state_lock = RLock()

last_received = time.monotonic()
communication_failed = False

accepted_packets = 0
blocked_packets = 0


def security_alert(reason):

    global blocked_packets

    blocked_packets += 1

    update_state(
        blocked_packets=blocked_packets,
        security_status="BLOCKED",
        last_security_alert=reason,
        hmac_status="FAILED" if reason in (
            "Invalid signature",
            "Authentication or integrity failure"
        ) else "NOT_REPORTED",
        timestamp_status="FAILED" if reason in (
            "Invalid timestamp", "Expired packet"
        ) else "NOT_REPORTED",
        replay_status="FAILED" if reason ==
            "Replay attack detected" else "NOT_REPORTED"
    )

    print("\nSECURITY ALERT")
    print("Packet BLOCKED:", reason)
    print("Total Blocked:", blocked_packets)


def on_connect(client, userdata, flags,
               reason_code, properties):

    with state_lock:

        if reason_code == 0:

            print("Secure MQTT Connected!")
            client.subscribe(TOPIC)

            update_state(
                communication_status="WAITING_FOR_DATA"
            )

        else:

            print("Connection failed:", reason_code)

            update_state(
                communication_status="CONNECTION_FAILED"
            )


def on_disconnect(client, userdata, disconnect_flags,
                  reason_code, properties):

    global communication_failed

    with state_lock:

        communication_failed = True

        detector.readings.clear()
        ml_engine.reset(SENSOR_ID)

        decision = fallback.decide(
            "COMMUNICATION_FAILURE", 0,
            **sar_metadata.get_metadata()
        )

        update_state(
            communication_status="DISCONNECTED",
            water_level_m=None,
            heartbeat=None,
            actual_status="UNKNOWN",
            detected_status="COMMUNICATION_FAILURE",
            trust_score=0,
            data_source=decision["source"],
            system_action=decision["action"],
            ml_status="NO_TELEMETRY",
            ml_prediction=None,
            ml_confidence=None,
            reason="MQTT disconnected",
            decision_reason=decision["reason"]
        )


def on_message(client, userdata, msg):

    global last_received
    global communication_failed
    global accepted_packets

    with state_lock:

        try:

            if len(msg.payload) > 4096:
                security_alert("Packet too large")
                return

            packet = json.loads(
                msg.payload.decode("utf-8")
            )

            security_status, security_reason = (
                security.verify(packet)
            )

            if security_status != "ACCEPTED":

                security_alert(security_reason)
                return

            data = packet["payload"]

            required = [
                "sensor_id",
                "water_level_m",
                "status",
                "heartbeat"
            ]

            if not all(key in data for key in required):
                raise ValueError(
                    "Missing telemetry fields"
                )

            if data["sensor_id"] != SENSOR_ID:
                raise ValueError(
                    "Unexpected sensor ID"
                )

            if type(data["heartbeat"]) is not int:
                raise ValueError("Invalid heartbeat")

            if data["heartbeat"] not in (0, 1):
                raise ValueError("Invalid heartbeat")

            if data["status"] not in (
                "NORMAL",
                "STUCK_SENSOR",
                "SENSOR_FAILURE"
            ):
                raise ValueError("Invalid sensor status")

            level = data["water_level_m"]

            if level is not None:

                if isinstance(level, bool):
                    raise ValueError(
                        "Invalid water level"
                    )

                if not isinstance(level, (int, float)):
                    raise ValueError(
                        "Invalid water level type"
                    )

                level = float(level)

                if not math.isfinite(level):
                    raise ValueError(
                        "Non-finite water level"
                    )

            data["water_level_m"] = level

            accepted_packets += 1

            update_state(
                accepted_packets=accepted_packets,
                blocked_packets=blocked_packets,
                security_status="ACCEPTED",
                hmac_status="VALID",
                timestamp_status="VALID",
                replay_status="PASSED"
            )

            print("\nSECURITY VERIFICATION PASSED")
            print("HMAC: VALID")
            print("Timestamp: VALID")
            print("Replay Check: PASSED")
            print("Accepted Packets:", accepted_packets)
            print("Blocked Packets:", blocked_packets)

            if communication_failed:

                print("COMMUNICATION RESTORED")

                detector.readings.clear()
                ml_engine.reset(SENSOR_ID)

                communication_failed = False

            last_received = time.monotonic()

            status, trust, reason = detector.detect(level)
            reference_level, reference_verified = reference_reader.get_reference(SENSOR_ID)

            status = fault_verifier.verify(status, level, reference_level, reference_verified)

            if status == "CONFIRMED_STUCK":
                trust = 0
                reason = "Simulated reference confirms stuck sensor"

            ml_result = ml_engine.process_telemetry(data)

            decision = fallback.decide(
                status, trust,
                **sar_metadata.get_metadata()
            )

            update_state(
                sensor_id=SENSOR_ID,
                water_level_m=level,
                heartbeat=data["heartbeat"],
                actual_status=data["status"],
                detected_status=status,
                trust_score=trust,
                reason=reason,
                data_source=decision["source"],
                system_action=decision["action"],
                decision_reason=decision["reason"],
                communication_status="ACTIVE",
                ml_status=ml_result["status"],
                ml_prediction=ml_result["prediction"],
                ml_confidence=ml_result["confidence"],
                model_status=ml_engine.get_model_status()
            )

            print("-----------------------------")
            print("Water Level:", level)
            print("Detected Status:", status)
            print("Trust Score:", trust)
            print("ML Status:", ml_result["status"])
            print("ML Prediction:", ml_result["prediction"])
            print("Data Source:", decision["source"])
            print("System Action:", decision["action"])
            print("Live API Updated")

            log_data(
                SENSOR_ID,
                level,
                data["status"],
                status,
                data["heartbeat"],
                trust,
                reason,
                decision
            )

        except (
            ValueError,
            KeyError,
            TypeError,
            OverflowError
        ) as error:

            security_alert(str(error))


def check_timeout():

    global communication_failed

    with state_lock:

        elapsed = time.monotonic() - last_received

        if elapsed >= TIMEOUT and not communication_failed:

            communication_failed = True

            detector.readings.clear()
            ml_engine.reset(SENSOR_ID)

            reason = "No valid telemetry for 10 seconds"

            decision = fallback.decide(
                "COMMUNICATION_FAILURE", 0,
                **sar_metadata.get_metadata()
            )

            update_state(
                water_level_m=None,
                heartbeat=None,
                actual_status="UNKNOWN",
                detected_status="COMMUNICATION_FAILURE",
                trust_score=0,
                reason=reason,
                communication_status="INACTIVE",
                data_source=decision["source"],
                system_action=decision["action"],
                decision_reason=decision["reason"],
                ml_status="NO_TELEMETRY",
                ml_prediction=None,
                ml_confidence=None
            )

            log_data(
                SENSOR_ID,
                None,
                "UNKNOWN",
                "COMMUNICATION_FAILURE",
                None,
                0,
                reason,
                decision
            )

            print("COMMUNICATION_FAILURE")


def run_receiver(stop_event):

    global last_received
    global communication_failed

    client = mqtt.Client(
        mqtt.CallbackAPIVersion.VERSION2
    )

    client.on_connect = on_connect
    client.on_message = on_message
    client.on_disconnect = on_disconnect

    client.tls_set()

    client.reconnect_delay_set(
        min_delay=1,
        max_delay=10
    )

    update_state(
        model_status=ml_engine.get_model_status(),
        communication_status="CONNECTING"
    )

    with state_lock:

        last_received = time.monotonic()
        communication_failed = False

    client.connect_async(BROKER, PORT, 60)
    client.loop_start()

    try:

        while not stop_event.wait(0.5):
            check_timeout()

    finally:

        client.disconnect()
        client.loop_stop()

        print("MQTT Monitoring stopped")


if __name__ == "__main__":

    from threading import Event

    try:
        run_receiver(Event())

    except KeyboardInterrupt:
        print("Monitoring stopped")