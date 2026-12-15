/**
 * SAR-Trust WebSocket Telemetry & Alert Stream Interface
 *
 * Prepared for future FastAPI WebSocket + Mosquitto MQTT bridge integration.
 * Emits typed frame events to subscribers.
 */

const WS_URL = import.meta.env.VITE_WS_URL || null;

export class TelemetryWebSocketClient {
  constructor() {
    this.socket = null;
    this.listeners = new Set();
    this.connected = false;
  }

  connect() {
    if (!WS_URL) {
      this.connected = false;
      return { mode: 'SIMULATED', message: 'Using local SimulationContext stream' };
    }
    this.socket = new WebSocket(WS_URL);
    this.socket.onopen = () => {
      this.connected = true;
    };
    this.socket.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        this.listeners.forEach((cb) => cb(payload));
      } catch {
        // Ignore malformed frames
      }
    };
    this.socket.onclose = () => {
      this.connected = false;
    };
    return { mode: 'LIVE', url: WS_URL };
  }

  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  disconnect() {
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
    this.connected = false;
  }
}

export const wsClient = new TelemetryWebSocketClient();
