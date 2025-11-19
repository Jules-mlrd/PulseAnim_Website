import React, { useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { VisualConfig } from '../../types';

interface SceneGeometryProps {
  config: VisualConfig;
  analyser: AnalyserNode | null;
}

// "Basquiat" Palette
const COLORS = ["#8CABD9", "#F6A7B8", "#F1EC7A", "#1D4D9F", "#F08838"];

// Convert p5 pixels to Three.js world units (approximate)
const SCALAR = 0.025; 

const TRANSFORM_TYPES = [
    { wMin: 250, wMax: 500, hMin: 250, hMax: 500, range: 500, zRange: 0.5 }, // Large background shapes
    { wMin: 10, wMax: 250, hMin: 10, hMax: 250, range: 600, zRange: 2.0 },   // Medium shapes
    { wMin: 2, wMax: 20, hMin: 50, hMax: 800, range: 700, zRange: 3.0 },     // Thin lines
    { wMin: 20, wMax: 80, hMin: 20, hMax: 80, range: 800, zRange: 4.0 },     // Small details
];

const getRandomRange = (min: number, max: number) => Math.random() * (max - min) + min;

interface GeomElementProps {
    typeIndex: number;
    config: VisualConfig;
    bassRef: React.MutableRefObject<number>;
    trebleRef: React.MutableRefObject<number>;
}

const GeomElement: React.FC<GeomElementProps> = ({ typeIndex, config, bassRef, trebleRef }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.MeshBasicMaterial>(null);
  
  // Assign a stable random offset for color cycling uniqueness
  const colorOffset = useMemo(() => Math.floor(Math.random() * COLORS.length), []);
  
  // Create a target state for animation
  const createNewTarget = (idx: number) => {
      const t = TRANSFORM_TYPES[idx];
      const range = t.range * SCALAR * 1.5; 
      
      // Fix Z-fighting by giving distinct Z-layers based on type and randomness
      // Large shapes in back, small in front
      const baseZ = (idx * 2); 
      
      return {
          x: (Math.random() - 0.5) * range * 2,
          y: (Math.random() - 0.5) * range * 2,
          z: baseZ + (Math.random() - 0.5) * t.zRange, 
          w: getRandomRange(t.wMin, t.wMax) * SCALAR,
          h: getRandomRange(t.hMin, t.hMax) * SCALAR,
          rot: Math.random() * Math.PI * 2,
      };
  };

  const [target, setTarget] = useState(() => createNewTarget(typeIndex));
  const [shapeType] = useState(() => Math.random() > 0.5 ? 'rect' : 'circle');
  
  const delayRef = useRef(Math.random() * 2);
  const timerRef = useRef(0);

  useFrame((state, delta) => {
    if (!meshRef.current || !materialRef.current) return;

    const dt = delta * config.particleSpeed;
    timerRef.current += dt;

    // Trigger new target position periodically
    if (timerRef.current > delayRef.current) {
        setTarget(createNewTarget(typeIndex));
        timerRef.current = 0;
        delayRef.current = (Math.random() * 1.5 + 0.5) / Math.max(0.1, config.particleSpeed); 
    }

    const bass = bassRef.current;
    const treble = trebleRef.current;

    // --- Motion Smoothing ---
    // Use a cleaner lerp factor. 
    const lerpFactor = THREE.MathUtils.clamp(dt * (2.0 + bass * 3.0), 0, 1);
    
    meshRef.current.position.x = THREE.MathUtils.lerp(meshRef.current.position.x, target.x, lerpFactor);
    meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, target.y, lerpFactor);
    meshRef.current.position.z = THREE.MathUtils.lerp(meshRef.current.position.z, target.z, lerpFactor);
    meshRef.current.rotation.z = THREE.MathUtils.lerp(meshRef.current.rotation.z, target.rot, lerpFactor);

    // --- Scale Reactivity ---
    const targetSx = target.w;
    const targetSy = target.h;
    // Pulse scale with Bass
    const pulse = 1.0 + (bass * 0.6 * config.distortion);
    
    meshRef.current.scale.x = THREE.MathUtils.lerp(meshRef.current.scale.x, targetSx * pulse, lerpFactor);
    meshRef.current.scale.y = THREE.MathUtils.lerp(meshRef.current.scale.y, targetSy * pulse, lerpFactor);

    // --- Color Reactivity ---
    // Cycle colors based on time + audio intensity
    const time = state.clock.elapsedTime;
    const colorSpeed = 0.5 + (treble * 2.0);
    const cycleIndex = Math.floor(time * colorSpeed + colorOffset + (bass * 2));
    
    const targetColorHex = COLORS[cycleIndex % COLORS.length];
    const targetCol = new THREE.Color(targetColorHex);
    
    // Brighten on beat
    if (bass > 0.6) targetCol.offsetHSL(0, 0, 0.1);

    materialRef.current.color.lerp(targetCol, 0.05); 
  });

  return (
    <mesh ref={meshRef}>
      {shapeType === 'rect' ? (
        <planeGeometry args={[1, 1]} />
      ) : (
        <circleGeometry args={[0.5, 32]} />
      )}
      <meshBasicMaterial 
        ref={materialRef}
        transparent 
        opacity={0.9} 
        side={THREE.DoubleSide} 
      />
    </mesh>
  );
};

export const SceneGeometry: React.FC<SceneGeometryProps> = ({ config, analyser }) => {
  // Refs for audio data to avoid re-renders
  const bassRef = useRef(0);
  const trebleRef = useRef(0);
  
  useFrame(() => {
    if (analyser) {
         const bufferLength = analyser.frequencyBinCount;
         const data = new Uint8Array(bufferLength);
         analyser.getByteFrequencyData(data);
         
         let bSum = 0;
         const bRange = Math.floor(bufferLength * 0.15);
         for(let i=0; i<bRange; i++) bSum += data[i];
         bassRef.current = (bSum / bRange) / 255;

         let tSum = 0;
         const tStart = Math.floor(bufferLength * 0.7);
         for(let i=tStart; i<bufferLength; i++) tSum += data[i];
         trebleRef.current = (tSum / (bufferLength - tStart)) / 255;

    } else {
        bassRef.current = 0;
        trebleRef.current = 0;
    }
  });

  // Re-generate elements when complexity changes
  const elements = useMemo(() => {
    const els = [];
    let id = 0;
    const baseCount = 50;
    const multiplier = config.complexity || 1;

    const cLarge = Math.floor(baseCount * multiplier);
    const cMedium = Math.floor(20 * multiplier);
    const cLines = Math.floor(15 * multiplier);
    const cSmall = Math.floor(10 * multiplier);

    for(let i=0; i<cLarge; i++) els.push({ id: id++, type: 0 }); // Large
    for(let i=0; i<cMedium; i++) els.push({ id: id++, type: 1 }); // Medium
    for(let i=0; i<cLines; i++) els.push({ id: id++, type: 2 }); // Lines
    for(let i=0; i<cSmall; i++) els.push({ id: id++, type: 3 }); // Small
    return els;
  }, [config.complexity]);

  const groupScale = (config.viewMode === '2D' ? 1 : 1.5) * (config.scale || 1);

  return (
    <>
      {/* Dynamic Background Color */}
      <color attach="background" args={[config.backgroundColor]} />
      
      <group scale={[groupScale, groupScale, 1]}>
        {elements.map((el) => (
            <GeomElement 
                key={el.id} 
                typeIndex={el.type} 
                config={config} 
                bassRef={bassRef}
                trebleRef={trebleRef}
            />
        ))}
      </group>
    </>
  );
};