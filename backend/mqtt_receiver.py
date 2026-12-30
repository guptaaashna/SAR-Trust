import paho.mqtt.client as mqtt
import json
import time
import math

from fault_detector import FaultDetector
from fallback_engine import FallbackEngine
from data_logger import log_data
from ml_inference import MLInference


BROKER = "broker.hivemq.com"
PORT = 8883
TOPIC = "sartrust/demo/484288110581790721/telemetry"
SENSOR_ID = "WL_001"

detector = FaultDetector()
fallback = FallbackEngine()
ml_engine = MLInference()

last_received = time.monotonic()
communication_failed = False
TIMEOUT = 10


def show_decision(status, trust):

    decision = fallback.decide(status, trust)

    print("Data Source:", decision["source"])
    print("System Action:", decision["action"])
    print("Decision Reason:", decision["reason"])

    return decision


def on_connect(client, userdata, flags,
               reason_code, properties):

    if reason_code == 0:
        print("Secure MQTT Connected!")
        client.subscribe(TOPIC)
    else:
        print("Connection failed:", reason_code)


def on_message(client, userdata, msg):

    global last_received, communication_failed

    try:

        data = json.loads(msg.payload.decode())

        if not isinstance(data, dict):
            raise ValueError("Invalid telemetry format")

        required = [
            "sensor_id",
            "water_level_m",
            "status",
            "heartbeat"
        ]

        if not all(key in data for key in required):
            raise ValueError("Missing telemetry fields")

        if data["sensor_id"] != SENSOR_ID:
            raise ValueError("Unexpected sensor ID")

        if data["heartbeat"] not in (0, 1):
            raise ValueError("Invalid heartbeat")

        level = data["water_level_m"]

        if level is not None:

            if isinstance(level, bool):
                raise ValueError("Invalid water level")

            level = float(level)

            if not math.isfinite(level):
                level = None

        data["water_level_m"] = level

        if communication_failed:

            print("\nCOMMUNICATION RESTORED")

            detector.readings.clear()
            ml_engine.reset(SENSOR_ID)

            communication_failed = False

        last_received = time.monotonic()

        status, trust, reason = detector.detect(level)

        ml_result = ml_engine.process_telemetry(data)

        print("\n-----------------------------")
        print("Sensor:", data["sensor_id"])
        print("Water Level:", level)
        print("Actual Status:", data["status"])
        print("Heartbeat:", data["heartbeat"])

        print("\nRULE-BASED DETECTION")
        print("Detected Status:", status)
        print("Trust Score:", str(trust) + "/100")
        print("Reason:", reason)

        print("\nML DETECTION")
        print("ML Status:", ml_result["status"])
        print("ML Prediction:", ml_result["prediction"])

        confidence = ml_result["confidence"]

        if confidence is not None:
            print(
                "ML Confidence:",
                round(confidence * 100, 2),
                "%"
            )

        if ml_result["status"] == "INFERENCE_ERROR":
            print("ML Error:", ml_result["error"])

        if ml_result["status"] != "PREDICTED":
            print("Using rule-based detection")

        print("\nFALLBACK DECISION")

        decision = show_decision(status, trust)

        log_data(
            data["sensor_id"],
            level,
            data["status"],
            status,
            data["heartbeat"],
            trust,
            reason,
            decision
        )

        print("-----------------------------")

    except (ValueError, KeyError, TypeError) as error:

        print("Invalid data:", error)


client = mqtt.Client(
    mqtt.CallbackAPIVersion.VERSION2
)

client.on_connect = on_connect
client.on_message = on_message

client.tls_set()

print("\nSAR-Trust Monitoring System")
print("ML Models:", ml_engine.get_model_status())

client.connect(BROKER, PORT, 60)

try:

    while True:

        client.loop(timeout=1.0)

        elapsed = time.monotonic() - last_received

        if elapsed >= TIMEOUT and not communication_failed:

            communication_failed = True

            detector.readings.clear()
            ml_engine.reset(SENSOR_ID)

            print("\n-----------------------------")
            print("Sensor:", SENSOR_ID)
            print("Detected Status: COMMUNICATION_FAILURE")
            print("Trust Score: 0/100")
            print("Reason: No telemetry for 10 seconds")

            decision = show_decision(
                "COMMUNICATION_FAILURE", 0
            )

            log_data(
                SENSOR_ID,
                None,
                "UNKNOWN",
                "COMMUNICATION_FAILURE",
                None,
                0,
                "No telemetry for 10 seconds",
                decision
            )

            print("-----------------------------")

        time.sleep(0.1)

except KeyboardInterrupt:

    client.disconnect()

    print("\nMonitoring stopped.")