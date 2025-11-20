import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { VisualConfig } from '../../types';

interface SceneLingProps {
  config: VisualConfig;
  analyser: AnalyserNode | null;
}

const snoise3 = `
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2  C = vec2(1.0/6.0, 1.0/3.0) ;
  const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);

  vec3 i  = floor(v + dot(v, C.yyy) );
  vec3 x0 = v - i + dot(i, C.xxx) ;

  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min( g.xyz, l.zxy );
  vec3 i2 = max( g.xyz, l.zxy );

  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;

  i = mod289(i);
  vec4 p = permute( permute( permute(
             i.z + vec4(0.0, i1.z, i2.z, 1.0 ))
           + i.y + vec4(0.0, i1.y, i2.y, 1.0 ))
           + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));

  float n_ = 0.142857142857; 
  vec3  ns = n_ * D.wyz - D.xzx;

  vec4 j = p - 49.0 * floor(p * ns.z * ns.z); 

  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_ );   

  vec4 x = x_ *ns.x + ns.yyyy;
  vec4 y = y_ *ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);

  vec4 b0 = vec4( x.xy, y.xy );
  vec4 b1 = vec4( x.zw, y.zw );

  vec4 s0 = floor(b0)*2.0 + 1.0;
  vec4 s1 = floor(b1)*2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));

  vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy ;
  vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww ;

  vec3 p0 = vec3(a0.xy,h.x);
  vec3 p1 = vec3(a0.zw,h.y);
  vec3 p2 = vec3(a1.xy,h.z);
  vec3 p3 = vec3(a1.zw,h.w);

  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;

  vec4 m = max(0.5 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 105.0 * dot( m*m, vec4( dot(p0,x0), dot(p1,x1),
                                dot(p2,x2), dot(p3,x3) ) );
}
`;

const vertexShader = `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uBass;
  uniform float uMid;
  uniform float uTreble;
  uniform float uComplexity;
  uniform float uScale;
  
  attribute float aSize;
  attribute vec3 aRandom;
  
  varying float vAlpha;
  varying float vDistance;

  ${snoise3}

  void main() {
    // Scale the initial position by user config
    vec3 pos = position * uScale;
    
    float time = uTime * uSpeed * 0.5;
    
    vec3 noisePos = pos * 0.1 * uComplexity + vec3(time * 0.2, time * 0.1, 0.0);
    float n1 = snoise(noisePos);
    
    vec3 turbPos = pos * 0.3 * uComplexity + aRandom + vec3(0.0, -time * 0.5, 0.0);
    float n2 = snoise(turbPos);
    
    vec3 flow = vec3(
      snoise(vec3(pos.x, pos.y, time) * 0.5),
      snoise(vec3(pos.y, pos.z, time) * 0.5),
      snoise(vec3(pos.z, pos.x, time) * 0.5)
    );

    float expansion = 1.0 + uBass * 5.0; 
    
    vec3 newPos = pos + (flow * expansion) + (normalize(pos) * n2 * expansion * 2.0);
    
    float angle = time * 0.2;
    float s = sin(angle);
    float c = cos(angle);
    mat3 rot = mat3(c, 0, s, 0, 1, 0, -s, 0, c);
    newPos = rot * newPos;

    vec4 mvPosition = modelViewMatrix * vec4(newPos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    
    float beatPulse = 1.0 + uTreble * 2.0;
    gl_PointSize = (aSize * 8.0 * beatPulse + 4.0) * (1.0 / -mvPosition.z);
    
    vDistance = length(newPos) / (20.0 * uScale); // Adjust fade distance with scale
    vAlpha = 0.6 + n1 * 0.4; 
  }
`;

const fragmentShader = `
  uniform vec3 uColor;
  uniform vec3 uColor2;
  uniform float uBass;
  
  varying float vAlpha;
  varying float vDistance;

  void main() {
    vec2 cxy = 2.0 * gl_PointCoord - 1.0;
    float r = dot(cxy, cxy);
    if (r > 1.0) discard;
    
    float delta = fwidth(r);
    float alpha = 1.0 - smoothstep(1.0 - delta, 1.0 + delta, r);
    
    float glow = exp(-r * 2.0);
    
    vec3 finalColor = mix(uColor, uColor2, vDistance + uBass * 0.5);

    gl_FragColor = vec4(finalColor, alpha * vAlpha * glow * 0.8);
  }
`;

export const SceneLing: React.FC<SceneLingProps> = ({ config, analyser }) => {
  const meshRef = useRef<THREE.Points>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  
  const count = 75000; 

  const particles = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const randoms = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    const radius = 12;

    for (let i = 0; i < count; i++) {
      const r = radius * Math.cbrt(Math.random());
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      randoms[i * 3] = Math.random();
      randoms[i * 3 + 1] = Math.random();
      randoms[i * 3 + 2] = Math.random();

      sizes[i] = Math.random();
    }
    return { positions, randoms, sizes };
  }, []);

  useFrame((state) => {
    if (materialRef.current) {
       let bass = 0;
       let mid = 0;
       let treble = 0;

       if (analyser) {
         const bufferLength = analyser.frequencyBinCount;
         const data = new Uint8Array(bufferLength);
         analyser.getByteFrequencyData(data);
         
         const bRange = Math.floor(bufferLength * 0.1);
         const mRange = Math.floor(bufferLength * 0.5);
         
         let bSum = 0, mSum = 0, tSum = 0;
         
         for(let i=0; i<bufferLength; i++) {
           if(i < bRange) bSum += data[i];
           else if (i < mRange) mSum += data[i];
           else tSum += data[i];
         }
         
         bass = (bSum / bRange) / 255;
         mid = (mSum / (mRange - bRange)) / 255;
         treble = (tSum / (bufferLength - mRange)) / 255;
         
         // Dynamic boost for visuals
         bass = Math.pow(bass, 1.5) * 1.5;
         mid = Math.pow(mid, 1.2);
         treble = Math.pow(treble, 1.5) * 1.5;
       }

       materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
       materialRef.current.uniforms.uSpeed.value = config.particleSpeed;
       materialRef.current.uniforms.uBass.value = THREE.MathUtils.lerp(materialRef.current.uniforms.uBass.value, bass, 0.1);
       materialRef.current.uniforms.uMid.value = THREE.MathUtils.lerp(materialRef.current.uniforms.uMid.value, mid, 0.1);
       materialRef.current.uniforms.uTreble.value = THREE.MathUtils.lerp(materialRef.current.uniforms.uTreble.value, treble, 0.1);
       materialRef.current.uniforms.uComplexity.value = config.complexity || 1.0;
       materialRef.current.uniforms.uScale.value = config.scale || 1.0;
       
       materialRef.current.uniforms.uColor.value.set(config.primaryColor);
       materialRef.current.uniforms.uColor2.value.set(config.secondaryColor);
    }
  });

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uSpeed: { value: 1.0 },
    uBass: { value: 0 },
    uMid: { value: 0 },
    uTreble: { value: 0 },
    uComplexity: { value: 1.0 },
    uScale: { value: 1.0 },
    uColor: { value: new THREE.Color(config.primaryColor) },
    uColor2: { value: new THREE.Color(config.secondaryColor) }
  }), []); 

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={particles.positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aRandom"
          count={count}
          array={particles.randoms}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aSize"
          count={count}
          array={particles.sizes}
          itemSize={1}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};