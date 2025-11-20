
import React, { Suspense, useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, OrthographicCamera } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { SceneLing } from './Visuals/SceneLing';
import { SceneRupture } from './Visuals/SceneRupture';
import { SceneCellular } from './Visuals/SceneCellular';
import { SceneTravel } from './Visuals/SceneTravel';
import { SceneGeometry } from './Visuals/SceneGeometry';
import { SceneNeural } from './Visuals/SceneNeural';
import { VisualConfig, VisualMode } from '../types';

interface SceneProps {
  config: VisualConfig;
  analyser: AnalyserNode | null;
}

const SceneContent: React.FC<SceneProps> = ({ config, analyser }) => {
  const isRupture = config.mode === VisualMode.RUPTURE;
  const isCellular = config.mode === VisualMode.CELLULAR;
  const isTravel = config.mode === VisualMode.TRAVEL;
  const isGeometry = config.mode === VisualMode.GEOMETRY;
  const isNeural = config.mode === VisualMode.NEURAL;

  // Geometry handles its own background (Basquiat style)
  const showBackground = !isRupture && !isCellular && !isTravel && !isGeometry;

  return (
    <>
      {/* Backgrounds */}
      {showBackground && <color attach="background" args={[config.backgroundColor]} />}
      {(isTravel) && <color attach="background" args={['#000000']} />}
      
      {/* Basic Lighting */}
      {showBackground && <ambientLight intensity={0.5} />}

      <Suspense fallback={null}>
        {config.mode === VisualMode.LING && <SceneLing config={config} analyser={analyser} />}
        {config.mode === VisualMode.RUPTURE && <SceneRupture config={config} analyser={analyser} />}
        {config.mode === VisualMode.CELLULAR && <SceneCellular config={config} analyser={analyser} />}
        {config.mode === VisualMode.TRAVEL && <SceneTravel config={config} analyser={analyser} />}
        {config.mode === VisualMode.GEOMETRY && <SceneGeometry config={config} analyser={analyser} />}
        {config.mode === VisualMode.NEURAL && <SceneNeural config={config} analyser={analyser} />}
      </Suspense>

      <EffectComposer>
        <Bloom 
          luminanceThreshold={isRupture ? 0.5 : (isTravel || isGeometry ? 0.8 : 0.2)} 
          luminanceSmoothing={0.9} 
          height={300} 
          intensity={config.bloomIntensity} 
        />
      </EffectComposer>
    </>
  );
};

const CameraController = ({ is3D, autoRotate }: { is3D: boolean, autoRotate: boolean }) => {
  const controlsRef = useRef<any>(null);

  useEffect(() => {
    if (is3D && controlsRef.current) {
      controlsRef.current.reset();
    }
  }, [is3D]);

  return (
    <OrbitControls 
      ref={controlsRef}
      makeDefault 
      enabled={is3D}
      enableDamping 
      autoRotate={autoRotate} 
      autoRotateSpeed={0.5} 
    />
  );
};

export const Scene: React.FC<SceneProps> = ({ config, analyser }) => {
  const is3D = config.viewMode === '3D';

  return (
    <Canvas dpr={[1, 2]}>
      {/* Camera Logic */}
      {is3D ? (
        <PerspectiveCamera makeDefault position={[0, 0, 25]} fov={60} />
      ) : (
        // Zoom ~40 provides a good scale for the 3D particles (Ling) in 2D mode.
        // The 2D shader planes (Cellular, Travel) now automatically scale to fill viewport 
        // regardless of this zoom value.
        <OrthographicCamera makeDefault position={[0, 0, 10]} zoom={40} />
      )}

      {/* Controls with Auto-Reset logic */}
      <CameraController is3D={is3D} autoRotate={is3D && (config.mode === VisualMode.LING || config.mode === VisualMode.NEURAL)} />
      
      <SceneContent config={config} analyser={analyser} />
    </Canvas>
  );
};
