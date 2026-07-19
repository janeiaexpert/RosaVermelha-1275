import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Builds a single cupped rose-petal geometry as a parametric surface.
 * The petal grows along +Y (base -> tip), width along X, and curls along Z.
 */
function makePetalGeometry(segU = 24, segV = 20, curl = 1) {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iu = 0; iu <= segU; iu++) {
    const u = iu / segU; // 0 base -> 1 tip
    // Width profile: narrow base, wide belly, soft point at tip.
    const width = Math.pow(Math.sin(Math.PI * (0.15 + u * 0.85)), 0.7) * 0.62;
    // Length along Y with a gentle backward arc near the tip.
    const y = u * 1.15;
    // The whole petal leans/arcs backward (outward) toward the tip.
    const arc = Math.pow(u, 1.8) * 0.34 * curl;

    for (let iv = 0; iv <= segV; iv++) {
      const v = (iv / segV) * 2 - 1; // -1..1 across width
      const x = v * width;
      // Cup the petal across its width (edges rise toward viewer).
      const cup = Math.pow(Math.abs(v), 1.9) * width * 0.9 * curl;
      // Ruffle the top edge slightly for a natural, soft look.
      const ruffle =
        Math.sin(v * Math.PI * 3) * 0.02 * Math.pow(u, 3) * curl;
      const z = -arc - cup + ruffle;

      positions.push(x, y, z);
      uvs.push(iu / segU, iv / segV);
      normals.push(0, 0, 1);
    }
  }

  const row = segV + 1;
  for (let iu = 0; iu < segU; iu++) {
    for (let iv = 0; iv < segV; iv++) {
      const a = iu * row + iv;
      const b = a + row;
      indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

type PetalDef = {
  matrix: THREE.Matrix4;
  shade: number; // 0 deep -> 1 bright
};

const GOLDEN = Math.PI * (3 - Math.sqrt(5)); // ~137.5deg

function buildPetals(): { defs: PetalDef[]; total: number } {
  const defs: PetalDef[] = [];
  const total = 52;

  const dummy = new THREE.Object3D();

  for (let i = 0; i < total; i++) {
    const t = i / (total - 1); // 0 inner -> 1 outer
    const az = i * GOLDEN;

    const scale = THREE.MathUtils.lerp(0.32, 1.15, Math.pow(t, 0.85));
    const tilt = THREE.MathUtils.lerp(
      THREE.MathUtils.degToRad(6),
      THREE.MathUtils.degToRad(82),
      Math.pow(t, 0.95),
    );
    const radial = THREE.MathUtils.lerp(0.015, 0.22, Math.pow(t, 1.1));
    const baseY = THREE.MathUtils.lerp(0.16, -0.02, Math.pow(t, 1.4));

    dummy.position.set(0, 0, 0);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.rotateY(az);
    dummy.translateX(radial);
    dummy.translateY(baseY);
    // Lean the tip outward (toward +X in the rotated frame).
    dummy.rotateZ(-tilt);
    // Slight random yaw so petals feel organic.
    dummy.rotateY(Math.sin(i * 12.9898) * 0.12);
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();

    defs.push({
      matrix: dummy.matrix.clone(),
      // Inner petals darker/deeper, outer petals a touch brighter.
      shade: THREE.MathUtils.clamp(0.25 + t * 0.75, 0, 1),
    });
  }

  return { defs, total };
}

export function Rose() {
  const groupRef = useRef<THREE.Group>(null);
  const innerRef = useRef<THREE.InstancedMesh>(null);
  const outerRef = useRef<THREE.InstancedMesh>(null);

  const innerGeo = useMemo(() => makePetalGeometry(24, 20, 1.25), []);
  const outerGeo = useMemo(() => makePetalGeometry(28, 22, 0.85), []);

  const { defs } = useMemo(() => buildPetals(), []);

  const split = 18; // first N petals use the tighter inner geometry
  const innerDefs = defs.slice(0, split);
  const outerDefs = defs.slice(split);

  // Apply matrices + per-petal colors once mounted.
  useMemo(() => {
    const deep = new THREE.Color("#7a0a1c");
    const bright = new THREE.Color("#d11733");
    const apply = (
      mesh: THREE.InstancedMesh | null,
      list: PetalDef[],
    ) => {
      if (!mesh) return;
      const c = new THREE.Color();
      list.forEach((d, idx) => {
        mesh.setMatrixAt(idx, d.matrix);
        c.copy(deep).lerp(bright, d.shade);
        mesh.setColorAt(idx, c);
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    };
    apply(innerRef.current, innerDefs);
    apply(outerRef.current, outerDefs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [innerRef.current, outerRef.current]);

  // Gentle idle breathing.
  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.rotation.y = Math.sin(t * 0.15) * 0.06;
    groupRef.current.position.y = 0.35 + Math.sin(t * 0.6) * 0.015;
  });

  return (
    <group ref={groupRef} position={[0, 0.35, 0]}>
      {/* Inner tightly-curled petals */}
      <instancedMesh
        ref={innerRef}
        args={[innerGeo, undefined, innerDefs.length]}
      >
        <meshPhysicalMaterial
          vertexColors
          side={THREE.DoubleSide}
          roughness={0.42}
          metalness={0}
          clearcoat={0.5}
          clearcoatRoughness={0.5}
          sheen={0.8}
          sheenColor={"#ff4d6d"}
          emissive={"#3a0210"}
          emissiveIntensity={0.35}
        />
      </instancedMesh>

      {/* Outer open petals */}
      <instancedMesh
        ref={outerRef}
        args={[outerGeo, undefined, outerDefs.length]}
      >
        <meshPhysicalMaterial
          vertexColors
          side={THREE.DoubleSide}
          roughness={0.48}
          metalness={0}
          clearcoat={0.4}
          clearcoatRoughness={0.6}
          sheen={0.7}
          sheenColor={"#ff4d6d"}
          emissive={"#2a010c"}
          emissiveIntensity={0.28}
        />
      </instancedMesh>

      {/* Receptacle / base of the bloom */}
      <mesh position={[0, -0.02, 0]}>
        <sphereGeometry args={[0.16, 24, 16]} />
        <meshStandardMaterial color="#5a0a16" roughness={0.7} />
      </mesh>

      <Sepals />
      <Stem />
    </group>
  );
}

function Sepals() {
  const items = useMemo(() => {
    const arr: { rot: number }[] = [];
    for (let i = 0; i < 5; i++) arr.push({ rot: (i / 5) * Math.PI * 2 });
    return arr;
  }, []);
  return (
    <group position={[0, -0.06, 0]}>
      {items.map((s, i) => (
        <mesh
          key={i}
          rotation={[Math.PI * 0.78, 0, s.rot]}
          position={[
            Math.cos(s.rot) * 0.12,
            -0.02,
            Math.sin(s.rot) * 0.12,
          ]}
        >
          <coneGeometry args={[0.05, 0.4, 8]} />
          <meshStandardMaterial color="#2f5a24" roughness={0.7} />
        </mesh>
      ))}
    </group>
  );
}

function Stem() {
  const curve = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.1, 0),
      new THREE.Vector3(0.04, -0.9, 0.03),
      new THREE.Vector3(-0.05, -1.7, -0.02),
      new THREE.Vector3(0.03, -2.5, 0.04),
    ]);
  }, []);

  return (
    <group>
      <mesh>
        <tubeGeometry args={[curve, 40, 0.035, 10, false]} />
        <meshStandardMaterial color="#2f5a24" roughness={0.6} />
      </mesh>
      <Leaf position={[0.02, -1.0, 0.02]} rot={[0.2, 0.6, -0.5]} />
      <Leaf position={[-0.03, -1.55, -0.01]} rot={[0.1, -2.4, 0.6]} />
      <Leaf position={[0.02, -2.05, 0.03]} rot={[0.25, 1.8, -0.4]} />
    </group>
  );
}

function Leaf({
  position,
  rot,
}: {
  position: [number, number, number];
  rot: [number, number, number];
}) {
  const geo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.bezierCurveTo(0.12, 0.14, 0.12, 0.42, 0, 0.6);
    shape.bezierCurveTo(-0.12, 0.42, -0.12, 0.14, 0, 0);
    const g = new THREE.ShapeGeometry(shape, 24);
    return g;
  }, []);
  return (
    <mesh geometry={geo} position={position} rotation={rot}>
      <meshStandardMaterial
        color="#2c5a22"
        roughness={0.55}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}
