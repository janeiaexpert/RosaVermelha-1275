import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, ContactShadows } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import { Rose } from "./rose";
import { FallingPetals } from "./falling-petals";

export function RoseScene() {
  return (
    <Canvas
      camera={{ position: [0, 1.7, 5.6], fov: 40 }}
      dpr={[1, 2]}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
      onCreated={({ scene }) => {
        scene.fog = new THREE.FogExp2("#0a0507", 0.14);
      }}
    >
      <color attach="background" args={["#0a0507"]} />

      {/* Lighting — warm key, rosy rim, low fill */}
      <ambientLight intensity={0.25} color="#40202a" />
      <spotLight
        position={[3, 6, 4]}
        angle={0.5}
        penumbra={1}
        intensity={90}
        color="#ffd9c0"
        distance={20}
        castShadow
      />
      <pointLight position={[-4, 2, -3]} intensity={40} color="#ff3b6b" />
      <pointLight position={[0, 1, 5]} intensity={18} color="#ffb3c1" />
      <pointLight position={[0, -1, -4]} intensity={12} color="#c8102e" />

      <Suspense fallback={null}>
        <group position={[0, 0.2, 0]}>
          <Rose />
          <ContactShadows
            position={[0, -2.9, 0]}
            opacity={0.5}
            scale={8}
            blur={2.6}
            far={4}
            color="#1a0006"
          />
        </group>
        <FallingPetals />
      </Suspense>

      <EffectComposer>
        <Bloom
          intensity={0.9}
          luminanceThreshold={0.2}
          luminanceSmoothing={0.9}
          mipmapBlur
          radius={0.7}
        />
        <Vignette eskil={false} offset={0.25} darkness={0.85} />
      </EffectComposer>

      <OrbitControls
        enablePan={false}
        enableZoom
        minDistance={2.4}
        maxDistance={7}
        minPolarAngle={Math.PI * 0.15}
        maxPolarAngle={Math.PI * 0.62}
        autoRotate
        autoRotateSpeed={0.5}
        enableDamping
        dampingFactor={0.06}
        target={[0, 0.6, 0]}
      />
    </Canvas>
  );
}
