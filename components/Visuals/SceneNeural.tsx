import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { VisualConfig } from '../../types';

interface SceneNeuralProps {
  config: VisualConfig;
  analyser: AnalyserNode | null;
}

interface Connection {
    from: number;
    to: number;
    life: number;
    maxLife: number;
    colorPhase: number;
}

export const SceneNeural: React.FC<SceneNeuralProps> = ({ config, analyser }) => {
  const pointsRef = useRef<THREE.Points>(null);
  const linesRef = useRef<THREE.LineSegments>(null);

  // Reduced count for clarity and performance
  const particleCount = 300; 
  // Reduced max lines to prevent "fusion" visual clutter
  const maxLines = 800;
  
  const state = useRef({
      walkers: [] as number[], 
      connections: [] as Connection[],
      stepAccumulator: 0
  });

  // Initialize particles with a stable structure
  const particles = useMemo(() => {
    const p = [];
    for (let i = 0; i < particleCount; i++) {
      // Use cbrt for uniform distribution inside sphere, preventing center clumping
      const r = 15 * Math.cbrt(Math.random()); 
      const theta = Math.random() * 2 * Math.PI;
      const phi = Math.acos(2 * Math.random() - 1);

      const x = r * Math.sin(phi) * Math.cos(theta);
      const y = r * Math.sin(phi) * Math.sin(theta);
      const z = r * Math.cos(phi);

      p.push({
        position: new THREE.Vector3(x, y, z),
        basePos: new THREE.Vector3(x, y, z),
        // Individual random phase for floating
        phase: Math.random() * Math.PI * 2,
        // Individual speed variance
        floatSpeed: 0.2 + Math.random() * 0.5
      });
    }
    
    state.current.walkers = [Math.floor(Math.random() * particleCount)];
    
    return p;
  }, []);

  const pointsGeometry = useMemo(() => new THREE.BufferGeometry(), []);
  const linesGeometry = useMemo(() => new THREE.BufferGeometry(), []);
  
  const pointsPositions = useMemo(() => new Float32Array(particleCount * 3), []);
  const linesPositions = useMemo(() => new Float32Array(maxLines * 6), []);
  const linesColors = useMemo(() => new Float32Array(maxLines * 6), []);
  
  const c1 = useMemo(() => new THREE.Color(), []);
  const c2 = useMemo(() => new THREE.Color(), []);
  const tempColor = useMemo(() => new THREE.Color(), []);

  useFrame((renderState, delta) => {
    let bass = 0;
    let treble = 0;

    if (analyser) {
        const bufferLength = analyser.frequencyBinCount;
        const data = new Uint8Array(bufferLength);
        analyser.getByteFrequencyData(data);
        
        const bRange = Math.floor(bufferLength * 0.1);
        const tStart = Math.floor(bufferLength * 0.5);
        
        let bSum = 0; for(let i=0; i<bRange; i++) bSum += data[i];
        bass = (bSum / bRange) / 255;

        let tSum = 0; for(let i=tStart; i<bufferLength; i++) tSum += data[i];
        treble = (tSum / (bufferLength - tStart)) / 255;
    }
    
    // Clamp audio values to avoid infinity/NaN issues
    bass = Math.min(Math.max(bass, 0), 1);
    treble = Math.min(Math.max(treble, 0), 1);

    // Non-linear response
    const bassBoost = Math.pow(bass, 2.0) * 1.5; 
    const trebleBoost = Math.pow(treble, 2.0) * 1.5;

    const time = renderState.clock.elapsedTime;
    const speed = config.particleSpeed || 1.0;
    
    c1.set(config.primaryColor);
    c2.set(config.secondaryColor);

    // 1. Update Particles (Nodes) - Strict Individual Trajectories
    // Ensure they oscillate around basePos and never drift away
    for (let i = 0; i < particleCount; i++) {
        const p = particles[i];
        // Calculate offset based on time and individual phase
        // Use a bounded sine wave so they stay in their "zone"
        const floatAmp = 0.3 + (bassBoost * 0.2); // Expand slightly on bass, but keep tight
        
        p.position.x = p.basePos.x + Math.sin(time * p.floatSpeed + p.phase) * floatAmp;
        p.position.y = p.basePos.y + Math.cos(time * p.floatSpeed * 0.8 + p.phase) * floatAmp;
        p.position.z = p.basePos.z + Math.sin(time * p.floatSpeed * 0.5 + p.phase) * floatAmp;
        
        pointsPositions[i * 3] = p.position.x;
        pointsPositions[i * 3 + 1] = p.position.y;
        pointsPositions[i * 3 + 2] = p.position.z;
    }
    pointsGeometry.setAttribute('position', new THREE.BufferAttribute(pointsPositions, 3));
    pointsGeometry.attributes.position.needsUpdate = true;

    // 2. Update Walker Logic (Pathways)
    
    // Speed Control: prevent explosions. 
    // Range: 3 steps/sec (calm) to 12 steps/sec (intense). 
    // Previous 50 was too high causing the mesh to fill up instantly.
    const stepsPerSec = 3.0 + (bassBoost * 9.0); 
    
    state.current.stepAccumulator += delta * stepsPerSec * speed;

    // Limit accumulator to prevent "catch up" explosions if lag occurs
    if (state.current.stepAccumulator > 2.0) state.current.stepAccumulator = 2.0;

    while (state.current.stepAccumulator >= 1.0) {
        state.current.stepAccumulator -= 1.0;

        // Strict limit on walkers to prevent chaos
        const maxWalkers = 6;

        // Spawn new walker if bass is high and we have room
        if (bassBoost > 0.7 && state.current.walkers.length < maxWalkers && Math.random() < 0.2) {
             state.current.walkers.push(Math.floor(Math.random() * particleCount));
        }
        
        // Keep at least one walker
        if (state.current.walkers.length === 0) {
            state.current.walkers.push(Math.floor(Math.random() * particleCount));
        }

        // Process walkers
        // Iterate backwards so we can splice safely
        for (let w = state.current.walkers.length - 1; w >= 0; w--) {
            const currentIdx = state.current.walkers[w];
            const currentPos = particles[currentIdx].position;

            let bestIdx = -1;
            let minDistSq = Infinity;
            
            // Search for nearest neighbor that isn't too far
            // Limit search count for performance
            for(let k=0; k<20; k++) {
                const testIdx = Math.floor(Math.random() * particleCount);
                if (testIdx === currentIdx) continue;
                
                const distSq = currentPos.distanceToSquared(particles[testIdx].position);
                
                // Must be within range (local connection)
                // But not TOO close (overlap)
                if (distSq < 50 && distSq < minDistSq) {
                     minDistSq = distSq;
                     bestIdx = testIdx;
                }
            }
            
            if (bestIdx !== -1) {
                // Create Connection
                state.current.connections.push({
                    from: currentIdx,
                    to: bestIdx,
                    life: 1.0,
                    // Life variance based on bass. Louder = shorter flashes or longer trails?
                    // Let's go with shorter bursts for high energy to prevent clutter
                    maxLife: 1.5, 
                    colorPhase: Math.random()
                });
                
                // Move walker
                state.current.walkers[w] = bestIdx;
                
                // Branching (Rare)
                if (bassBoost > 0.85 && state.current.walkers.length < maxWalkers && Math.random() < 0.1) {
                    state.current.walkers.push(currentIdx); 
                }
            } else {
                // Dead end, kill walker
                state.current.walkers.splice(w, 1);
            }
        }
    }
    
    // Decay connections
    // Cleanup logic: If too many lines, accelerate decay
    const decaySpeed = state.current.connections.length > (maxLines * 0.8) ? 2.0 : 0.5;
    
    for (let i = state.current.connections.length - 1; i >= 0; i--) {
        state.current.connections[i].life -= delta * decaySpeed; 
        if (state.current.connections[i].life <= 0) {
            state.current.connections.splice(i, 1);
        }
    }
    
    // Hard cap (FIFO) to absolutely prevent memory/visual overload
    if (state.current.connections.length > maxLines) {
        state.current.connections.splice(0, state.current.connections.length - maxLines);
    }

    // 3. Render Lines
    let lineIdx = 0;
    let colorIdx = 0;
    
    state.current.connections.forEach(conn => {
        const p1 = particles[conn.from].position;
        const p2 = particles[conn.to].position;
        
        linesPositions[lineIdx++] = p1.x;
        linesPositions[lineIdx++] = p1.y;
        linesPositions[lineIdx++] = p1.z;
        
        linesPositions[lineIdx++] = p2.x;
        linesPositions[lineIdx++] = p2.y;
        linesPositions[lineIdx++] = p2.z;
        
        // Smooth alpha fade
        const alpha = Math.max(0, conn.life);
        // Cubic ease out for smoother fade
        const intensity = alpha * alpha * (3 - 2 * alpha);
        
        const mixFactor = Math.min((trebleBoost * 1.2) + (conn.colorPhase * 0.3), 1.0);
        
        tempColor.lerpColors(c1, c2, mixFactor);
        tempColor.multiplyScalar(intensity);
        
        linesColors[colorIdx++] = tempColor.r;
        linesColors[colorIdx++] = tempColor.g;
        linesColors[colorIdx++] = tempColor.b;
        
        linesColors[colorIdx++] = tempColor.r;
        linesColors[colorIdx++] = tempColor.g;
        linesColors[colorIdx++] = tempColor.b;
    });

    linesGeometry.setAttribute('position', new THREE.BufferAttribute(linesPositions, 3));
    linesGeometry.setAttribute('color', new THREE.BufferAttribute(linesColors, 3));
    linesGeometry.setDrawRange(0, lineIdx / 3);
    
    linesGeometry.attributes.position.needsUpdate = true;
    linesGeometry.attributes.color.needsUpdate = true;

    if (pointsRef.current) pointsRef.current.rotation.y += 0.001 * speed;
    if (linesRef.current) linesRef.current.rotation.y += 0.001 * speed;
  });

  return (
    <group scale={[config.scale || 1, config.scale || 1, config.scale || 1]}>
      <points ref={pointsRef} geometry={pointsGeometry}>
        <pointsMaterial
            color={config.primaryColor}
            size={0.15 * (config.scale || 1)}
            transparent
            opacity={0.8}
            sizeAttenuation={true}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
        />
      </points>
      
      <lineSegments ref={linesRef} geometry={linesGeometry}>
        <lineBasicMaterial
            vertexColors={true}
            transparent
            opacity={1.0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
        />
      </lineSegments>
    </group>
  );
};