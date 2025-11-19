import React, { useRef, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { VisualConfig } from '../../types';

interface SceneNetProps {
  config: VisualConfig;
  analyser: AnalyserNode | null;
}

const vertexShader = `
  varying vec2 vUv;
  varying vec3 vPos;
  
  void main() {
    vUv = uv;
    vPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform float iTime;
  uniform vec2 iResolution;
  uniform float uBass;
  uniform float uTreble;
  uniform vec3 uColor1; // Grid Color
  uniform vec3 uColor2; // Sun/Horizon Color
  uniform vec3 uColorBg; // Background

  varying vec2 vUv;
  varying vec3 vPos;

  // Function to simulate CSS "background-size: cover"
  vec2 uvCover(vec2 uv, vec2 resolution, vec2 texRes) {
    float rs = resolution.x / resolution.y;
    float ri = texRes.x / texRes.y;
    vec2 newUv = rs < ri 
        ? vec2(uv.x * (ri / rs), uv.y) 
        : vec2(uv.x, uv.y * (rs / ri));
    
    newUv -= 0.5 * (rs < ri ? vec2((ri/rs) - 1.0, 0.0) : vec2(0.0, (rs/ri) - 1.0));
    return newUv;
  }

  void main() {
    // Assume 16:9 aspect ratio preference for calculation
    vec2 uv = uvCover(vUv, iResolution, vec2(16.0, 9.0));

    // --- Horizon / Sky ---
    // Gradient from dark top to bright bottom
    float skyGradient = smoothstep(0.0, 0.5, 1.0 - uv.y);
    vec3 bg = mix(uColorBg, uColor2 * 0.5, skyGradient * 0.5);

    // --- The Grid (Floor) ---
    // We project a 3D plane onto 2D UVs to simulate a floor
    // Perspective projection simulation
    
    float horizon = 0.5;
    float fov = 0.5;
    
    // Only draw grid below horizon
    vec3 gridColor = vec3(0.0);
    
    if (uv.y < horizon) {
        // Transform UV to Floor Coordinates
        float y = uv.y - horizon;
        float z = fov / y; // Depth
        float x = (uv.x - 0.5) * z; // Width
        
        // Movement
        float speed = 2.0;
        float movement = iTime * speed;
        
        // Warping the grid based on Bass (kick)
        float warp = sin(z * 0.5 - iTime * 2.0) * uBass * 0.1;
        x += warp;

        // Grid Lines
        float gridSize = 1.0;
        // Moving Z
        float gz = fract(z + movement); 
        // Static X
        float gx = fract(x);
        
        // Line thickness
        float thickness = 0.02 * z; // Thicker closer to camera (z small? no z is large here)
        // Correction: z is depth. z=large means close to horizon. z=small means close to camera.
        // Wait, z = fov/y. y is negative (below horizon). abs(y) is small near horizon -> z is large.
        // abs(y) is large at bottom of screen -> z is small.
        
        // Let's just use smoothstep for lines
        float lineZ = step(0.95, gz);
        float lineX = step(0.95, gx);
        
        float gridPattern = max(lineX, lineZ);
        
        // Fade grid into distance
        float fade = smoothstep(0.0, 20.0, z); // Fade out far away (large z)
        // Invert fade logic: We want it visible close (small z) and faded far (large z)
        float visibility = 1.0 - smoothstep(0.0, 10.0, abs(z));
        
        // Grid glow
        gridColor = uColor1 * gridPattern * visibility;
        
        // Reflection of the "Sun" on the grid
        float sunReflect = smoothstep(0.1, 0.0, abs(uv.x - 0.5)) * smoothstep(0.0, -0.5, y);
        gridColor += uColor2 * sunReflect * 0.5;
    }

    // --- The Sun ---
    // Circle at horizon
    vec2 sunPos = vec2(0.5, 0.5 + uBass * 0.05); // Sun jumps on bass
    float sunDist = length(vec2(uv.x, uv.y * (16.0/9.0)) - vec2(sunPos.x, sunPos.y * (16.0/9.0)));
    float sunSize = 0.15 + uBass * 0.05;
    
    float sun = smoothstep(sunSize, sunSize - 0.01, sunDist);
    
    // Sun stripes (Retro style)
    float stripe = sin(uv.y * 100.0 + iTime);
    float stripeMask = step(0.0, stripe);
    // Only stripe the bottom half of sun
    if (uv.y < 0.5) sun *= stripeMask;

    // Sun Glow
    vec3 sunColor = uColor2 * sun;
    // Add glow around sun
    float sunGlow = exp(-sunDist * 5.0) * uTreble;
    sunColor += uColor2 * sunGlow;

    // --- Composition ---
    vec3 finalColor = bg + gridColor + sunColor;

    // Vignette
    float vignette = smoothstep(1.2, 0.5, length(uv - 0.5));
    finalColor *= vignette;

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

export const SceneNet: React.FC<SceneNetProps> = ({ config, analyser }) => {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const { viewport } = useThree();

  useFrame((state) => {
    if (materialRef.current) {
       let bass = 0;
       let treble = 0;

       if (analyser) {
         const bufferLength = analyser.frequencyBinCount;
         const data = new Uint8Array(bufferLength);
         analyser.getByteFrequencyData(data);
         
         const bRange = Math.floor(bufferLength * 0.1);
         const mRange = Math.floor(bufferLength * 0.5);
         
         let bSum = 0, tSum = 0;
         for(let i=0; i<bufferLength; i++) {
           if(i < bRange) bSum += data[i];
           else if(i >= mRange) tSum += data[i];
         }
         
         bass = (bSum / bRange) / 255;
         treble = (tSum / (bufferLength - mRange)) / 255;
       }

       materialRef.current.uniforms.iTime.value = state.clock.elapsedTime * config.particleSpeed;
       materialRef.current.uniforms.uBass.value = THREE.MathUtils.lerp(materialRef.current.uniforms.uBass.value, bass * config.distortion, 0.1);
       materialRef.current.uniforms.uTreble.value = THREE.MathUtils.lerp(materialRef.current.uniforms.uTreble.value, treble * config.distortion, 0.1);
       
       materialRef.current.uniforms.uColor1.value.set(config.primaryColor); // Grid
       materialRef.current.uniforms.uColor2.value.set(config.secondaryColor); // Sun
       materialRef.current.uniforms.uColorBg.value.set(config.backgroundColor);
       
       materialRef.current.uniforms.iResolution.value.set(window.innerWidth, window.innerHeight);
    }
  });

  const uniforms = useMemo(() => ({
    iTime: { value: 0 },
    iResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
    uBass: { value: 0 },
    uTreble: { value: 0 },
    uColor1: { value: new THREE.Color(config.primaryColor) },
    uColor2: { value: new THREE.Color(config.secondaryColor) },
    uColorBg: { value: new THREE.Color(config.backgroundColor) }
  }), []);

  // Fullscreen plane logic
  const is2D = config.viewMode === '2D';
  const scale: [number, number, number] = is2D 
    ? [viewport.width, viewport.height, 1] 
    : [20, 11.25, 1]; // Fixed 16:9 ratio in 3D

  return (
    <mesh scale={scale}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        depthWrite={false}
        depthTest={false}
      />
    </mesh>
  );
};