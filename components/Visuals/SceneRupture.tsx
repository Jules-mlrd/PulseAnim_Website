import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { VisualConfig } from '../../types';

interface SceneRuptureProps {
  config: VisualConfig;
  analyser: AnalyserNode | null;
}

// 1x1 transparent pixel base64 to avoid texture loading errors if imageUrl is missing
const DEFAULT_TEXTURE = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

// --- Shader Chunks ---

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
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform float uTime;
  uniform float uBass;
  uniform float uTreble;
  uniform float uComplexity;
  uniform float uScale;
  uniform vec2 uResolution;
  uniform vec3 uColor1;
  uniform vec3 uColor2;
  uniform vec3 uColorBg;
  uniform sampler2D uTexture;
  uniform float uHasTexture;
  
  varying vec2 vUv;

  ${snoise3}

  float fbm(vec3 x, int octaves) {
      float v = 0.0;
      float a = 0.5;
      vec3 shift = vec3(100.0);
      for (int i = 0; i < 10; ++i) {
          if(i >= octaves) break;
          v += a * snoise(x);
          x = x * 2.0 + shift;
          a *= 0.5;
      }
      return v;
  }

  vec2 mirror(vec2 uv) {
    return abs(uv * 2.0 - 1.0);
  }

  vec2 displace(vec2 uv, vec2 map, float amount) {
    return uv + map * amount;
  }

  vec2 conical(vec2 uv, vec2 center, float mult, float offset) {
    vec2 p = uv - center;
    float r = length(p);
    float a = atan(p.y, p.x);
    float angle = (a / 6.283185) + 0.5;
    return vec2(angle * mult + offset, r);
  }

  vec3 palette(float t, vec3 c1, vec3 c2, vec3 bg) {
    float p1 = smoothstep(0.0, 0.4, t);
    float p2 = smoothstep(0.4, 0.8, t);
    float p3 = smoothstep(0.9, 1.0, t);
    
    vec3 col = mix(bg, c1, p1);
    col = mix(col, c2, p2);
    col += vec3(p3 * 0.8);
    return col;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / uResolution.y;
    
    vec2 centered = uv - 0.5;
    centered.x *= aspect;
    // Apply Scale/Zoom inverse (higher scale = zoom in)
    centered /= uScale; 
    vec2 correctedUv = centered + 0.5;

    vec2 muv = mirror(correctedUv);
    
    // Complexity affects the recursion of mirroring
    if(uComplexity > 1.2) {
        muv = mirror(muv * 0.5 + 0.25); 
    }
    if(uComplexity > 1.5) {
        muv = mirror(muv * 0.5 + 0.25);
    }

    float bass = uBass;
    float treble = uTreble;
    
    float timeScale = uTime * 0.15;
    vec3 noiseCoord = vec3(correctedUv * 3.0 * uComplexity, timeScale + bass * 0.5);
    
    // Octaves based on complexity
    int octaves = 2 + int(uComplexity * 4.0);
    float n = fbm(noiseCoord, octaves); 
    
    float sharpness = 0.8 + treble * 3.0;
    float sharpNoise = pow(abs(n), sharpness);

    float displaceAmt = 0.1 + bass * 0.4;
    vec2 flow = vec2(cos(n * 10.0), sin(n * 10.0));
    vec2 duv = displace(muv, flow, displaceAmt * sharpNoise);

    float rot = uTime * 0.05 - bass * 0.2;
    vec2 puv = conical(duv, vec2(0.5), 5.0, rot);

    float t = puv.x; 
    t += sin(puv.y * 10.0 - uTime * 2.0) * 0.2;
    t += n * 0.2;
    t = fract(t * 2.0);

    vec3 finalColor = palette(t, uColor1, uColor2, uColorBg);
    finalColor *= (1.0 + bass * 0.3);

    // Texture Overlay Logic
    if (uHasTexture > 0.5) {
        // Map texture to the kaleidoscopic UVs (puv) for trippy effect, or just duv for distorted mirror
        // Let's use duv for a more recognizable but distorted image
        vec4 texColor = texture2D(uTexture, duv);
        finalColor = mix(finalColor, texColor.rgb, 0.7); // 70% texture, 30% fractal color
        finalColor *= (1.0 + bass * 0.2);
    }

    float v = 1.0 - length(centered) * 0.8;
    finalColor *= smoothstep(0.0, 1.0, v);

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

export const SceneRupture: React.FC<SceneRuptureProps> = ({ config, analyser }) => {
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  // Always call useTexture, even with default
  const texture = useTexture(config.imageUrl || DEFAULT_TEXTURE);
  
  useMemo(() => {
    if (texture) {
      texture.wrapS = THREE.MirroredRepeatWrapping;
      texture.wrapT = THREE.MirroredRepeatWrapping;
    }
  }, [texture]);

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
           else if (i >= mRange) tSum += data[i];
         }
         bass = (bSum / bRange) / 255;
         treble = (tSum / (bufferLength - mRange)) / 255;
         
         // Dynamic Boost
         bass = Math.pow(bass, 1.4) * 1.4;
         treble = Math.pow(treble, 1.4) * 1.4;
       }

       materialRef.current.uniforms.uTime.value = state.clock.elapsedTime * config.particleSpeed;
       materialRef.current.uniforms.uBass.value = THREE.MathUtils.lerp(materialRef.current.uniforms.uBass.value, bass * config.distortion, 0.2);
       materialRef.current.uniforms.uTreble.value = THREE.MathUtils.lerp(materialRef.current.uniforms.uTreble.value, treble * config.distortion, 0.2);
       materialRef.current.uniforms.uComplexity.value = config.complexity || 1.0;
       materialRef.current.uniforms.uScale.value = config.scale || 1.0;
       
       materialRef.current.uniforms.uColor1.value.set(config.primaryColor);
       materialRef.current.uniforms.uColor2.value.set(config.secondaryColor);
       materialRef.current.uniforms.uColorBg.value.set(config.backgroundColor);
       
       materialRef.current.uniforms.uResolution.value.set(window.innerWidth, window.innerHeight);
       
       // Texture uniforms
       if (texture) {
         materialRef.current.uniforms.uTexture.value = texture;
         materialRef.current.uniforms.uHasTexture.value = config.imageUrl ? 1.0 : 0.0;
       }
    }
  });

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uBass: { value: 0 },
    uTreble: { value: 0 },
    uComplexity: { value: 1.0 },
    uScale: { value: 1.0 },
    uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
    uColor1: { value: new THREE.Color(config.primaryColor) },
    uColor2: { value: new THREE.Color(config.secondaryColor) },
    uColorBg: { value: new THREE.Color(config.backgroundColor) },
    uTexture: { value: null },
    uHasTexture: { value: 0.0 }
  }), []);

  return (
    <mesh>
      <planeGeometry args={[2, 2]} />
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