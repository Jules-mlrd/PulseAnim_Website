import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { VisualConfig } from '../../types';

interface SceneCyberGridProps {
  config: VisualConfig;
  analyser: AnalyserNode | null;
}

export const SceneCyberGrid: React.FC<SceneCyberGridProps> = ({ config, analyser }) => {
  const count = 20; // 20x20 grid
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    if (!meshRef.current || !analyser) return;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    analyser.getByteFrequencyData(dataArray);

    let i = 0;
    const spacing = 1.5;
    const offset = (count * spacing) / 2;

    for (let x = 0; x < count; x++) {
      for (let z = 0; z < count; z++) {
        const dist = Math.sqrt(Math.pow(x - count/2, 2) + Math.pow(z - count/2, 2));
        
        // Map distance to frequency bin (center = bass, edges = treble)
        const binIndex = Math.floor((dist / (count/1.5)) * (bufferLength / 2));
        const safeIndex = Math.min(binIndex, bufferLength - 1);
        const val = dataArray[safeIndex] / 255;

        const height = 0.1 + (val * 5 * config.particleSpeed);
        
        dummy.position.set(
            (x * spacing) - offset,
            height / 2 - 5, // Center vertically roughly
            (z * spacing) - offset
        );
        
        dummy.scale.set(1, height, 1);
        dummy.updateMatrix();
        
        meshRef.current.setMatrixAt(i, dummy.matrix);
        
        const color = new THREE.Color(config.secondaryColor).lerp(new THREE.Color(config.primaryColor), val);
        meshRef.current.setColorAt(i, color);
        
        i++;
      }
    }
    
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
    
    // Rotate grid
    meshRef.current.rotation.y = state.clock.elapsedTime * 0.1;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count * count]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial roughness={0.1} metalness={0.8} />
    </instancedMesh>
  );
};