"use client";

import { Component, useEffect, useMemo, useState, type ReactNode } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import {
  OrbitControls,
  ContactShadows,
  Environment,
  Float,
  Stars,
} from "@react-three/drei";
import { EffectComposer, Bloom, Vignette, Noise } from "@react-three/postprocessing";
import { type AppLanguage, getRegionLabel } from "../i18n";
import type { GameState, RegionKey } from "../types";
import { Regions } from "./Regions";

interface StateMeshSceneProps {
  game: GameState;
  language: AppLanguage;
  selectedRegion: RegionKey;
  highlightedRegions: RegionKey[];
  activeCrisisRegions: RegionKey[];
  queuedFalloutRegions: RegionKey[];
  onSelectRegion: (region: RegionKey) => void;
}

function OverlayPill({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-full border border-white/10 bg-slate-900/75 px-2 py-0.5 text-[10px] text-slate-200 backdrop-blur-sm">
      {children}
    </span>
  );
}

// postprocessing's EffectComposer reads getContextAttributes().alpha, which is
// null on a lost WebGL context, so only mount it while the context is alive.
function SceneEffects() {
  const gl = useThree((state) => state.gl);
  const [contextLost, setContextLost] = useState(() => gl.getContext().isContextLost());

  useEffect(() => {
    const canvas = gl.domElement;
    const onLost = () => setContextLost(true);
    const onRestored = () => setContextLost(false);
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);
    return () => {
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
    };
  }, [gl]);

  if (contextLost) {
    return null;
  }

  return (
    <EffectComposer>
      <Bloom luminanceThreshold={0.36} mipmapBlur intensity={0.95} />
      <Noise opacity={0.055} />
      <Vignette eskil={false} offset={0.17} darkness={1.02} />
    </EffectComposer>
  );
}

// A WebGL failure should cost the player the 3D view, not the whole game.
class SceneErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export function StateMeshScene(props: StateMeshSceneProps) {
  const isBg = props.language === "bg";
  return (
    <SceneErrorBoundary
      fallback={
        <div className="flex h-[420px] w-full items-center justify-center rounded-xl border bg-slate-950 px-6 text-center text-sm text-slate-300">
          {isBg
            ? "3D izgledut ne e dostupen na tova ustroystvo. Igrata produlzhava normalno."
            : "The 3D view isn't available on this device. The game continues normally."}
        </div>
      }
    >
      <StateMeshCanvas {...props} />
    </SceneErrorBoundary>
  );
}

function StateMeshCanvas({
  game,
  language,
  selectedRegion,
  highlightedRegions,
  activeCrisisRegions,
  queuedFalloutRegions,
  onSelectRegion,
}: StateMeshSceneProps) {
  const [hoveredRegion, setHoveredRegion] = useState<RegionKey | null>(null);
  const [reducedFxMode, setReducedFxMode] = useState(false);
  const isBg = language === "bg";

  const averageStress = useMemo(() => {
    const values = Object.values(game.regions);
    const sum = values.reduce((acc, value) => acc + value, 0);
    return Math.round(sum / values.length);
  }, [game.regions]);

  useEffect(() => {
    const onEvaluate = () => {
      const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
      const narrowViewport = window.innerWidth < 900;
      setReducedFxMode(coarsePointer || narrowViewport);
    };
    onEvaluate();
    window.addEventListener("resize", onEvaluate);
    return () => window.removeEventListener("resize", onEvaluate);
  }, []);

  return (
    <div className="relative h-[420px] w-full overflow-hidden rounded-xl border bg-slate-950 shadow-[inset_0_0_80px_rgba(8,47,73,0.6)]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_24%,rgba(34,211,238,0.18),transparent_38%),radial-gradient(circle_at_78%_18%,rgba(14,116,144,0.26),transparent_42%),radial-gradient(circle_at_50%_92%,rgba(30,41,59,0.9),transparent_52%)]" />
      <Canvas
        frameloop="always"
        dpr={[1, 1.5]}
        gl={{ antialias: true, powerPreference: "low-power" }}
        camera={{ position: [5.5, 4.4, 5.5], fov: 42, near: 0.1, far: 40 }}
      >
        <color attach="background" args={["#020617"]} />
        <fog attach="fog" args={["#020617", 6, 23]} />

        <Stars radius={34} depth={22} count={1200} factor={2.2} saturation={0} fade speed={0.4} />

        <ambientLight intensity={0.26} />
        <hemisphereLight args={["#bae6fd", "#020617", 0.5]} />
        <directionalLight position={[5, 10, 4]} intensity={1} color="#e0f2fe" castShadow />
        <spotLight
          position={[-6, 7, 3]}
          angle={0.32}
          penumbra={0.75}
          intensity={0.8}
          color="#67e8f9"
        />

        <Environment preset="city" environmentIntensity={0.25} />

        <mesh position={[0, -0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[15, 15]} />
          <meshStandardMaterial color="#020b1f" roughness={0.85} metalness={0.15} />
        </mesh>

        <Float speed={0.85} rotationIntensity={0.08} floatIntensity={0.08}>
          <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[2.55, 2.72, 96]} />
            <meshBasicMaterial color="#155e75" transparent opacity={0.46} />
          </mesh>
        </Float>

        <mesh position={[0, 0.011, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[3.55, 3.66, 96]} />
          <meshBasicMaterial color="#0f766e" transparent opacity={0.34} />
        </mesh>

        <ContactShadows
          resolution={1024}
          scale={15}
          blur={2.5}
          opacity={0.68}
          far={4}
          color="#000000"
        />

        <OrbitControls
          enablePan
          enableZoom
          enableDamping
          dampingFactor={0.06}
          minDistance={3.1}
          maxDistance={12}
          maxPolarAngle={Math.PI / 2.12}
        />

        <Regions
          game={game}
          selectedRegion={selectedRegion}
          hoveredRegion={hoveredRegion}
          highlightedRegions={highlightedRegions}
          activeCrisisRegions={activeCrisisRegions}
          queuedFalloutRegions={queuedFalloutRegions}
          language={language}
          onHoverRegion={setHoveredRegion}
          onSelectRegion={onSelectRegion}
        />

        {!reducedFxMode ? <SceneEffects /> : null}
      </Canvas>

      <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
        <OverlayPill>{isBg ? "Svetovna topologiya" : "World Topology"}</OverlayPill>
        <OverlayPill>
          {isBg ? "Aktivni krizi" : "Active crises"}: {activeCrisisRegions.length}
        </OverlayPill>
        <OverlayPill>
          {isBg ? "Ochakvan fallout" : "Queued fallout"}: {queuedFalloutRegions.length}
        </OverlayPill>
      </div>

      <div className="pointer-events-none absolute bottom-3 left-3 flex flex-col gap-1">
        <p className="rounded bg-slate-900/80 px-2.5 py-1 text-xs font-semibold text-slate-100 backdrop-blur-sm">
          {isBg ? "Prostranstven pregled" : "Spatial Overview"}
        </p>
        <p className="rounded bg-slate-900/80 px-2 py-0.5 text-[10px] text-slate-300 backdrop-blur-sm">
          {isBg ? "Visochina = Destabilizatsiya" : "Height = Destabilization"}
        </p>
        <p className="rounded bg-slate-900/80 px-2 py-0.5 text-[10px] text-slate-300 backdrop-blur-sm">
          {isBg ? "Sreden stres" : "Avg stress"}: {averageStress}
        </p>
      </div>

      <div className="pointer-events-none absolute bottom-3 right-3 flex flex-col gap-1 rounded-md border border-white/10 bg-slate-950/70 px-2.5 py-1.5 text-[10px] text-slate-300 backdrop-blur-sm">
        <p className="font-semibold text-slate-100">{isBg ? "Fokus" : "Focus"}</p>
        <p>{getRegionLabel(hoveredRegion ?? selectedRegion, language)}</p>
        <div className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-cyan-300" />
          <span>{isBg ? "Selektsiya" : "Selected"}</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-sky-400" />
          <span>{isBg ? "Krizisen impuls" : "Crisis pulse"}</span>
        </div>
      </div>
    </div>
  );
}

