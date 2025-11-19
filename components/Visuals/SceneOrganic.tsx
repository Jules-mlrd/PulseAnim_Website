import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshDistortMaterial, Sphere } from '@react-three/drei';
import * as THREE from 'three';
import { VisualConfig } from '../../types';

interface SceneOrganicProps {
  config: VisualConfig;
  analyser: AnalyserNode | null;
}

export const SceneOrganic: React.FC<SceneOrganicProps> = ({ config, analyser }) => {
  const materialRef = useRef<any>(null);
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!analyser || !materialRef.current || !meshRef.current) return;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    analyser.getByteFrequencyData(dataArray);

    // Calculate overall intensity
    let sum = 0;
    for (let i = 0; i < bufferLength; i++) sum += dataArray[i];
    const avg = sum / bufferLength;
    const normalizedAvg = avg / 255;

    // Distort based on bass/volume
    const distortStrength = config.distortion + (normalizedAvg * 2);
    materialRef.current.distort = THREE.MathUtils.lerp(materialRef.current.distort, distortStrength, 0.1);
    
    // Speed up wobbles on loud parts
    materialRef.current.speed = config.particleSpeed * (1 + normalizedAvg * 4);

    // Color pulse
    const color1 = new THREE.Color(config.primaryColor);
    const color2 = new THREE.Color(config.secondaryColor);
    materialRef.current.color.lerp(normalizedAvg > 0.5 ? color2 : color1, 0.1);

    // Gentle rotation
    meshRef.current.rotation.z += 0.002;
    meshRef.current.rotation.x += 0.002;
  });

  return (
    <Sphere ref={meshRef} args={[1, 64, 64]} scale={2}>
      <MeshDistortMaterial
        ref={materialRef}
        color={config.primaryColor}
        envMapIntensity={1}
        clearcoat={1}
        clearcoatRoughness={0.1}
        metalness={0.1}
      />
    </Sphere>
  );
};