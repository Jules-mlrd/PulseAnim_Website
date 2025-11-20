import React, { useRef, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { VisualConfig } from '../../types';

interface SceneTravelProps {
  config: VisualConfig;
  analyser: AnalyserNode | null;
}

// --- Shader Helpers based on provided code ---

const snoise3D = `
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x*34.0)+10.0)*x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) { 
  const vec2  C = vec2(1.0/6.0, 1.0/3.0) ;
  const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);

  vec3 i  = floor(v + dot(v, C.yyy) );
  vec3 x0 =   v - i + dot(i, C.xxx) ;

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

const snoise3DImage = `
vec4 snoise3DImage(vec2 uv, float scal, float gain, float ofst, vec3 move) {
  uv *= scal;
  float R = snoise(vec3(uv, 100.)+move);
  float G = snoise(vec3(uv, 300.)+move);
  float B = snoise(vec3(uv, 500.)+move);
  vec3 color = ofst+gain*vec3(R, G, B);
  return vec4(color, 1.);
}
`;

const displaceHelpers = `
vec2 mirror(vec2 uv, float zoom) {
    vec2 muv = abs(uv * 2.0 - 1.0);
    return muv / zoom;
}

vec2 displace(vec2 uv, vec2 map, float mc, float zoom) {
    uv += (map - 0.5) * mc;
    return uv;
}
`;

const vertexShader = `
  varying vec2 vTexCoord;
  void main() {
    vTexCoord = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform vec2 iResolution;
  uniform float iTime;
  uniform vec2 iDelta; 
  uniform float uBass; 
  uniform float uScale;

  uniform sampler2D iImage0;
  uniform sampler2D iImage1;
  uniform sampler2D iImage2;

  varying vec2 vTexCoord;

  ${snoise3D}
  ${snoise3DImage}
  ${displaceHelpers}

  vec4 noiseImage(vec2 uv, float scal, float gain, float ofst, vec3 move) {
      vec4 dimg = 1.0*snoise3DImage((uv-vec2(421., 132.))*1., scal, gain, ofst, move);
      dimg +=    0.25*snoise3DImage((uv-vec2(834., 724.))*4., scal, gain, ofst, move);
      dimg +=  0.0625*snoise3DImage((uv-vec2(387., 99.))*16., scal, gain, ofst, move);
      return dimg/1.3125;
  }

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
      vec2 uv = vTexCoord;
      
      vec2 texRes = vec2(16.0, 9.0); 
      vec2 coveredUv = uvCover(uv, iResolution, texRes);
      
      // Apply Scale inverse
      coveredUv = (coveredUv - 0.5) / uScale + 0.5;

      vec3 trans = vec3(iDelta.x, iDelta.y, iTime * 0.05);
      
      vec4 dimg = noiseImage(coveredUv, 1.0, 1.0, 0.5, trans);

      float displaceAmt = 0.5 + uBass * 0.5;
      vec2 duv = displace(coveredUv, dimg.rb, displaceAmt, 3.0);
      
      duv = mirror(duv, 1.0);

      vec4 img0 = texture2D(iImage0, duv);
      vec4 img1 = texture2D(iImage1, duv);
      vec4 img2 = texture2D(iImage2, duv);

      vec4 col;
      float time = iTime * 0.2; 
      float it = floor(time);
      float grad = 0.5 + 0.5 * sin((fract(time) - 0.5) * 3.14159);
      
      float cycle = mod(it, 3.0);
      
      if (cycle < 1.0) { 
        col = mix(img0, img1, grad); 
      } else if (cycle < 2.0) { 
        col = mix(img1, img2, grad); 
      } else { 
        col = mix(img2, img0, grad); 
      }

      col.rgb += uBass * 0.2;

      gl_FragColor = col;
  }
`;

const DEFAULTS = [
  'https://raw.githubusercontent.com/ZRNOF/.ink/main/Package/Rain_Window_01.jpg',
  'https://raw.githubusercontent.com/ZRNOF/.ink/main/Package/Tunnel_01.jpg',
  'https://raw.githubusercontent.com/ZRNOF/.ink/main/Package/The_Dome_of_Light_02.jpg'
];

export const SceneTravel: React.FC<SceneTravelProps> = ({ config, analyser }) => {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const { viewport } = useThree();

  // If image is uploaded, use it for all textures to create a seamless distorted view of that image
  const texturesToLoad = config.imageUrl 
    ? [config.imageUrl, config.imageUrl, config.imageUrl] 
    : DEFAULTS;

  const [img0, img1, img2] = useTexture(texturesToLoad);

  useMemo(() => {
    [img0, img1, img2].forEach(t => {
        t.wrapS = THREE.MirroredRepeatWrapping;
        t.wrapT = THREE.MirroredRepeatWrapping;
    });
  }, [img0, img1, img2]);

  useFrame((state) => {
    if (materialRef.current) {
       let bass = 0;
       if (analyser) {
         const bufferLength = analyser.frequencyBinCount;
         const data = new Uint8Array(bufferLength);
         analyser.getByteFrequencyData(data);
         const bRange = Math.floor(bufferLength * 0.1);
         let bSum = 0;
         for(let i=0; i<bRange; i++) bSum += data[i];
         bass = (bSum / bRange) / 255;
         
         // Dynamic Boost
         bass = Math.pow(bass, 1.6) * 1.5;
       }

       materialRef.current.uniforms.iTime.value = state.clock.elapsedTime * config.particleSpeed;
       
       const drift = state.clock.elapsedTime * 0.1;
       const kick = bass * config.distortion; 
       
       materialRef.current.uniforms.iDelta.value.set(drift + kick, drift - kick);
       materialRef.current.uniforms.uBass.value = THREE.MathUtils.lerp(materialRef.current.uniforms.uBass.value, bass, 0.1);
       materialRef.current.uniforms.uScale.value = config.scale || 1.0;
       
       materialRef.current.uniforms.iResolution.value.set(window.innerWidth, window.innerHeight);
    }
  });

  const uniforms = useMemo(() => ({
    iTime: { value: 0 },
    iResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
    iDelta: { value: new THREE.Vector2(0, 0) },
    uBass: { value: 0 },
    uScale: { value: 1.0 },
    iImage0: { value: img0 },
    iImage1: { value: img1 },
    iImage2: { value: img2 }
  }), [img0, img1, img2]); 

  const is2D = config.viewMode === '2D';
  const scale: [number, number, number] = is2D 
    ? [viewport.width, viewport.height, 1] 
    : [20, 11.25, 1]; 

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