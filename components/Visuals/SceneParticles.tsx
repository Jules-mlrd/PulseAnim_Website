import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { VisualConfig } from '../../types';

interface SceneParticlesProps {
  config: VisualConfig;
  analyser: AnalyserNode | null;
}

export const SceneParticles: React.FC<SceneParticlesProps> = ({ config, analyser }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = 2000;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  // Random initial positions
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      const t = Math.random() * 100;
      const factor = 20 + Math.random() * 100;
      const speed = 0.01 + Math.random() / 200;
      const xFactor = -50 + Math.random() * 100;
      const yFactor = -50 + Math.random() * 100;
      const zFactor = -50 + Math.random() * 100;
      temp.push({ t, factor, speed, xFactor, yFactor, zFactor, mx: 0, my: 0 });
    }
    return temp;
  }, []);

  useFrame((state) => {
    if (!meshRef.current || !analyser) return;

    // Get audio data directly for performance
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    analyser.getByteFrequencyData(dataArray);
    
    // Calculate bass average for global pulse
    let bassSum = 0;
    for(let i=0; i<10; i++) bassSum += dataArray[i];
    const bassAvg = bassSum / 10;
    const scaleBase = 1 + (bassAvg / 255) * config.particleSpeed * 2;

    particles.forEach((particle, i) => {
      let { t, factor, speed, xFactor, yFactor, zFactor } = particle;
      
      // Update time
      t = particle.t += speed / 2;
      
      // Audio reactivity per particle (mapped to different freq bins)
      const audioIndex = i % bufferLength;
      const audioValue = dataArray[audioIndex] / 255; // 0 to 1

      const a = Math.cos(t) + Math.sin(t * 1) / 10;
      const b = Math.sin(t) + Math.cos(t * 2) / 10;
      const s = Math.cos(t);

      // Move particles based on mode
      dummy.position.set(
        (particle.mx / 10) * a + xFactor + Math.cos((t / 10) * factor) + (Math.sin(t * 1) * factor) / 10,
        (particle.my / 10) * b + yFactor + Math.sin((t / 10) * factor) + (Math.cos(t * 2) * factor) / 10,
        (particle.my / 10) * b + zFactor + Math.cos((t / 10) * factor) + (Math.sin(t * 3) * factor) / 10
      );

      // Scale based on audio
      const scale = (audioValue * 2 * config.particleSpeed) + 0.5;
      dummy.scale.set(scale, scale, scale);
      
      // Rotation
      dummy.rotation.set(s * 5, s * 5, s * 5);
      dummy.updateMatrix();
      
      meshRef.current!.setMatrixAt(i, dummy.matrix);
      
      // Dynamic color update (expensive, maybe throttle if needed, but okay for 2000 particles on modern GPU)
      // Interpolate between primary and secondary based on audio intensity
      const color1 = new THREE.Color(config.primaryColor);
      const color2 = new THREE.Color(config.secondaryColor);
      const finalColor = color1.lerp(color2, audioValue);
      meshRef.current!.setColorAt(i, finalColor);
    });
    
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
    
    // Rotate entire cloud slowly
    meshRef.current.rotation.y += 0.001 * config.particleSpeed;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <dodecahedronGeometry args={[0.2, 0]} />
      <meshPhongMaterial />
    </instancedMesh>
  );
};