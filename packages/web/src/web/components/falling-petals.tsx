import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const COUNT = 60;

type P = {
  base: THREE.Vector3;
  speed: number;
  sway: number;
  swaySpeed: number;
  spin: THREE.Vector3;
  scale: number;
  phase: number;
};

export function FallingPetals() {
  const ref = useRef<THREE.InstancedMesh>(null);

  const geo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.bezierCurveTo(0.09, 0.07, 0.09, 0.22, 0, 0.3);
    shape.bezierCurveTo(-0.09, 0.22, -0.09, 0.07, 0, 0);
    const g = new THREE.ShapeGeometry(shape, 12);
    g.center();
    return g;
  }, []);

  const petals = useMemo<P[]>(() => {
    const arr: P[] = [];
    for (let i = 0; i < COUNT; i++) {
      arr.push({
        base: new THREE.Vector3(
          (Math.random() - 0.5) * 8,
          Math.random() * 8 - 1,
          (Math.random() - 0.5) * 6,
        ),
        speed: 0.25 + Math.random() * 0.5,
        sway: 0.4 + Math.random() * 0.9,
        swaySpeed: 0.4 + Math.random() * 0.8,
        spin: new THREE.Vector3(
          Math.random() * 2,
          Math.random() * 2,
          Math.random() * 2,
        ),
        scale: 0.5 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
      });
    }
    return arr;
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = state.clock.elapsedTime;
    petals.forEach((p, i) => {
      const fall = (p.base.y - t * p.speed) % 9;
      const y = fall < -4 ? fall + 9 : fall;
      const x = p.base.x + Math.sin(t * p.swaySpeed + p.phase) * p.sway;
      const z = p.base.z + Math.cos(t * p.swaySpeed * 0.7 + p.phase) * p.sway * 0.5;
      dummy.position.set(x, y, z);
      dummy.rotation.set(
        t * p.spin.x * 0.5 + p.phase,
        t * p.spin.y * 0.5,
        t * p.spin.z * 0.5,
      );
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[geo, undefined, COUNT]}>
      <meshStandardMaterial
        color="#b01029"
        emissive="#4a0311"
        emissiveIntensity={0.4}
        roughness={0.5}
        side={THREE.DoubleSide}
        transparent
        opacity={0.92}
      />
    </instancedMesh>
  );
}
