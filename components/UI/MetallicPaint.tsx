
import React, { useRef, useState, useEffect } from 'react';

type ShaderParams = {
  patternScale: number;
  refraction: number;
  edge: number;
  patternBlur: number;
  liquid: number;
  speed: number;
};

export const defaultParams: ShaderParams = {
  patternScale: 2,
  refraction: 0.015,
  edge: 0.5,
  patternBlur: 0.005,
  liquid: 0.5,
  speed: 0.3
};

// Helper to compute Signed Distance Field (SDF) from image data
function processSDF(imageData: ImageData): ImageData {
    const width = imageData.width;
    const height = imageData.height;
    const data = imageData.data;
    const shapeMask = new Array(width * height).fill(false);
    
    // 1. Create Boolean Mask from Alpha/Color
    for (let i = 0; i < width * height; i++) {
        // Assume text is drawn with some alpha
        shapeMask[i] = data[i * 4 + 3] > 50; 
    }

    // 2. Compute Distance Field (Heatmap)
    // Simplified iterative diffusion for performance
    const u = new Float32Array(width * height).fill(0);
    const newU = new Float32Array(width * height).fill(0);
    const ITERATIONS = 40; // Reduced for speed, still enough for border

    // Seed boundaries
    const boundaryMask = new Array(width * height).fill(false);
    
    const inside = (x: number, y: number) => {
        if (x < 0 || x >= width || y < 0 || y >= height) return false;
        return shapeMask[y * width + x];
    };

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const idx = y * width + x;
            if (!shapeMask[idx]) continue;
            
            // Check neighbors
            let isBoundary = false;
            if (!inside(x+1, y) || !inside(x-1, y) || !inside(x, y+1) || !inside(x, y-1)) {
                isBoundary = true;
            }
            if (isBoundary) boundaryMask[idx] = true;
        }
    }

    const getU = (x: number, y: number, arr: Float32Array) => {
        if (x < 0 || x >= width || y < 0 || y >= height) return 0;
        if (!shapeMask[y * width + x]) return 0;
        return arr[y * width + x];
    };

    // Diffusion pass
    for (let iter = 0; iter < ITERATIONS; iter++) {
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const idx = y * width + x;
                if (!shapeMask[idx] || boundaryMask[idx]) {
                    newU[idx] = boundaryMask[idx] ? 1.0 : 0.0; // Boundary is fixed at high value? No, let's reverse.
                    // Actually, let's make Boundary = 0, Center = 1.
                    // But for diffusion: Boundary = 0 (Fixed), Internal = Average.
                    // Wait, typical SDF: Edge = 0, Inside = +Dist.
                    // Let's stick to the previous 'heat' logic: 
                    // Heat source at center? No, heat source at all interior points?
                    // Let's do: Boundary = 0. Center points = 1? 
                    // Previous logic: Boundary = 0. Interior = (Neighbors + C)/4. 
                    continue; 
                }
                const sumN = getU(x + 1, y, u) + getU(x - 1, y, u) + getU(x, y + 1, u) + getU(x, y - 1, u);
                newU[idx] = (0.05 + sumN) / 4;
            }
        }
        u.set(newU);
    }
    
    // Normalize
    let maxVal = 0;
    for (let i = 0; i < width * height; i++) if (u[i] > maxVal) maxVal = u[i];

    const outImg = new ImageData(width, height);
    for (let i = 0; i < width * height; i++) {
        const px = i * 4;
        if (!shapeMask[i]) {
            outImg.data[px] = 0;
            outImg.data[px+1] = 0;
            outImg.data[px+2] = 0;
            outImg.data[px+3] = 0;
        } else {
            const val = (u[i] / (maxVal || 1));
            // Invert so Edge = 1.0 (White), Center = 0.0 (Black) for the shader's "dist" logic
            // Previous shader used img.r as distance where 1.0 = Edge.
            // Our diffusion u[] is high at center, low at edge.
            // So 1.0 - val is Edge(1) -> Center(0).
            const dist = 1.0 - val; 
            const byte = Math.floor(dist * 255);
            
            outImg.data[px] = byte;   // R: Distance
            outImg.data[px+1] = 0;
            outImg.data[px+2] = 0;
            outImg.data[px+3] = 255;  // Alpha
        }
    }
    return outImg;
}

export function createTextImageData(text1: string, text2: string): ImageData {
  const width = 1600;
  const height = 800;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, width, height);
  
  // Use the font loaded in index.html
  ctx.font = '900 240px "Montserrat", sans-serif'; 
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0,0,0,1)'; 
  
  // Tight spacing adjustment
  ctx.fillText(text1, width / 2, height * 0.32);
  ctx.fillText(text2, width / 2, height * 0.72);

  return processSDF(ctx.getImageData(0, 0, width, height));
}

const vertexShaderSource = `#version 300 es
precision mediump float;

in vec2 a_position;
out vec2 vUv;

void main() {
    vUv = .5 * (a_position + 1.);
    gl_Position = vec4(a_position, 0.0, 1.0);
}`;

const liquidFragSource = `#version 300 es
precision mediump float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D u_image_texture;
uniform float u_time;
uniform float u_ratio;
uniform float u_img_ratio;
uniform float u_patternScale;
uniform float u_refraction;
uniform float u_edge;
uniform float u_patternBlur;
uniform float u_liquid;

vec3 mod289(vec3 x) { return x - floor(x * (1. / 289.)) * 289.; }
vec2 mod289(vec2 x) { return x - floor(x * (1. / 289.)) * 289.; }
vec3 permute(vec3 x) { return mod289(((x*34.)+1.)*x); }
float snoise(vec2 v) {
    const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
    vec2 i = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1;
    i1 = (x0.x > x0.y) ? vec2(1., 0.) : vec2(0., 1.);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod289(i);
    vec3 p = permute(permute(i.y + vec3(0., i1.y, 1.)) + i.x + vec3(0., i1.x, 1.));
    vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.);
    m = m*m;
    m = m*m;
    vec3 x = 2. * fract(p * C.www) - 1.;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
    vec3 g;
    g.x = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130. * dot(m, g);
}

vec2 get_img_uv() {
    vec2 img_uv = vUv;
    img_uv -= .5;
    if (u_ratio > u_img_ratio) {
        img_uv.x = img_uv.x * u_ratio / u_img_ratio;
    } else {
        img_uv.y = img_uv.y * u_img_ratio / u_ratio;
    }
    img_uv += .5;
    img_uv.y = 1. - img_uv.y;
    return img_uv;
}

void main() {
    vec2 uv = vUv;
    uv.y = 1. - uv.y;
    uv.x *= u_ratio;
    
    vec2 img_uv = get_img_uv();
    vec4 img = texture(u_image_texture, img_uv);
    
    if (img.a < 0.5) discard;

    // img.r is distance field. 1.0 = Edge, 0.0 = Center
    float dist = img.r;
    float t = u_time * 0.4;
    
    // Liquid Metal Effect
    float n = snoise(vec2(uv.x * u_patternScale, uv.y * u_patternScale) + t);
    
    // Chromatic distortion
    float chrome = sin((uv.x + uv.y + n * 0.2) * 10.0 + t);
    
    vec3 white = vec3(1.0);
    vec3 silver = vec3(0.9, 0.92, 0.95);
    vec3 darkSilver = vec3(0.6, 0.65, 0.7);
    
    // Mix based on chrome reflection
    float sheen = smoothstep(-0.5, 0.5, chrome);
    vec3 bodyColor = mix(white, silver, sheen * u_liquid);
    
    // Add sharp specular highlights
    float highlight = smoothstep(0.95, 1.0, sin((uv.x - uv.y) * 20.0 + t * 2.0));
    bodyColor += highlight * 0.2;

    // Border Logic
    float threshold = 1.0 - (u_edge * 0.6); 
    float borderMask = smoothstep(threshold - 0.02, threshold + 0.02, dist);
    
    vec3 finalColor = mix(bodyColor, vec3(0.0), borderMask);
    
    fragColor = vec4(finalColor, 1.0);
}`;

const MetallicPaint: React.FC<{ imageData: ImageData; params: ShaderParams }> = ({ imageData, params }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!imageData || !canvasRef.current || !containerRef.current) return;
    const canvas = canvasRef.current;
    const gl = canvas.getContext('webgl2');
    if (!gl) return;

    // --- Shader Compilation ---
    const createShader = (gl: WebGL2RenderingContext, type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error('Shader compile error:', gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const createProgram = (gl: WebGL2RenderingContext, vsSource: string, fsSource: string) => {
      const vs = createShader(gl, gl.VERTEX_SHADER, vsSource);
      const fs = createShader(gl, gl.FRAGMENT_SHADER, fsSource);
      if (!vs || !fs) return null;
      const prog = gl.createProgram();
      if (!prog) return null;
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        console.error('Program link error:', gl.getProgramInfoLog(prog));
        return null;
      }
      return prog;
    };

    const program = createProgram(gl, vertexShaderSource, liquidFragSource);
    if (!program) return;

    const positionLoc = gl.getAttribLocation(program, 'a_position');
    const uTimeLoc = gl.getUniformLocation(program, 'u_time');
    const uRatioLoc = gl.getUniformLocation(program, 'u_ratio');
    const uImgRatioLoc = gl.getUniformLocation(program, 'u_img_ratio');
    const uPatternScaleLoc = gl.getUniformLocation(program, 'u_patternScale');
    const uRefractionLoc = gl.getUniformLocation(program, 'u_refraction');
    const uEdgeLoc = gl.getUniformLocation(program, 'u_edge');
    const uPatternBlurLoc = gl.getUniformLocation(program, 'u_patternBlur');
    const uLiquidLoc = gl.getUniformLocation(program, 'u_liquid');
    const uImageTextureLoc = gl.getUniformLocation(program, 'u_image_texture');

    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.enableVertexAttribArray(positionLoc);
    gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);

    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imageData);

    let animationId: number;
    let startTime = performance.now();

    const render = () => {
      const width = containerRef.current?.clientWidth || 0;
      const height = containerRef.current?.clientHeight || 0;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }

      const now = performance.now();
      const time = (now - startTime) * params.speed;

      gl.useProgram(program);
      gl.bindVertexArray(vao);

      gl.uniform1f(uTimeLoc, time);
      gl.uniform1f(uRatioLoc, width / height);
      gl.uniform1f(uImgRatioLoc, imageData.width / imageData.height);
      gl.uniform1f(uPatternScaleLoc, params.patternScale);
      gl.uniform1f(uRefractionLoc, params.refraction);
      gl.uniform1f(uEdgeLoc, params.edge);
      gl.uniform1f(uPatternBlurLoc, params.patternBlur);
      gl.uniform1f(uLiquidLoc, params.liquid);
      gl.uniform1i(uImageTextureLoc, 0);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
      gl.deleteProgram(program);
      gl.deleteTexture(texture);
    };
  }, [imageData, params]);

  return (
    <div ref={containerRef} style={{ width: '100%', height: '100%' }}>
      <canvas ref={canvasRef} />
    </div>
  );
};

export default MetallicPaint;
