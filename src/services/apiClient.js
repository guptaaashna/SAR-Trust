/**
 * SAR-Trust FastAPI REST Service Interface
 *
 * Modular adapter prepared for future FastAPI + PostgreSQL/PostGIS backend integration.
 * Currently operates in simulated mode when VITE_API_BASE_URL is not configured.
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || null;

export const apiClient = {
  isLiveBackend: Boolean(API_BASE_URL),

  async getMissionStatus() {
    if (!API_BASE_URL) {
      return { mode: 'SIMULATED', status: 'OK', backend: 'offline-prototype' };
    }
    const res = await fetch(`${API_BASE_URL}/api/v1/mission/status`);
    if (!res.ok) throw new Error(`API error: ${res.status}`);
    return res.json();
  },

  async submitCommand(signedPacket) {
    if (!API_BASE_URL) {
      return {
        accepted: true,
        simulated: true,
        commandId: signedPacket.command_id,
        queuedAt: new Date().toISOString(),
      };
    }
    const res = await fetch(`${API_BASE_URL}/api/v1/commands`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(signedPacket),
    });
    if (!res.ok) throw new Error(`Command rejected: ${res.status}`);
    return res.json();
  },

  async evaluateSarTrust(sceneId, overrides = {}) {
    if (!API_BASE_URL) {
      return { sceneId, evaluated: true, simulated: true, overrides };
    }
    const res = await fetch(`${API_BASE_URL}/api/v1/sar/${sceneId}/trust`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(overrides),
    });
    if (!res.ok) throw new Error(`Trust evaluation failed: ${res.status}`);
    return res.json();
  },

  async requestForecast(aoiId, dataMode) {
    if (!API_BASE_URL) {
      return { aoiId, dataMode, simulated: true };
    }
    const res = await fetch(`${API_BASE_URL}/api/v1/forecast`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ aoi_id: aoiId, mode: dataMode }),
    });
    if (!res.ok) throw new Error(`Forecast request failed: ${res.status}`);
    return res.json();
  },
};
