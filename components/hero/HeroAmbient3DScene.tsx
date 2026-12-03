'use client';

import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

function CinematicDepthRig({
  pointerOffset,
}: {
  pointerOffset: { x: number; y: number };
}) {
  const groupRef = useRef<THREE.Group | null>(null);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const targetX = (state.pointer.x * 0.65 + pointerOffset.x * 0.35) * 0.28;
    const targetY = (state.pointer.y * 0.65 - pointerOffset.y * 0.35) * 0.2;

    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetX,
      Math.min(1, delta * 2.4)
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      -targetY,
      Math.min(1, delta * 2.4)
    );
    groupRef.current.position.x = THREE.MathUtils.lerp(
      groupRef.current.position.x,
      targetX * 0.9,
      Math.min(1, delta * 2.0)
    );
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      targetY * 0.6,
      Math.min(1, delta * 2.0)
    );
  });

  return (
    <group ref={groupRef}>
      {/* Subtle architectural sky-blue & silver atmospheric particles */}
      <Sparkles
        count={42}
        scale={[14, 8, 5]}
        size={2.1}
        speed={0.22}
        opacity={0.5}
        color="#93c5fd"
      />
      <Sparkles
        count={34}
        scale={[13, 7, 4]}
        size={1.6}
        speed={0.18}
        opacity={0.42}
        color="#ffffff"
      />

      {/* Peripheral floating translucent glass accents — keeps center villa clear */}
      <Float speed={1.25} rotationIntensity={0.25} floatIntensity={0.7}>
        <mesh position={[4.1, 1.85, -1.8]} rotation={[0.45, 0.35, 0]}>
          <torusGeometry args={[0.42, 0.015, 16, 64]} />
          <meshStandardMaterial
            color="#bfdbfe"
            transparent
            opacity={0.34}
            roughness={0.15}
            metalness={0.4}
          />
        </mesh>
      </Float>

      <Float speed={1.55} rotationIntensity={0.2} floatIntensity={0.85}>
        <mesh position={[-4.2, -1.65, -2.1]}>
          <sphereGeometry args={[0.2, 24, 24]} />
          <meshStandardMaterial
            color="#60a5fa"
            transparent
            opacity={0.22}
            roughness={0.2}
          />
        </mesh>
      </Float>

      <Float speed={1.35} rotationIntensity={0.3} floatIntensity={0.65}>
        <mesh position={[3.8, -1.85, -2.4]} rotation={[-0.3, 0.5, 0.2]}>
          <octahedronGeometry args={[0.16, 0]} />
          <meshStandardMaterial
            color="#e2e8f0"
            transparent
            opacity={0.28}
            roughness={0.15}
            metalness={0.5}
          />
        </mesh>
      </Float>
    </group>
  );
}

export default function HeroAmbient3DScene({
  pointerOffset = { x: 0, y: 0 },
}: {
  pointerOffset?: { x: number; y: number };
}) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 6.8], fov: 44 }}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: 'low-power',
      }}
      style={{ pointerEvents: 'none' }}
    >
      <ambientLight intensity={1.0} />
      <directionalLight position={[5, 6, 4]} intensity={0.85} color="#ffffff" />
      <CinematicDepthRig pointerOffset={pointerOffset} />
    </Canvas>
  );
}
