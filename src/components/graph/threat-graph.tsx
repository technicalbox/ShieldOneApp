import React, { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Sphere, Line, Html } from "@react-three/drei";
import * as THREE from "three";
import { GraphData, GraphNode, GraphLink } from "@/lib/intelligence/queries";
import { cn } from "@/lib/utils";

type ThreatGraphProps = {
  data: GraphData;
  className?: string;
};

function GraphSimulation({ data }: { data: GraphData }) {
  const nodesRef = useRef<THREE.InstancedMesh>(null);
  
  // Basic random spherical layout
  const nodePositions = useMemo(() => {
    const positions = new Map<string, THREE.Vector3>();
    data.nodes.forEach((node) => {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      const radius = 10 + Math.random() * 10;
      
      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.sin(phi) * Math.sin(theta);
      const z = radius * Math.cos(phi);
      
      positions.set(node.id, new THREE.Vector3(x, y, z));
    });
    return positions;
  }, [data.nodes]);

  const links = useMemo(() => {
    return data.links.map(link => {
      const sourcePos = nodePositions.get(link.source);
      const targetPos = nodePositions.get(link.target);
      if (sourcePos && targetPos) {
         return { source: sourcePos, target: targetPos };
      }
      return null;
    }).filter(Boolean) as { source: THREE.Vector3, target: THREE.Vector3 }[];
  }, [data.links, nodePositions]);

  // For a dynamic force layout we'd update positions in useFrame, 
  // but for a visually pleasing static snapshot we just spin the group.
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.001;
      groupRef.current.rotation.x += 0.0005;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Nodes */}
      {data.nodes.map((node) => {
        const pos = nodePositions.get(node.id)!;
        const isReport = node.type === "report";
        const color = isReport ? "#ff4040" : "#ffb700"; // Red for reports, amber for entities
        
        return (
          <group key={node.id} position={pos}>
            <Sphere args={[isReport ? 0.6 : 0.4, 16, 16]}>
              <meshStandardMaterial 
                color={color} 
                emissive={color}
                emissiveIntensity={0.5}
                roughness={0.2}
              />
            </Sphere>
            {/* We could add HTML tooltips here for hover */}
            <Html distanceFactor={15} center zIndexRange={[100, 0]}>
              <div className="pointer-events-none text-xs font-mono text-white/50 bg-background/50 px-1 py-0.5 rounded backdrop-blur-sm opacity-0 hover:opacity-100 transition-opacity">
                {node.label}
              </div>
            </Html>
          </group>
        );
      })}

      {/* Links */}
      {links.map((link, i) => (
        <Line
          key={i}
          points={[link.source, link.target]}
          color="#ffb700"
          opacity={0.15}
          transparent
          lineWidth={1}
        />
      ))}
    </group>
  );
}

export function ThreatGraph({ data, className }: ThreatGraphProps) {
  if (data.nodes.length === 0) {
    return (
      <div className={cn("flex items-center justify-center bg-deep border-hairline border rounded-2xl", className)}>
        <p className="text-muted-foreground font-mono text-sm">No threat relations available.</p>
      </div>
    );
  }

  return (
    <div className={cn("relative w-full rounded-2xl overflow-hidden bg-deep border-hairline border", className)}>
      <Canvas camera={{ position: [0, 0, 35], fov: 45 }}>
        <color attach="background" args={["#030712"]} />
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} color="#ffb700" />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#4338ca" />
        
        <GraphSimulation data={data} />
        
        <OrbitControls 
          enablePan={false}
          enableZoom={true}
          maxDistance={60}
          minDistance={10}
          autoRotate={false}
        />
      </Canvas>
      <div className="absolute top-4 left-4 pointer-events-none">
        <p className="font-mono text-xs text-muted-foreground uppercase tracking-wider">
          Intelligence Graph (3D)
        </p>
        <div className="flex gap-4 mt-2">
           <div className="flex items-center gap-2">
             <span className="w-2 h-2 rounded-full bg-[#ff4040]"></span>
             <span className="text-[10px] text-foreground/70 font-mono">Reports</span>
           </div>
           <div className="flex items-center gap-2">
             <span className="w-2 h-2 rounded-full bg-[#ffb700]"></span>
             <span className="text-[10px] text-foreground/70 font-mono">Entities</span>
           </div>
        </div>
      </div>
    </div>
  );
}
