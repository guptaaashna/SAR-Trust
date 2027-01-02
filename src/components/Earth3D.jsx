import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Line, Html } from '@react-three/drei';
import * as THREE from 'three';

function createEarthTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Deep ocean gradient
  const ocean = ctx.createLinearGradient(0, 0, 0, 512);
  ocean.addColorStop(0, '#061124');
  ocean.addColorStop(0.5, '#091B36');
  ocean.addColorStop(1, '#050E1E');
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle lat/lon graticule
  ctx.strokeStyle = 'rgba(0, 217, 255, 0.10)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 1024; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let y = 0; y <= 512; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  // Stylized landmass silhouettes (Americas, Eurasia/Africa, Australia)
  const continents = [
    // North America
    [[140, 100], [260, 95], [295, 165], [240, 225], [175, 200], [130, 145]],
    // South America
    [[245, 255], [320, 275], [335, 360], [285, 445], [250, 395], [235, 310]],
    // Europe + Africa
    [[470, 95], [585, 90], [600, 175], [565, 210], [605, 275], [565, 405], [510, 395], [485, 290], [455, 210]],
    // Asia
    [[595, 85], [840, 95], [890, 185], [805, 255], [715, 275], [645, 225], [595, 165]],
    // Australia
    [[790, 320], [885, 325], [900, 395], [820, 410], [780, 365]],
  ];

  continents.forEach((poly) => {
    ctx.beginPath();
    poly.forEach(([x, y], idx) => {
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = '#122947';
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 217, 255, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function SatelliteScene({ scenario, mode }) {
  const earthRef = useRef();
  const satGroupRef = useRef();
  const beamRef = useRef();
  const earthTexture = useMemo(() => createEarthTexture(), []);

  // Orbital ring points
  const orbitPoints = useMemo(() => {
    const pts = [];
    const radius = 3.05;
    for (let i = 0; i <= 128; i += 1) {
      const theta = (i / 128) * Math.PI * 2;
      pts.push([
        Math.cos(theta) * radius,
        Math.sin(theta) * 0.95,
        Math.sin(theta) * radius,
      ]);
    }
    return pts;
  }, []);

  // Ground station position on Earth surface (approx South Asia / Brahmaputra)
  const groundPos = useMemo(() => new THREE.Vector3(0.95, 0.85, 1.48), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * 0.35;
    if (earthRef.current) {
      earthRef.current.rotation.y = t * 0.14;
    }
    if (satGroupRef.current) {
      const radius = 3.05;
      const x = Math.cos(t) * radius;
      const y = Math.sin(t) * 0.95;
      const z = Math.sin(t) * radius;
      satGroupRef.current.position.set(x, y, z);
      satGroupRef.current.lookAt(0, 0, 0);
    }
    if (beamRef.current && satGroupRef.current) {
      const satPos = satGroupRef.current.position;
      const mid = satPos.clone().add(groundPos).multiplyScalar(0.5);
      beamRef.current.position.copy(mid);
      beamRef.current.lookAt(groundPos);
      const dist = satPos.distanceTo(groundPos);
      beamRef.current.scale.set(1, 1, dist);
    }
  });

  const beamColor =
    mode === 'ABSTAIN'
      ? '#EF4444'
      : mode === 'SAR FALLBACK'
      ? '#8B5CF6'
      : scenario.ttcOnline && scenario.payloadDownlinkOnline
      ? '#00D9FF'
      : '#F59E0B';

  return (
    <>
      <ambientLight intensity={0.65} />
      <directionalLight position={[6, 4, 5]} intensity={1.6} color="#E0F2FE" />
      <pointLight position={[-6, -3, -4]} intensity={0.6} color="#8B5CF6" />

      <Stars radius={45} depth={25} count={1400} factor={2.5} saturation={0} fade speed={0.4} />

      {/* Earth Sphere */}
      <group ref={earthRef}>
        <mesh>
          <sphereGeometry args={[1.95, 48, 48]} />
          <meshStandardMaterial
            map={earthTexture}
            roughness={0.75}
            metalness={0.18}
          />
        </mesh>

        {/* Atmospheric Rim */}
        <mesh>
          <sphereGeometry args={[2.03, 48, 48]} />
          <meshBasicMaterial
            color="#00D9FF"
            transparent
            opacity={0.09}
            side={THREE.BackSide}
          />
        </mesh>

        {/* Ground Station Marker */}
        <mesh position={[groundPos.x, groundPos.y, groundPos.z]}>
          <sphereGeometry args={[0.06, 16, 16]} />
          <meshBasicMaterial color={scenario.groundAvailable ? '#10B981' : '#EF4444'} />
        </mesh>
      </group>

      {/* Orbital Path */}
      <Line
        points={orbitPoints}
        color="#00D9FF"
        lineWidth={1.1}
        transparent
        opacity={0.45}
      />

      {/* LEO SAR Satellite */}
      <group ref={satGroupRef}>
        {/* Bus */}
        <mesh>
          <boxGeometry args={[0.18, 0.14, 0.24]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.7} roughness={0.25} />
        </mesh>
        {/* Solar Arrays */}
        <mesh position={[0.32, 0, 0]}>
          <boxGeometry args={[0.42, 0.02, 0.14]} />
          <meshStandardMaterial color="#1E40AF" metalness={0.5} roughness={0.3} />
        </mesh>
        <mesh position={[-0.32, 0, 0]}>
          <boxGeometry args={[0.42, 0.02, 0.14]} />
          <meshStandardMaterial color="#1E40AF" metalness={0.5} roughness={0.3} />
        </mesh>
        {/* SAR Antenna Dish */}
        <mesh position={[0, -0.1, 0]}>
          <cylinderGeometry args={[0.08, 0.05, 0.04, 16]} />
          <meshStandardMaterial color="#00D9FF" emissive="#00D9FF" emissiveIntensity={0.45} />
        </mesh>
        <Html distanceFactor={10} position={[0, 0.26, 0]}>
          <div className="px-2 py-0.5 rounded bg-[#070B14]/90 border border-[#00D9FF]/40 text-[10px] font-mono text-[#00D9FF] whitespace-nowrap pointer-events-none">
            SAR-SENTINEL-SIM
          </div>
        </Html>
      </group>

      {/* Animated Communication Beam */}
      <group ref={beamRef}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 1, 8]} />
          <meshBasicMaterial color={beamColor} transparent opacity={0.55} />
        </mesh>
      </group>

      <OrbitControls enableZoom enablePan={false} minDistance={4.2} maxDistance={8.5} />
    </>
  );
}

export function Earth3D({ scenario, mode }) {
  return (
    <div className="relative w-full h-full min-h-[340px] rounded-xl overflow-hidden bg-[#060A12] border border-slate-800/80">
      <Canvas camera={{ position: [0, 1.8, 5.6], fov: 44 }}>
        <SatelliteScene scenario={scenario} mode={mode} />
      </Canvas>

      {/* HUD Overlay */}
      <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center gap-2 pointer-events-none">
        <span className="px-2.5 py-1 rounded-md bg-[#070B14]/85 border border-[#00D9FF]/30 text-[11px] font-mono text-[#00D9FF]">
          SIMULATED SATELLITE / ORBIT
        </span>
        <span className="px-2.5 py-1 rounded-md bg-[#070B14]/85 border border-slate-700/80 text-[11px] font-sans text-slate-200">
          LEO Orbit · <span className="font-mono">693 km</span> · Incl. <span className="font-mono">98.1°</span>
        </span>
        <span
          className={`px-2.5 py-1 rounded-md bg-[#070B14]/85 border text-[11px] font-sans font-medium ${
            mode === 'ABSTAIN'
              ? 'border-red-500/50 text-red-400'
              : mode === 'SAR FALLBACK'
              ? 'border-[#8B5CF6]/50 text-[#C4B5FD]'
              : 'border-[#00D9FF]/40 text-[#00D9FF]'
          }`}
        >
          Simulated Link Mode: {mode}
        </span>
      </div>

      <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 text-[11px] font-sans text-slate-400 pointer-events-none">
        <span className="bg-[#070B14]/75 px-2 py-0.5 rounded">
          Simulated GS-01: Brahmaputra Basin (<span className="font-mono">26.14°N, 91.74°E</span>)
        </span>
        <span className="bg-[#070B14]/75 px-2 py-0.5 rounded hidden sm:inline">
          Drag to orbit · Scroll to zoom
        </span>
      </div>
    </div>
  );
}
