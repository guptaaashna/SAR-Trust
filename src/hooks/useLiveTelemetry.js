import { useState, useEffect } from "react";
import { fetchLiveTelemetry } from "../services/liveTelemetryService";

export default function useLiveTelemetry() {
  const [telemetry, setTelemetry] = useState(null);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    let timer;
    const controller = new AbortController();

    async function update() {
      try {
        const data = await fetchLiveTelemetry(
          controller.signal
        );

        if (active) {
          setTelemetry(data);
          setConnected(true);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setTelemetry(null);
          setConnected(false);
          setError(err.message);
        }
      } finally {
        if (active) {
          timer = setTimeout(update, 1000);
        }
      }
    }

    update();

    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, []);

  return { telemetry, connected, error };
}