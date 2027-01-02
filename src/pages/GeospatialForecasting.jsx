import LiveModelStatus from '../components/LiveModelStatus';
import React, { useMemo, useState } from 'react';
import { Circle, MapContainer, Polygon, Popup, TileLayer } from 'react-leaflet';
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertOctagon, Layers, Map as MapIcon } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import { StatusBadge } from '../components/StatusBadge';

const RAINFALL_HISTORY = [
  { day: 'D-6', mm: 18 },
  { day: 'D-5', mm: 34 },
  { day: 'D-4', mm: 52 },
  { day: 'D-3', mm: 46 },
  { day: 'D-2', mm: 78 },
  { day: 'D-1', mm: 94 },
  { day: 'Today', mm: 112 },
];

const FLOOD_ZONES = [
  {
    name: 'Brahmaputra North Bank',
    positions: [
      [26.18, 91.62],
      [26.24, 91.78],
      [26.17, 91.85],
      [26.11, 91.69],
    ],
    risk: 'HIGH',
  },
  {
    name: 'Guwahati Floodplain Sector',
    positions: [
      [26.10, 91.70],
      [26.14, 91.82],
      [26.07, 91.84],
      [26.04, 91.73],
    ],
    risk: 'MODERATE',
  },
];

export function GeospatialForecasting() {
  const { currentMode, activeSarScene } = useSimulation();
  const [showSarLayer, setShowSarLayer] = useState(true);
  const [showFloodExtent, setShowFloodExtent] = useState(true);

  const isAbstain = currentMode === 'ABSTAIN';

  const forecastSeries = useMemo(() => {
    const base = currentMode === 'SAR FALLBACK' ? 0.68 : 0.44;
    return ['+6h', '+12h', '+18h', '+24h', '+36h', '+48h'].map((h, i) => {
      const rf = Math.min(0.96, Math.round((base + i * 0.045) * 100) / 100);
      const xgb = Math.min(0.98, Math.round((base + i * 0.052 + 0.02) * 100) / 100);
      const spread = currentMode === 'SAR FALLBACK' ? 0.11 : 0.06;
      return {
        horizon: h,
        rf,
        xgb,
        qrfUpper: Math.min(1, +(xgb + spread).toFixed(2)),
        qrfLower: Math.max(0, +(xgb - spread).toFixed(2)),
      };
    });
  }, [currentMode]);

  return (
    <div className="space-y-6">
      <LiveModelStatus type="forecast" />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-sans font-medium text-[#00D9FF] mb-1">
            Flood Risk &amp; Uncertainty · Simulated RF / XGBoost / QRF
          </div>
          <h1 className="text-2xl font-display font-bold tracking-tight text-white">Geospatial Forecasting</h1>
          <p className="text-sm font-sans text-slate-400 mt-1">
            Simulated flood-risk maps and ensemble forecasts with automatic Ground, SAR Fallback, and Abstain mode switching.
          </p>
        </div>
        <StatusBadge label={`Simulated Forecast Mode: ${currentMode}`} tone={currentMode} pulse={currentMode !== 'GROUND'} />
      </div>

      {/* Abstain Alert */}
      {isAbstain && (
        <div className="p-4 rounded-xl bg-red-500/15 border border-red-500/45 flex items-start gap-3">
          <AlertOctagon className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div className="text-xs font-sans text-red-100 leading-relaxed">
            <strong className="text-red-300">Safe Abstain Active — Simulated Forecasting Disabled:</strong>{' '}
            Neither trustworthy primary ground observations nor verified archived SAR imagery are available.
            SAR-Trust withholds flood-risk predictions rather than issuing compromised or hallucinated outputs.
          </div>
        </div>
      )}

      {/* Map + Layer Controls */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 sar-panel rounded-xl p-4 space-y-3 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-display font-semibold text-white">
              <MapIcon className="w-4 h-4 text-[#00D9FF]" />
              <span>
                Simulated Flood Map · Brahmaputra Basin Sector B4 (<span className="font-mono text-xs text-slate-300">26.14°N, 91.74°E</span>)
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs font-sans">
              <button
                type="button"
                onClick={() => setShowSarLayer((v) => !v)}
                className={`px-2.5 py-1 rounded border font-medium transition ${
                  showSarLayer ? 'bg-[#8B5CF6]/20 border-[#8B5CF6] text-[#C4B5FD]' : 'border-slate-700 text-slate-400'
                }`}
              >
                SAR Fallback Swath
              </button>
              <button
                type="button"
                onClick={() => setShowFloodExtent((v) => !v)}
                className={`px-2.5 py-1 rounded border font-medium transition ${
                  showFloodExtent ? 'bg-[#00D9FF]/20 border-[#00D9FF] text-[#00D9FF]' : 'border-slate-700 text-slate-400'
                }`}
              >
                Flood Extent
              </button>
            </div>
          </div>

          <div className="h-[340px] rounded-xl overflow-hidden border border-slate-800 relative">
            <MapContainer
              center={[26.14, 91.74]}
              zoom={11}
              style={{ height: '100%', width: '100%' }}
              scrollWheelZoom={false}
            >
              <TileLayer
                attribution="&copy; OpenStreetMap &copy; CARTO"
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              />
              {showSarLayer && (
                <Circle
                  center={[26.14, 91.74]}
                  radius={9500}
                  pathOptions={{
                    color: '#8B5CF6',
                    fillColor: '#8B5CF6',
                    fillOpacity: 0.12,
                    dashArray: '6 4',
                  }}
                >
                  <Popup>
                    <div className="text-xs font-sans">
                      <strong>Simulated SAR Fallback Archive:</strong> <span className="font-mono">{activeSarScene.id}</span>
                      <br />
                      Simulated Trust Score: <span className="font-mono">{activeSarScene.trustScore.toFixed(1)}</span>
                    </div>
                  </Popup>
                </Circle>
              )}

              {showFloodExtent &&
                !isAbstain &&
                FLOOD_ZONES.map((z) => (
                  <Polygon
                    key={z.name}
                    positions={z.positions}
                    pathOptions={{
                      color: z.risk === 'HIGH' ? '#EF4444' : '#F59E0B',
                      fillColor: z.risk === 'HIGH' ? '#EF4444' : '#F59E0B',
                      fillOpacity: 0.32,
                    }}
                  >
                    <Popup>
                      <div className="text-xs font-sans">
                        <strong>{z.name}</strong>
                        <br />
                        Simulated Risk: {z.risk} ({currentMode})
                      </div>
                    </Popup>
                  </Polygon>
                ))}
            </MapContainer>
          </div>
        </div>

        {/* Rainfall + Forecast Chart */}
        <div className="xl:col-span-5 flex flex-col gap-5">
          <div className="sar-panel rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-display font-semibold text-white">Simulated ERA5 Rainfall History (mm/day)</h2>
              <span className="text-xs font-sans text-slate-400">Simulated</span>
            </div>
            <div className="h-[140px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={RAINFALL_HISTORY}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="day" stroke="#64748B" fontSize={10} />
                  <YAxis stroke="#64748B" fontSize={10} />
                  <Tooltip contentStyle={{ backgroundColor: '#0B1221', borderColor: '#334155', fontSize: 11 }} />
                  <Bar dataKey="mm" name="Rainfall (mm)" fill="#00D9FF" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="sar-panel rounded-xl p-4 flex-1">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-display font-semibold text-white">
                Simulated RF &amp; XGBoost Flood Risk + QRF Uncertainty
              </h2>
              <Layers className="w-4 h-4 text-[#8B5CF6]" />
            </div>

            {isAbstain ? (
              <div className="h-[175px] rounded-lg bg-[#070B14] border border-red-500/30 flex items-center justify-center text-center p-4">
                <div className="text-xs font-sans font-medium text-red-300">
                  Forecast Output Withheld (Mode: <span className="font-mono">ABSTAIN</span>)
                </div>
              </div>
            ) : (
              <div className="h-[175px]">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={forecastSeries}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                    <XAxis dataKey="horizon" stroke="#64748B" fontSize={10} />
                    <YAxis domain={[0, 1]} stroke="#64748B" fontSize={10} />
                    <Tooltip contentStyle={{ backgroundColor: '#0B1221', borderColor: '#334155', fontSize: 11 }} />
                    <Area
                      type="monotone"
                      dataKey="qrfUpper"
                      name="QRF Upper (90%)"
                      stroke="none"
                      fill="#8B5CF6"
                      fillOpacity={0.2}
                    />
                    <Line type="monotone" dataKey="rf" name="Random Forest" stroke="#10B981" strokeWidth={2} />
                    <Line type="monotone" dataKey="xgb" name="XGBoost" stroke="#00D9FF" strokeWidth={2} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

