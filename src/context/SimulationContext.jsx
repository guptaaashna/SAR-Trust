import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { INITIAL_SAR_ARCHIVE, SCENARIOS, WORKFLOW_STAGES } from '../data/simulationConfig';
import { computeWeightedTrustScore, resolveForecastMode } from '../services/forecastService';
import { computeSha256, generateNonce, simulateEd25519Signature } from '../services/cryptoService';

const SimulationContext = createContext(null);

const STORAGE_KEY = 'sar_trust_proto_state_v1';

function buildInitialTelemetry(base) {
  const arr = [];
  for (let i = 23; i >= 0; i -= 1) {
    const jitter = Math.sin(i * 0.7) * 1.8;
    arr.push({
      t: `T-${i * 5}s`,
      payloadHealth: Math.max(5, Math.min(100, Math.round((base.subsystems.payload.health + jitter) * 10) / 10)),
      powerSoc: Math.max(5, Math.min(100, Math.round((base.subsystems.power.soc + jitter * 0.6) * 10) / 10)),
      ttcSnr: Math.max(0, Math.round((base.subsystems.ttc.snrDb + jitter * 0.25) * 10) / 10),
      downlinkMbps: base.payloadDownlinkOnline
        ? Math.max(0, Math.round(base.subsystems.downlink.throughputMbps + jitter * 4))
        : 0,
      iforest: Math.max(0.02, Math.min(0.99, Math.round((base.anomalyScores.isolationForest + jitter * 0.015) * 100) / 100)),
      ocsvm: Math.max(0.02, Math.min(0.99, Math.round((base.anomalyScores.oneClassSvm + jitter * 0.015) * 100) / 100)),
      trustScore: base.mode === 'ABSTAIN' ? 24 : base.mode === 'SAR FALLBACK' ? 91 : 96,
    });
  }
  return arr;
}

const INITIAL_COMMANDS = [
  {
    id: 'CMD-2026-0841',
    targetAoi: 'Brahmaputra Basin Sector B4',
    lat: 26.14,
    lon: 91.74,
    windowUtc: '2026-12-14T11:30:00Z',
    priority: 'HIGH',
    mode: 'IW_VV_VH',
    status: 'DOWNLINKED',
    sha256: '4a9f21c8e30d77b1a59c802f14e6b9c3d72a104f9e8b3c21d5a6708f91e2b3c4',
    signature: 'ed25519_sim_9b2e4f1a8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f',
    nonce: 'a17f902c44b81e09',
    createdAt: '2026-12-14T09:45:12Z',
  },
  {
    id: 'CMD-2026-0842',
    targetAoi: 'Mekong Delta Floodplain M2',
    lat: 10.04,
    lon: 105.78,
    windowUtc: '2026-12-14T14:15:00Z',
    priority: 'ROUTINE',
    mode: 'IW_VV_VH',
    status: 'STORED',
    sha256: '7c1e84b2d90a31f5c6e7821b04d9a3e8f12c5b6a7d8e9f0a1b2c3d4e5f6a7b8c',
    signature: 'ed25519_sim_1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d',
    nonce: 'f9031b77c2e48011',
    createdAt: '2026-12-14T10:02:40Z',
  },
];

export function SimulationProvider({ children }) {
  const savedPrefs = useMemo(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }, []);

  const initialScenarioId =
    savedPrefs.scenarioId && SCENARIOS[savedPrefs.scenarioId]
      ? savedPrefs.scenarioId
      : 'normal';

  const [scenarioId, setScenarioId] = useState(initialScenarioId);
  const [sarValidationTestActive, setSarValidationTestActive] = useState(false);
  const [isRunning, setIsRunning] = useState(true);
  const [hasStarted, setHasStarted] = useState(true);
  const [tickCount, setTickCount] = useState(0);
  const [missionUtc, setMissionUtc] = useState(() => new Date());
  const [telemetryHistory, setTelemetryHistory] = useState(() =>
    buildInitialTelemetry(SCENARIOS[savedPrefs.scenarioId || 'normal'] || SCENARIOS.normal)
  );
  const [commands, setCommands] = useState(INITIAL_COMMANDS);
  const [sarOverrides, setSarOverrides] = useState({});
  const [activeSarId, setActiveSarId] = useState(INITIAL_SAR_ARCHIVE[0].id);
  const [rbacRole, setRbacRole] = useState(savedPrefs.rbacRole || 'Mission Commander');
  const [notifications, setNotifications] = useState([
    {
      id: 'notif-init-1',
      title: 'SAR-Trust Engine Online',
      message: 'Centralized simulation engine initialized. Telemetry & security checks are simulated.',
      severity: 'cyan',
      timestamp: new Date().toISOString(),
      read: false,
    },
  ]);
  const [auditLogs, setAuditLogs] = useState([
    {
      id: 'AUD-1001',
      timestamp: new Date().toISOString(),
      actor: 'SYSTEM_BOOT',
      action: 'TLS_1_3_HANDSHAKE',
      outcome: 'PASS',
      detail: 'Mutual TLS 1.3 session established with Ground Station GS-01 (Simulated).',
    },
    {
      id: 'AUD-1002',
      timestamp: new Date().toISOString(),
      actor: 'TRUST_ENGINE',
      action: 'SAR_ARCHIVE_VERIFY',
      outcome: 'PASS',
      detail: 'Verified 2 clean archived Sentinel-1 scenes; 1 suspect scene flagged for quarantine.',
    },
  ]);
  const [commLogs, setCommLogs] = useState([
    {
      id: 'PKT-901',
      channel: 'TT&C (S-Band)',
      direction: 'DOWNLINK',
      sizeKb: 14.2,
      status: 'VERIFIED',
      latencyMs: 42,
      timestamp: new Date().toISOString(),
    },
    {
      id: 'PKT-902',
      channel: 'Payload (X-Band)',
      direction: 'DOWNLINK',
      sizeKb: 48200,
      status: 'VERIFIED',
      latencyMs: 118,
      timestamp: new Date().toISOString(),
    },
  ]);

  const scenario = SCENARIOS[scenarioId] || SCENARIOS.normal;
  const tickRef = useRef(0);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ scenarioId, rbacRole })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [scenarioId, rbacRole]);

  const pushNotification = (title, message, severity = 'cyan') => {
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title,
        message,
        severity,
        timestamp: new Date().toISOString(),
        read: false,
      },
      ...prev.slice(0, 29),
    ]);
  };

  const pushAuditLog = (actor, action, outcome, detail) => {
    setAuditLogs((prev) => [
      {
        id: `AUD-${Math.floor(1000 + Math.random() * 9000)}`,
        timestamp: new Date().toISOString(),
        actor,
        action,
        outcome,
        detail,
      },
      ...prev.slice(0, 49),
    ]);
  };

  // Compute evaluated SAR archive with any manual overrides or validation-lab tampering
  const sarArchive = useMemo(() => {
    return INITIAL_SAR_ARCHIVE.map((scene, idx) => {
      const isReplayScenario = scenarioId === 'replay_attack';
      const isValidationTamper = sarValidationTestActive;

      const effectiveChecks = {
        ...scene.securityChecks,
        ...((isReplayScenario || isValidationTamper) && idx === 0
          ? {
              signatureValid: !isValidationTamper,
              hashValid: !isValidationTamper,
              replayValid: !isReplayScenario,
            }
          : {}),
      };

      const evaluation = computeWeightedTrustScore(scene.metrics, effectiveChecks);
      const manualDecision = sarOverrides[scene.id];
      // Mandatory security failures override manual or numerical acceptance
      const finalDecision = evaluation.mandatoryOverride
        ? 'QUARANTINE'
        : manualDecision || evaluation.decision;

      return {
        ...scene,
        securityChecks: effectiveChecks,
        trustScore: evaluation.score,
        rawScore: evaluation.rawScore,
        mandatoryOverride: evaluation.mandatoryOverride,
        decision: finalDecision,
        decisionReason: evaluation.reason,
      };
    });
  }, [scenarioId, sarOverrides, sarValidationTestActive]);

  const activeSarScene = useMemo(
    () => sarArchive.find((s) => s.id === activeSarId) || sarArchive[0],
    [sarArchive, activeSarId]
  );

  const trustedSarAvailable = useMemo(
    () =>
      scenarioId !== 'complete_unavailability' &&
      sarArchive.some((s) => s.decision === 'ACCEPT' || s.decision === 'DOWN-WEIGHT'),
    [sarArchive, scenarioId]
  );

  const currentMode = useMemo(() => {
    if (scenarioId === 'complete_unavailability' || scenarioId === 'replay_attack') {
      return 'ABSTAIN';
    }
    return resolveForecastMode({
      groundAvailable: scenario.groundAvailable,
      groundTrustworthy: scenario.groundTrustworthy,
      trustedSarAvailable,
    });
  }, [scenario, scenarioId, trustedSarAvailable]);

  // Switch scenario cleanly
  const selectScenario = (newId) => {
    if (!SCENARIOS[newId]) return;
    const next = SCENARIOS[newId];
    setScenarioId(newId);
    if (newId === 'normal') {
      setSarValidationTestActive(false);
    }
    setTelemetryHistory(buildInitialTelemetry(next));
    pushNotification(
      `Scenario: ${next.name}`,
      next.description,
      next.severity
    );
    pushAuditLog(
      rbacRole.toUpperCase().replace(/\s+/g, '_'),
      'SCENARIO_TRANSITION',
      next.severity === 'threat' ? 'ALERT' : 'INFO',
      `Transitioned simulation to "${next.name}" (${next.mode} mode).`
    );
  };

  // Simulation heartbeat
  useEffect(() => {
    if (!isRunning) return undefined;

    const timer = setInterval(() => {
      tickRef.current += 1;
      const tVal = tickRef.current;
      setTickCount(tVal);
      setMissionUtc(new Date());

      setTelemetryHistory((prev) => {
        const wave = Math.sin(tVal * 0.55) * 2.1 + Math.cos(tVal * 0.3) * 0.9;
        const nextPoint = {
          t: `T+${tVal * 2}s`,
          payloadHealth: Math.max(
            5,
            Math.min(100, Math.round((scenario.subsystems.payload.health + wave) * 10) / 10)
          ),
          powerSoc: Math.max(
            5,
            Math.min(100, Math.round((scenario.subsystems.power.soc + wave * 0.5) * 10) / 10)
          ),
          ttcSnr: Math.max(
            0,
            Math.round((scenario.subsystems.ttc.snrDb + wave * 0.3) * 10) / 10
          ),
          downlinkMbps: scenario.payloadDownlinkOnline
            ? Math.max(0, Math.round(scenario.subsystems.downlink.throughputMbps + wave * 6))
            : 0,
          iforest: Math.max(
            0.02,
            Math.min(0.99, Math.round((scenario.anomalyScores.isolationForest + wave * 0.015) * 100) / 100)
          ),
          ocsvm: Math.max(
            0.02,
            Math.min(0.99, Math.round((scenario.anomalyScores.oneClassSvm + wave * 0.015) * 100) / 100)
          ),
          trustScore:
            currentMode === 'ABSTAIN'
              ? 22
              : activeSarScene
              ? activeSarScene.trustScore
              : 94,
        };
        return [...prev.slice(1), nextPoint];
      });

      // Advance active command lifecycle every 2 ticks
      setCommands((prev) =>
        prev.map((cmd) => {
          const order = ['GENERATED', 'SIGNED', 'UPLINKED', 'VERIFIED', 'EXECUTING', 'STORED', 'DOWNLINKED'];
          const idx = order.indexOf(cmd.status);
          if (idx === -1 || idx === order.length - 1) return cmd;
          if (!scenario.ttcOnline && cmd.status === 'SIGNED') return cmd;
          if (!scenario.payloadDownlinkOnline && cmd.status === 'STORED') return cmd;
          return { ...cmd, status: order[idx + 1] };
        })
      );

      // Append periodic communication log
      if (tVal % 2 === 0) {
        const useTtc = tVal % 4 === 0;
        const channel = useTtc ? 'TT&C (S-Band)' : 'Payload (X-Band)';
        const online = useTtc ? scenario.ttcOnline : scenario.payloadDownlinkOnline;
        setCommLogs((prev) => [
          {
            id: `PKT-${1000 + tVal}`,
            channel,
            direction: useTtc ? 'UPLINK/TLM' : 'DOWNLINK',
            sizeKb: useTtc ? 16.8 : online ? 46400 : 0,
            status: !online
              ? 'QUEUED_ONBOARD'
              : scenario.security.replayPass
              ? 'VERIFIED'
              : 'REPLAY_DROPPED',
            latencyMs: online ? (useTtc ? 38 + Math.round(Math.random() * 14) : 112 + Math.round(Math.random() * 25)) : 0,
            timestamp: new Date().toISOString(),
          },
          ...prev.slice(0, 24),
        ]);
      }
    }, 2000);

    return () => clearInterval(timer);
  }, [isRunning, scenario, currentMode, activeSarScene]);

  const startSimulation = () => {
    setHasStarted(true);
    setIsRunning(true);
  };
  const pauseSimulation = () => setIsRunning(false);
  const resumeSimulation = () => setIsRunning(true);
  const resetSimulation = () => {
    setIsRunning(false);
    setHasStarted(true);
    setScenarioId('normal');
    setSarValidationTestActive(false);
    setSarOverrides({});
    setCommands(INITIAL_COMMANDS);
    setTelemetryHistory(buildInitialTelemetry(SCENARIOS.normal));
    tickRef.current = 0;
    setTickCount(0);
    pushNotification('Simulation Reset', 'Returned to Normal Operation baseline.', 'cyan');
    pushAuditLog('OPERATOR', 'SIMULATION_RESET', 'PASS', 'Reset global simulation state to nominal.');
    setTimeout(() => setIsRunning(true), 150);
  };

  const issueCommand = async ({ targetAoi, lat, lon, windowUtc, priority, mode }) => {
    const nonce = generateNonce();
    const payload = {
      command_id: `CMD-2026-${Math.floor(1000 + Math.random() * 8999)}`,
      target_aoi: targetAoi,
      coordinates: { lat: Number(lat), lon: Number(lon) },
      acquisition_utc: windowUtc,
      priority,
      sensor_mode: mode,
      nonce,
      issuer_role: rbacRole,
    };
    const sha256 = await computeSha256(JSON.stringify(payload));
    const signature = simulateEd25519Signature(sha256);

    const newCmd = {
      id: payload.command_id,
      targetAoi,
      lat: Number(lat),
      lon: Number(lon),
      windowUtc,
      priority,
      mode,
      status: 'SIGNED',
      sha256,
      signature,
      nonce,
      createdAt: new Date().toISOString(),
    };

    setCommands((prev) => [newCmd, ...prev]);
    pushNotification(
      `Command Signed: ${newCmd.id}`,
      `Queued for ${targetAoi} (${priority}).`,
      'cyan'
    );
    pushAuditLog(
      rbacRole.toUpperCase().replace(/\s+/g, '_'),
      'COMMAND_SIGNED_UPLINK',
      'PASS',
      `Issued ${newCmd.id} with SHA-256 ${sha256.slice(0, 12)}...`
    );
    return newCmd;
  };

  const setSarDecision = (sceneId, decision) => {
    setSarOverrides((prev) => ({ ...prev, [sceneId]: decision }));
    pushAuditLog(
      rbacRole.toUpperCase().replace(/\s+/g, '_'),
      'SAR_TRUST_DECISION',
      decision === 'QUARANTINE' ? 'ALERT' : 'PASS',
      `Applied ${decision} policy to scene ${sceneId}.`
    );
  };

  const runSarManipulationTest = () => {
    setSarValidationTestActive(true);
    pushNotification(
      'SAR Validation Test: Tamper Probe',
      'Simulated SAR manipulation injected in Cybersecurity Centre. Mandatory security override quarantined compromised probe.',
      'threat'
    );
    pushAuditLog(
      rbacRole.toUpperCase().replace(/\s+/g, '_'),
      'SAR_MANIPULATION_VALIDATION',
      'ALERT',
      'Simulated SHA-256 & Ed25519 failure on SAR test probe; trust score overridden to QUARANTINE.'
    );
  };

  const clearSarManipulationTest = () => {
    setSarValidationTestActive(false);
    pushAuditLog(
      rbacRole.toUpperCase().replace(/\s+/g, '_'),
      'SAR_VALIDATION_CLEARED',
      'PASS',
      'Cleared SAR manipulation validation probe; archive verification restored.'
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const value = {
    scenarioId,
    scenario,
    scenarios: SCENARIOS,
    workflowStages: WORKFLOW_STAGES,
    selectScenario,
    isRunning,
    hasStarted,
    startSimulation,
    pauseSimulation,
    resumeSimulation,
    resetSimulation,
    tickCount,
    missionUtc,
    telemetryHistory,
    commands,
    issueCommand,
    sarArchive,
    activeSarScene,
    setActiveSarId,
    setSarDecision,
    sarValidationTestActive,
    runSarManipulationTest,
    clearSarManipulationTest,
    currentMode,
    trustedSarAvailable,
    rbacRole,
    setRbacRole,
    notifications,
    markAllNotificationsRead,
    auditLogs,
    pushAuditLog,
    commLogs,
  };

  return (
    <SimulationContext.Provider value={value}>
      {children}
    </SimulationContext.Provider>
  );
}

export function useSimulation() {
  const ctx = useContext(SimulationContext);
  if (!ctx) {
    throw new Error('useSimulation must be used within a SimulationProvider');
  }
  return ctx;
}
