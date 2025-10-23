"use client";

import { Canvas } from "@react-three/fiber";
import { Environment, OrbitControls, PerspectiveCamera } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef } from "react";
import { useThree } from "@react-three/fiber";
import type { SpotLight } from "three";
import { DegToRad } from "@/lib/utils";

interface CarSceneProps {
  paintColor?: string;
  wheelOption?: string;
  aeroOption?: string;
  interiorOption?: string;
  wrapOption?: string;
  containerId?: string;
}

export default function CarScene(props: CarSceneProps) {
  return (
    <div
      id={props.containerId}
      className="relative h-[420px] w-full overflow-hidden rounded-3xl border border-slate-800 bg-slate-950/60"
    >
      <Canvas shadows dpr={[1, 2]} gl={{ preserveDrawingBuffer: true }}>
        <Suspense fallback={null}>
          <Scene {...props} />
        </Suspense>
      </Canvas>
    </div>
  );
}

function Scene({
  paintColor,
  wheelOption,
  aeroOption,
  interiorOption,
  wrapOption,
}: CarSceneProps) {
  const { scene } = useThree();
  const spotLightRef = useRef<SpotLight>(null);
  useEffect(() => {
    if (typeof window !== "undefined") {
      window.__THREE_SCENE__ = scene;
      return () => {
        if (window.__THREE_SCENE__ === scene) {
          delete window.__THREE_SCENE__;
        }
      };
    }
    return undefined;
  }, [scene]);
  useEffect(() => {
    if (spotLightRef.current) {
      spotLightRef.current.shadow.bias = -0.0001;
    }
  }, []);
  const wheel = useMemo(() => mapWheelOption(wheelOption), [wheelOption]);
  const spoiler = useMemo(() => mapSpoilerOption(aeroOption), [aeroOption]);
  const interior = useMemo(
    () => mapInteriorOption(interiorOption),
    [interiorOption]
  );

  return (
    <>
      <color attach="background" args={["#030712"]} />
      <PerspectiveCamera makeDefault position={[4, 2.5, 5]} fov={45} />
      <ambientLight intensity={0.6} />
      <spotLight
        ref={spotLightRef}
        castShadow
        intensity={1.2}
        angle={DegToRad(35)}
        penumbra={0.4}
        position={[5, 6, 5]}
      />
      <pointLight intensity={0.6} position={[-4, 3, -4]} />
      <Environment preset="warehouse" />
      <OrbitControls enablePan={false} maxPolarAngle={DegToRad(100)} />

      <group position={[0, 0.6, 0]}>
        <CarBody color={paintColor} wrapOption={wrapOption} />
        <WheelGroup {...wheel} />
        {spoiler && <Spoiler {...spoiler} />}
        <Cabin interior={interior} />
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial color="#0b1120" />
      </mesh>
    </>
  );
}

function CarBody({
  color = "#1f2937",
  wrapOption,
}: {
  color?: string;
  wrapOption?: string;
}) {
  return (
    <group>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[3.4, 0.9, 1.6]} />
        <meshPhysicalMaterial
          color={color}
          metalness={0.5}
          roughness={0.2}
          clearcoat={0.9}
          clearcoatRoughness={0.05}
        />
      </mesh>
      <mesh position={[0, 0.55, 0]} castShadow>
        <boxGeometry args={[2.4, 0.6, 1.4]} />
        <meshPhysicalMaterial
          color={wrapOption ? wrapPalette(wrapOption) : "#111827"}
          metalness={0.1}
          roughness={0.05}
          transparent
          opacity={0.78}
        />
      </mesh>
      <mesh position={[1.55, 0.1, 0]} castShadow>
        <boxGeometry args={[0.3, 0.6, 1.5]} />
        <meshPhysicalMaterial color={color} metalness={0.7} roughness={0.2} />
      </mesh>
      <mesh position={[-1.55, 0.1, 0]} castShadow>
        <boxGeometry args={[0.3, 0.6, 1.5]} />
        <meshPhysicalMaterial color={color} metalness={0.7} roughness={0.2} />
      </mesh>
    </group>
  );
}

function WheelGroup({
  radius,
  width,
  color,
}: {
  radius: number;
  width: number;
  color: string;
}) {
  const positions: [number, number, number][] = [
    [-1.2, -0.4, 0.8],
    [1.2, -0.4, 0.8],
    [-1.2, -0.4, -0.8],
    [1.2, -0.4, -0.8],
  ];
  return (
    <>
      {positions.map((pos, index) => (
        <mesh key={index} position={pos} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[radius, radius, width, 32]} />
          <meshStandardMaterial color="#111827" roughness={0.8} />
        </mesh>
      ))}
      {positions.map((pos, index) => (
        <mesh
          key={`rim-${index}`}
          position={pos}
          rotation={[0, 0, Math.PI / 2]}
          castShadow
        >
          <cylinderGeometry args={[radius * 0.7, radius * 0.7, width * 0.9, 24]} />
          <meshStandardMaterial
            color={color}
            metalness={0.9}
            roughness={0.25}
          />
        </mesh>
      ))}
    </>
  );
}

function Spoiler({
  width,
  height,
  angle,
  color,
}: {
  width: number;
  height: number;
  angle: number;
  color: string;
}) {
  return (
    <group position={[0, 0.7, -0.85]}>
      <mesh position={[0, height, 0]} rotation={[angle, 0, 0]} castShadow>
        <boxGeometry args={[width, 0.1, 0.4]} />
        <meshStandardMaterial color={color} metalness={0.3} roughness={0.2} />
      </mesh>
      <mesh position={[-width / 2 + 0.1, height / 2, 0]} castShadow>
        <boxGeometry args={[0.1, height, 0.1]} />
        <meshStandardMaterial color={color} metalness={0.2} roughness={0.4} />
      </mesh>
      <mesh position={[width / 2 - 0.1, height / 2, 0]} castShadow>
        <boxGeometry args={[0.1, height, 0.1]} />
        <meshStandardMaterial color={color} metalness={0.2} roughness={0.4} />
      </mesh>
    </group>
  );
}

function Cabin({ interior }: { interior: { color: string } }) {
  return (
    <group position={[0, 0.4, 0]}>
      <mesh>
        <boxGeometry args={[1.8, 0.6, 1.2]} />
        <meshStandardMaterial
          color={interior.color}
          metalness={0.2}
          roughness={0.5}
        />
      </mesh>
    </group>
  );
}

function mapWheelOption(option?: string) {
  if (!option) {
    return { radius: 0.38, width: 0.3, color: "#cbd5f5" };
  }
  if (option.toLowerCase().includes("21")) {
    return { radius: 0.45, width: 0.32, color: "#e2e8f0" };
  }
  if (option.toLowerCase().includes("forged")) {
    return { radius: 0.42, width: 0.28, color: "#fcd34d" };
  }
  if (option.toLowerCase().includes("aero")) {
    return { radius: 0.4, width: 0.2, color: "#38bdf8" };
  }
  return { radius: 0.38, width: 0.28, color: "#e5e7eb" };
}

function mapSpoilerOption(option?: string) {
  if (!option) return undefined;
  if (option.toLowerCase().includes("gt")) {
    return { width: 2.2, height: 0.5, angle: DegToRad(8), color: "#1f2937" };
  }
  if (option.toLowerCase().includes("ducktail")) {
    return { width: 1.8, height: 0.2, angle: DegToRad(12), color: "#0f172a" };
  }
  if (option.toLowerCase().includes("splitter")) {
    return { width: 1.6, height: 0.35, angle: DegToRad(5), color: "#38bdf8" };
  }
  return { width: 1.6, height: 0.25, angle: DegToRad(6), color: "#475569" };
}

function mapInteriorOption(option?: string) {
  if (!option) return { color: "#121826" };
  if (option.toLowerCase().includes("white")) {
    return { color: "#f8fafc" };
  }
  if (option.toLowerCase().includes("tan")) {
    return { color: "#f1c27d" };
  }
  if (option.toLowerCase().includes("alcantara")) {
    return { color: "#374151" };
  }
  return { color: "#0f172a" };
}

function wrapPalette(option?: string) {
  if (!option) return "#1f2937";
  if (option.toLowerCase().includes("neon")) {
    return "#0ea5e9";
  }
  if (option.toLowerCase().includes("stealth")) {
    return "#0f172a";
  }
  if (option.toLowerCase().includes("chrome")) {
    return "#e2e8f0";
  }
  return "#111827";
}
