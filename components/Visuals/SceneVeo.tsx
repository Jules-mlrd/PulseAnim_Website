import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useVideoTexture } from '@react-three/drei';
import { VisualConfig } from '../../types';

interface SceneVeoProps {
  config: VisualConfig;
  analyser: AnalyserNode | null;
}

const vertexShader = `
  varying vec2 vUv;
  varying float vElevation;
  
  uniform float uTime;
  uniform float uBass;
  uniform float uTreble;

  void main() {
    vUv = uv;
    
    vec3 pos = position;
    
    // Audio Reactive Displacement
    // Bass creates a large, slow breathing effect
    float breath = sin(uTime * 2.0) * uBass * 0.5;
    
    // Treble creates fast ripples
    float ripple = sin(distance(pos.xy, vec2(0.0)) * 10.0 - uTime * 5.0) * uTreble * 0.2;
    
    // Combine effects on Z-axis
    float elevation = breath + ripple;
    
    // Curvature effect
    pos.z += elevation;
    pos.z += sin(pos.x * 2.0 + uTime * 0.5) * 0.2; // Gentle wave
    
    vElevation = elevation;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const fragmentShader = `
  uniform sampler2D uTexture;
  uniform float uBass;
  uniform float uTreble;
  uniform vec2 uResolution;
  
  varying vec2 vUv;
  varying float vElevation;

  // Simulate CSS "background-size: cover"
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
    // Assume 16:9 for Veo video
    vec2 texRes = vec2(16.0, 9.0);
    vec2 uv = uvCover(vUv, uResolution, texRes);
    
    // Chromatic Aberration based on Bass
    float shift = uBass * 0.02;
    vec4 colorR = texture2D(uTexture, uv + vec2(shift, 0.0));
    vec4 colorG = texture2D(uTexture, uv);
    vec4 colorB = texture2D(uTexture, uv - vec2(shift, 0.0));
    
    vec3 color = vec3(colorR.r, colorG.g, colorB.b);
    
    // Brightness boost on beat
    color += vElevation * 0.5;
    
    gl_FragColor = vec4(color, 1.0);
  }
`;

export const SceneVeo: React.FC<SceneVeoProps> = ({ config, analyser }) => {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const { viewport } = useThree();
  
  // Create a placeholder texture if no video URL is present yet
  const placeholderTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 576;
    const ctx = canvas.getContext('2d');
    if(ctx) {
        ctx.fillStyle = '#111';
        ctx.fillRect(0, 0, 1024, 576);
        ctx.fillStyle = '#333';
        ctx.font = '40px Arial';
        ctx.fillText('Générez une vidéo pour commencer', 200, 288);
    }
    return new THREE.CanvasTexture(canvas);
  }, []);

  // Conditionally use video texture if URL exists
  let videoTexture = null;
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    if (config.videoUrl) {
       // eslint-disable-next-line react-hooks/rules-of-hooks
       videoTexture = useVideoTexture(config.videoUrl);
    }
  } catch(e) {
    console.warn("Video load error", e);
  }

  const activeTexture = videoTexture || placeholderTexture;

  useFrame((state) => {
    if (materialRef.current) {
       let bass = 0;
       let treble = 0;

       if (analyser) {
         const bufferLength = analyser.frequencyBinCount;
         const data = new Uint8Array(bufferLength);
         analyser.getByteFrequencyData(data);
         
         const bRange = Math.floor(bufferLength * 0.1);
         const tRange = Math.floor(bufferLength * 0.5); // High mids + treble
         
         let bSum = 0, tSum = 0;
         
         for(let i=0; i<bufferLength; i++) {
           if(i < bRange) bSum += data[i];
           else if(i > tRange) tSum += data[i];
         }
         
         bass = (bSum / bRange) / 255;
         treble = (tSum / (bufferLength - tRange)) / 255;
       }

       materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
       materialRef.current.uniforms.uBass.value = THREE.MathUtils.lerp(materialRef.current.uniforms.uBass.value, bass * config.distortion, 0.1);
       materialRef.current.uniforms.uTreble.value = THREE.MathUtils.lerp(materialRef.current.uniforms.uTreble.value, treble * config.distortion, 0.1);
       materialRef.current.uniforms.uResolution.value.set(window.innerWidth, window.innerHeight);
    }
  });

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uBass: { value: 0 },
    uTreble: { value: 0 },
    uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
    uTexture: { value: activeTexture }
  }), [activeTexture]);

  // Update texture uniform if it changes
  useEffect(() => {
      if(materialRef.current) {
          materialRef.current.uniforms.uTexture.value = activeTexture;
      }
  }, [activeTexture]);

  const is2D = config.viewMode === '2D';
  const scale: [number, number, number] = is2D 
    ? [viewport.width, viewport.height, 1] 
    : [16, 9, 1];

  return (
    <mesh scale={scale}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};