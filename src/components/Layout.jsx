import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Bell,
  ChevronLeft,
  ChevronRight,
  Clock,
  Globe,
  Layers,
  Map as MapIcon,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Send,
  ShieldAlert,
  Menu,
  X,
} from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import { SarTrustLogo } from './Logo';
import { StatusBadge } from './StatusBadge';

const NAV_ITEMS = [
  { to: '/', label: 'Mission Control', icon: Globe },
  { to: '/command', label: 'Command & Control', icon: Send },
  { to: '/health', label: 'Satellite Health', icon: Activity },
  { to: '/comms', label: 'Communication Centre', icon: Radio },
  { to: '/sar', label: 'SAR Fallback', icon: Layers },
  { to: '/security', label: 'Cybersecurity Centre', icon: ShieldAlert },
  { to: '/forecast', label: 'Geospatial Forecasting', icon: MapIcon },
  { to: '/analytics', label: 'Research Analytics', icon: BarChart3 },
];

export function Layout() {
  const {
    scenarioId,
    scenario,
    scenarios,
    selectScenario,
    isRunning,
    startSimulation,
    pauseSimulation,
    resumeSimulation,
    resetSimulation,
    missionUtc,
    currentMode,
    notifications,
    markAllNotificationsRead,
    rbacRole,
  } = useSimulation();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const utcFormatted = missionUtc.toISOString().replace('T', ' ').slice(0, 19) + ' UTC';

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 flex bg-telemetry-grid">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col border-r border-slate-800/80 bg-[#0B1221]/95 backdrop-blur transition-all duration-200 ${
          collapsed ? 'w-[74px]' : 'w-[252px]'
        }`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800/80">
          <SarTrustLogo compact={collapsed} />
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/70 transition"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#00D9FF]/12 text-[#00D9FF] border border-[#00D9FF]/30 shadow-[0_0_14px_rgba(0,217,255,0.12)]'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-[#111D30]/80 border border-transparent'
                }`
              }
              title={collapsed ? label : undefined}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {!collapsed && <span className="truncate">{label}</span>}
            </NavLink>
          ))}
        </nav>

        {!collapsed && (
          <div className="p-3 m-3 rounded-xl bg-[#111D30] border border-slate-800/90 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-sans text-slate-400">
              <span>Active Role</span>
              <span className="font-mono text-[#00D9FF]">TLS 1.3</span>
            </div>
            <div className="text-xs font-medium text-slate-100">{rbacRole}</div>
            <div className="pt-1.5 border-t border-slate-800/80 text-[11px] font-sans text-slate-400">
              Simulated Telemetry &amp; ML
            </div>
          </div>
        )}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-64 bg-[#0B1221] border-r border-slate-800 flex flex-col z-10">
            <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800">
              <SarTrustLogo />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                      isActive
                        ? 'bg-[#00D9FF]/15 text-[#00D9FF] border border-[#00D9FF]/30'
                        : 'text-slate-400 hover:text-white hover:bg-[#111D30]'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Mission Control Bar */}
        <header className="h-auto min-h-16 px-4 lg:px-6 py-2.5 border-b border-slate-800/80 bg-[#0B1221]/90 backdrop-blur flex flex-wrap items-center justify-between gap-3 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg bg-[#111D30] border border-slate-700 text-slate-300"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#111D30] border border-slate-800 text-xs font-mono text-slate-200">
              <Clock className="w-3.5 h-3.5 text-[#00D9FF]" />
              <span className="tabular-nums">{utcFormatted}</span>
            </div>

            <StatusBadge
              label={`Simulated Mode: ${currentMode}`}
              tone={currentMode}
              pulse={currentMode !== 'GROUND'}
            />

            <span className="hidden xl:inline-flex items-center px-2.5 py-0.5 rounded-md bg-slate-800/70 border border-slate-700/80 text-[11px] font-sans text-slate-300">
              Simulated Prototype
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Global Scenario Selector */}
            <div className="flex items-center gap-2">
              <label htmlFor="global-scenario" className="text-xs font-sans text-slate-400 hidden sm:inline">
                Simulated Scenario
              </label>
              <select
                id="global-scenario"
                value={scenarioId}
                onChange={(e) => selectScenario(e.target.value)}
                className="bg-[#111D30] border border-slate-700/90 hover:border-[#00D9FF]/50 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-100 focus:outline-none focus:border-[#00D9FF]"
              >
                {Object.values(scenarios).map((sc) => (
                  <option key={sc.id} value={sc.id}>
                    {sc.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Simulation Controls: Start / Pause / Resume / Reset */}
            <div className="flex items-center bg-[#111D30] border border-slate-800 rounded-lg p-0.5">
              {!isRunning ? (
                <button
                  type="button"
                  onClick={tickCount > 0 ? resumeSimulation : startSimulation}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-emerald-400 hover:bg-emerald-500/15 transition"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{tickCount > 0 ? 'Resume' : 'Start'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={pauseSimulation}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-amber-400 hover:bg-amber-500/15 transition"
                >
                  <Pause className="w-3.5 h-3.5" />
                  <span>Pause</span>
                </button>
              )}
              <button
                type="button"
                onClick={resetSimulation}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition"
                title="Reset simulation to Normal Operation"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            </div>

            {/* Notification Centre */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                className="relative p-2 rounded-lg bg-[#111D30] border border-slate-800 hover:border-[#00D9FF]/40 text-slate-300 hover:text-white transition"
                title="Notification Centre"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#00D9FF] text-[#070B14] text-[10px] font-mono font-bold flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl bg-[#0B1221] border border-slate-700 shadow-2xl z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
                    <span className="text-xs font-display font-semibold text-slate-200">
                      Mission Notifications ({notifications.length})
                    </span>
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-xs font-sans text-[#00D9FF] hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/70">
                    {notifications.map((n) => (
                      <div key={n.id} className={`p-3 text-xs ${n.read ? 'opacity-65' : 'bg-[#111D30]/40'}`}>
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-semibold text-slate-100">{n.title}</span>
                          <StatusBadge label={n.severity} tone={n.severity} />
                        </div>
                        <p className="text-slate-400 leading-relaxed">{n.message}</p>
                        <div className="mt-1 text-[10px] font-mono text-slate-500">
                          {n.timestamp.replace('T', ' ').slice(0, 19)} UTC
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Active Scenario Banner when non-nominal */}
        {scenarioId !== 'normal' && (
          <div
            className={`px-4 lg:px-6 py-2 text-xs flex flex-wrap items-center justify-between gap-2 border-b ${
              scenario.severity === 'threat'
                ? 'bg-red-500/10 border-red-500/30 text-red-200'
                : 'bg-amber-500/10 border-amber-500/30 text-amber-200'
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded border border-slate-600/70 bg-[#070B14]/60 text-[10px] font-mono text-slate-300">
                SIMULATED SCENARIO
              </span>
              <StatusBadge label={scenario.name} tone={scenario.severity} pulse />
              <span className="text-slate-200">{scenario.description}</span>
            </div>
            <span className="text-xs font-sans text-slate-300">
              Data Source: <span className="font-medium text-white">{scenario.dataSource}</span>
            </span>
          </div>
        )}

        {/* Page Content */}
        <main className="flex-1 p-4 lg:p-6 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
