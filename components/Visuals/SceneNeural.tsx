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
    colorPhase: number; // To vary color based on freq at birth
}

export const SceneNeural: React.FC<SceneNeuralProps> = ({ config, analyser }) => {
  const pointsRef = useRef<THREE.Points>(null);
  const linesRef = useRef<THREE.LineSegments>(null);

  const particleCount = 400; 
  const maxLines = 2000;
  
  // Mutable state for simulation
  // "Walkers" are active heads of the path that jump to neighbors
  const state = useRef({
      walkers: [] as number[], 
      connections: [] as Connection[],
      lastTime: 0
  });

  // Initialize particles
  const particles = useMemo(() => {
    const p = [];
    for (let i = 0; i < particleCount; i++) {
      // Spherical distribution
      const r = 14 * Math.cbrt(Math.random()); 
      const theta = Math.random() * 2 * Math.PI;
      const phi = Math.acos(2 * Math.random() - 1);

      const x = r * Math.sin(phi) * Math.cos(theta);
      const y = r * Math.sin(phi) * Math.sin(theta);
      const z = r * Math.cos(phi);

      p.push({
        position: new THREE.Vector3(x, y, z),
        basePos: new THREE.Vector3(x, y, z),
        phase: Math.random() * Math.PI * 2
      });
    }
    
    // Start with one active walker
    state.current.walkers = [Math.floor(Math.random() * particleCount)];
    
    return p;
  }, []);

  // Buffers
  const pointsGeometry = useMemo(() => new THREE.BufferGeometry(), []);
  const linesGeometry = useMemo(() => new THREE.BufferGeometry(), []);
  
  const pointsPositions = useMemo(() => new Float32Array(particleCount * 3), []);
  const linesPositions = useMemo(() => new Float32Array(maxLines * 6), []); // 2 vertices * 3 coords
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
    
    // Boosts for responsiveness
    bass = Math.pow(bass, 1.5) * 1.8;
    treble = Math.pow(treble, 1.5) * 1.5;

    const time = renderState.clock.elapsedTime;
    const speed = config.particleSpeed || 1.0;
    
    c1.set(config.primaryColor);
    c2.set(config.secondaryColor);

    // 1. Update Particles Positions (Floating only)
    for (let i = 0; i < particleCount; i++) {
        const p = particles[i];
        p.position.x = p.basePos.x + Math.sin(time * speed * 0.5 + p.phase) * 0.5;
        p.position.y = p.basePos.y + Math.cos(time * speed * 0.3 + p.phase) * 0.5;
        p.position.z = p.basePos.z + Math.sin(time * speed * 0.7 + p.phase) * 0.5;
        
        pointsPositions[i * 3] = p.position.x;
        pointsPositions[i * 3 + 1] = p.position.y;
        pointsPositions[i * 3 + 2] = p.position.z;
    }
    pointsGeometry.setAttribute('position', new THREE.BufferAttribute(pointsPositions, 3));
    pointsGeometry.attributes.position.needsUpdate = true;

    // 2. Update Network Logic (The "Cheminement")
    
    // Bass determines the probability of walkers stepping forward
    const moveChance = Math.max(0.05, bass * 0.8 * (config.distortion || 1.0));
    
    // If music is loud (kick), maybe spawn a new walker or branch out
    if (bass > 0.7 && Math.random() < 0.1 && state.current.walkers.length < 10) {
         state.current.walkers.push(Math.floor(Math.random() * particleCount));
    }
    
    // Keep at least one walker alive if music is playing
    if (state.current.walkers.length === 0 && bass > 0.1) {
        state.current.walkers.push(Math.floor(Math.random() * particleCount));
    }
    
    if (Math.random() < moveChance) {
        // Iterate backwards to allow removal
        for (let w = state.current.walkers.length - 1; w >= 0; w--) {
            const currentIdx = state.current.walkers[w];
            const currentPos = particles[currentIdx].position;

            // Find a neighbor to jump to
            let bestIdx = -1;
            let minDistSq = Infinity;
            
            // Sample random particles to find a close neighbor (optimization)
            // "Petit à petit" -> we look for local neighbors
            for(let k=0; k<30; k++) {
                const testIdx = Math.floor(Math.random() * particleCount);
                if (testIdx === currentIdx) continue;
                
                const distSq = currentPos.distanceToSquared(particles[testIdx].position);
                
                // Connect if close enough
                if (distSq < 60 && distSq < minDistSq) {
                     minDistSq = distSq;
                     bestIdx = testIdx;
                }
            }
            
            if (bestIdx !== -1) {
                // Create the "Link"
                state.current.connections.push({
                    from: currentIdx,
                    to: bestIdx,
                    life: 1.0,
                    maxLife: 2.0 + bass, // Louder = persistent connections
                    colorPhase: Math.random() // Random phase for variation
                });
                
                // Move the walker to the new node
                state.current.walkers[w] = bestIdx;
                
                // Chance to branch (split path)
                if (bass > 0.8 && Math.random() < 0.3) {
                    state.current.walkers.push(currentIdx); // Keep old one too
                }
            } else {
                // Dead end, kill walker
                state.current.walkers.splice(w, 1);
            }
        }
    }
    
    // Decay connections
    for (let i = state.current.connections.length - 1; i >= 0; i--) {
        state.current.connections[i].life -= delta * 0.8; // Fade out speed
        if (state.current.connections[i].life <= 0) {
            state.current.connections.splice(i, 1);
        }
    }
    
    // Safety cap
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
        
        // Dynamic Color Logic
        // Base intensity on life
        const intensity = Math.min(1.0, conn.life);
        
        // Color mix: Shift from Primary to Secondary based on current Treble intensity
        // We use a small amount of conn.colorPhase for variety, but mainly rely on live treble
        const mixFactor = Math.min((treble * 1.5) + (conn.colorPhase * 0.2), 1.0);
        
        tempColor.lerpColors(c1, c2, mixFactor);
        
        // Apply fade to black (since we use additive blending, black = invisible)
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

    // Slow rotation of the whole system
    if (pointsRef.current) pointsRef.current.rotation.y += 0.0005 * speed;
    if (linesRef.current) linesRef.current.rotation.y += 0.0005 * speed;
  });

  return (
    <group scale={[config.scale || 1, config.scale || 1, config.scale || 1]}>
      <points ref={pointsRef} geometry={pointsGeometry}>
        <pointsMaterial
            color={config.primaryColor}
            size={0.15 * (config.scale || 1)}
            transparent
            opacity={0.6}
            sizeAttenuation={true}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
        />
      </points>
      
      <lineSegments ref={linesRef} geometry={linesGeometry}>
        <lineBasicMaterial
            vertexColors={true}
            transparent
            opacity={1.0} // Opacity controlled via vertex color (black = 0)
            blending={THREE.AdditiveBlending}
            depthWrite={false}
        />
      </lineSegments>
    </group>
  );
};
