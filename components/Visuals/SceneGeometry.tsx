import React, { useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { VisualConfig } from '../../types';

interface SceneGeometryProps {
  config: VisualConfig;
  analyser: AnalyserNode | null;
}

const DEFAULT_TEXTURE = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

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

// --- Shaders for World-Space Texture Projection ---

const vertexShader = `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const fragmentShader = `
  uniform vec3 uColor;
  uniform sampler2D uTexture;
  uniform float uHasTexture;
  
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vec4 finalColor = vec4(uColor, 0.9);

    if (uHasTexture > 0.5) {
        // Planar mapping based on world XY coordinates
        // The scene width is approx 30 units. 
        // We map this to 0..1 UV space.
        // Adding a small time-based shift could be cool, but let's keep it static to the world
        // so shapes act as "windows" to the underlying image.
        
        vec2 uvMap = (vWorldPos.xy / 35.0) + 0.5;
        
        // Flip Y to match standard image orientation
        uvMap.y = 1.0 - uvMap.y;
        
        vec4 texColor = texture2D(uTexture, uvMap);
        
        // Mix texture with original opacity
        finalColor = texColor;
        finalColor.a = 0.9; 
    }

    gl_FragColor = finalColor;
  }
`;

interface GeomElementProps {
    typeIndex: number;
    config: VisualConfig;
    bassRef: React.MutableRefObject<number>;
    trebleRef: React.MutableRefObject<number>;
    texture: THREE.Texture | null;
}

const GeomElement: React.FC<GeomElementProps> = ({ typeIndex, config, bassRef, trebleRef, texture }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  
  // Assign a stable random offset for color cycling uniqueness
  const colorOffset = useMemo(() => Math.floor(Math.random() * COLORS.length), []);
  
  const createNewTarget = (idx: number) => {
      const t = TRANSFORM_TYPES[idx];
      const range = t.range * SCALAR * 1.5; 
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
  
  const delayRef = useRef<number>(Math.random() * 2);
  const timerRef = useRef<number>(0);
  
  const uniforms = useMemo(() => ({
      uColor: { value: new THREE.Color(COLORS[colorOffset]) },
      uTexture: { value: texture },
      uHasTexture: { value: texture ? 1.0 : 0.0 }
  }), [colorOffset, texture]);

  useFrame((state, delta) => {
    if (!meshRef.current || !materialRef.current) return;

    const dt = delta * config.particleSpeed;
    timerRef.current += dt;

    if (timerRef.current > delayRef.current) {
        setTarget(createNewTarget(typeIndex));
        timerRef.current = 0;
        delayRef.current = (Math.random() * 1.5 + 0.5) / Math.max(0.1, config.particleSpeed); 
    }

    const bass = bassRef.current;
    const treble = trebleRef.current;
    const lerpFactor = THREE.MathUtils.clamp(dt * (2.0 + bass * 3.0), 0, 1);
    
    meshRef.current.position.x = THREE.MathUtils.lerp(meshRef.current.position.x, target.x, lerpFactor);
    meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, target.y, lerpFactor);
    meshRef.current.position.z = THREE.MathUtils.lerp(meshRef.current.position.z, target.z, lerpFactor);
    meshRef.current.rotation.z = THREE.MathUtils.lerp(meshRef.current.rotation.z, target.rot, lerpFactor);

    const targetSx = target.w;
    const targetSy = target.h;
    const pulse = 1.0 + (bass * 0.6 * config.distortion);
    
    meshRef.current.scale.x = THREE.MathUtils.lerp(meshRef.current.scale.x, targetSx * pulse, lerpFactor);
    meshRef.current.scale.y = THREE.MathUtils.lerp(meshRef.current.scale.y, targetSy * pulse, lerpFactor);

    // Color Cycle Logic
    const time = state.clock.elapsedTime;
    const colorSpeed = 0.5 + (treble * 2.0);
    const cycleIndex = Math.floor(time * colorSpeed + colorOffset + (bass * 2));
    const targetColorHex = COLORS[cycleIndex % COLORS.length];
    const targetCol = new THREE.Color(targetColorHex);
    
    if (bass > 0.6) targetCol.offsetHSL(0, 0, 0.1);

    // Update Uniforms
    materialRef.current.uniforms.uColor.value.lerp(targetCol, 0.05);
    
    if (texture) {
         materialRef.current.uniforms.uTexture.value = texture;
         materialRef.current.uniforms.uHasTexture.value = 1.0;
    } else {
         materialRef.current.uniforms.uHasTexture.value = 0.0;
    }
  });

  return (
    <mesh ref={meshRef}>
      {shapeType === 'rect' ? (
        <planeGeometry args={[1, 1]} />
      ) : (
        <circleGeometry args={[0.5, 32]} />
      )}
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};

export const SceneGeometry: React.FC<SceneGeometryProps> = ({ config, analyser }) => {
  const bassRef = useRef<number>(0);
  const trebleRef = useRef<number>(0);
  const { viewport } = useThree();
  
  // Load texture if url provided, else use default (or handled by null)
  // We use the provided DEFAULT_TEXTURE just to have something valid for useTexture if imageUrl is missing
  // but we logic gate the usage with uHasTexture in shader.
  const textureUrl = config.imageUrl || DEFAULT_TEXTURE;
  const texture = useTexture(textureUrl);

  // Configure texture wrapping
  useMemo(() => {
    if (texture) {
        texture.wrapS = THREE.MirroredRepeatWrapping;
        texture.wrapT = THREE.MirroredRepeatWrapping;
    }
  }, [texture]);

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
         
         // Dynamic Boost
         bassRef.current = Math.pow(bassRef.current, 1.5) * 1.5;
         trebleRef.current = Math.pow(trebleRef.current, 1.5) * 1.5;
    } else {
        bassRef.current = 0;
        trebleRef.current = 0;
    }
  });

  const elements = useMemo(() => {
    const els: { id: number; type: number }[] = [];
    let id = 0;
    const baseCount = 50;
    const multiplier = config.complexity || 1;

    const cLarge = Math.floor(baseCount * multiplier);
    const cMedium = Math.floor(20 * multiplier);
    const cLines = Math.floor(15 * multiplier);
    const cSmall = Math.floor(10 * multiplier);

    for(let i=0; i<cLarge; i++) els.push({ id: id++, type: 0 });
    for(let i=0; i<cMedium; i++) els.push({ id: id++, type: 1 });
    for(let i=0; i<cLines; i++) els.push({ id: id++, type: 2 });
    for(let i=0; i<cSmall; i++) els.push({ id: id++, type: 3 });
    return els;
  }, [config.complexity]);

  const groupScale = (config.viewMode === '2D' ? 1 : 1.5) * (config.scale || 1);

  return (
    <>
      <color attach="background" args={[config.backgroundColor]} />
      
      {/* Note: Removed Background Image component as requested */}
      
      <group scale={[groupScale, groupScale, 1]}>
        {elements.map((el) => (
            <GeomElement 
                key={el.id} 
                typeIndex={el.type} 
                config={config} 
                bassRef={bassRef}
                trebleRef={trebleRef}
                texture={config.imageUrl ? texture : null}
            />
        ))}
      </group>
    </>
  );
};