import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { organismFragment, organismVertex } from "./organism-shader";
import { buildConnections, buildOrganismGeometry } from "./organism-geometry";
import { useExperienceStore } from "@/stores/experience-store";

type Props = { count: number; reduced: boolean };

/** Living information: particles are data, links are reasoning, pulse is thought. */
export function ThreatOrganism({ count, reduced }: Props) {
  const points = useRef<THREE.Points>(null);
  const group = useRef<THREE.Group>(null);
  const lines = useRef<THREE.LineSegments>(null);
  const { viewport } = useThree();

  const { positions, targets, seeds } = useMemo(
    () => buildOrganismGeometry(count),
    [count],
  );
  const linkGeometry = useMemo(
    () => buildConnections(positions, reduced ? 120 : 420),
    [positions, reduced],
  );

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPhase: { value: 0 },
      uPixelRatio: { value: 1 },
      uSize: { value: 9 },
      uSignal: { value: new THREE.Color("#B3CFE5") },
      uDim: { value: new THREE.Color("#0A1931") },
    }),
    [],
  );

  useFrame((state, delta) => {
    const progress = useExperienceStore.getState().progress;
    const targetPhase = progress * 2;
    uniforms.uPhase.value = THREE.MathUtils.damp(
      uniforms.uPhase.value,
      targetPhase,
      3,
      delta,
    );
    uniforms.uTime.value += reduced ? 0 : delta;
    uniforms.uPixelRatio.value = Math.min(state.gl.getPixelRatio(), 2);

    if (group.current) {
      const t = state.clock.elapsedTime;
      group.current.rotation.y = reduced ? 0.4 : t * 0.06 + progress * 1.2;
      group.current.rotation.x = Math.sin(t * 0.12) * 0.08 - progress * 0.15;
      const scale = viewport.width < 6 ? 0.72 : 1;
      group.current.scale.setScalar(scale);
    }
    if (lines.current) {
      const material = lines.current.material as THREE.LineBasicMaterial;
      const swarm = Math.min(uniforms.uPhase.value, 1);
      material.opacity = 0.16 * (1 - swarm) + 0.22 * Math.max(0, uniforms.uPhase.value - 1);
    }
  });

  return (
    <group ref={group}>
      <points ref={points} frustumCulled>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-aTarget" args={[targets, 3]} />
          <bufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
        </bufferGeometry>
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={organismVertex}
          fragmentShader={organismFragment}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
      <lineSegments ref={lines} geometry={linkGeometry}>
        <lineBasicMaterial color="#B3CFE5" transparent opacity={0.12} depthWrite={false} />
      </lineSegments>
    </group>
  );
}
