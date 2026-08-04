import * as THREE from "three";

export type OrganismGeometry = {
  positions: Float32Array;
  targets: Float32Array;
  seeds: Float32Array;
};

/** Fibonacci sphere shell + scattered swarm target for each particle. */
export function buildOrganismGeometry(count: number): OrganismGeometry {
  const positions = new Float32Array(count * 3);
  const targets = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  const golden = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const radius = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i;
    const shell = 1.5 + (Math.sin(i * 12.9898) * 0.5 + 0.5) * 0.35;

    positions[i * 3] = Math.cos(theta) * radius * shell;
    positions[i * 3 + 1] = y * shell;
    positions[i * 3 + 2] = Math.sin(theta) * radius * shell;

    const spread = 2.6 + (Math.sin(i * 78.233) * 0.5 + 0.5) * 2.4;
    targets[i * 3] = Math.cos(theta * 1.7) * radius * spread;
    targets[i * 3 + 1] = y * spread * 0.8 + Math.sin(i * 0.37) * 0.6;
    targets[i * 3 + 2] = Math.sin(theta * 1.7) * radius * spread;

    seeds[i] = (Math.sin(i * 43758.5453) * 0.5 + 0.5) % 1;
  }

  return { positions, targets, seeds };
}

/** Sparse *nearest-neighbour* links — short local edges, never long streaks. */
export function buildConnections(
  positions: Float32Array,
  linkCount: number,
): THREE.BufferGeometry {
  const total = positions.length / 3;
  const maxLen = 0.34; // world units — keeps edges local to the shell
  const verts: number[] = [];

  const dist = (a: number, b: number) => {
    const dx = positions[a * 3]! - positions[b * 3]!;
    const dy = positions[a * 3 + 1]! - positions[b * 3 + 1]!;
    const dz = positions[a * 3 + 2]! - positions[b * 3 + 2]!;
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  };

  for (let i = 0; i < linkCount * 3 && verts.length < linkCount * 6; i++) {
    const a = Math.floor((Math.sin(i * 12.9898) * 0.5 + 0.5) * (total - 1));

    // Fibonacci-sphere neighbours cluster around a few index offsets.
    let best = -1;
    let bestD = maxLen;
    for (const step of [1, 2, 3, 5, 8, 13, 21, 34, 55, 89]) {
      for (const s of [a + step, a - step]) {
        if (s < 0 || s >= total) continue;
        const d = dist(a, s);
        if (d < bestD) {
          bestD = d;
          best = s;
        }
      }
    }
    if (best < 0) continue;

    verts.push(
      positions[a * 3]!,
      positions[a * 3 + 1]!,
      positions[a * 3 + 2]!,
      positions[best * 3]!,
      positions[best * 3 + 1]!,
      positions[best * 3 + 2]!,
    );
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array(verts), 3),
  );
  return geometry;
}

