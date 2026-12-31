const API_URL = "http://127.0.0.1:8000";

export async function fetchLiveTelemetry(signal) {
  const response = await fetch(
    `${API_URL}/api/telemetry`,
    {
      signal,
      cache: "no-store"
    }
  );

  if (!response.ok) {
    throw new Error("Backend API unavailable");
  }

  return response.json();
}