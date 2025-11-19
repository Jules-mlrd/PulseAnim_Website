import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, PerspectiveCamera, OrthographicCamera } from '@react-three/drei';
import { EffectComposer, Bloom, ChromaticAberration } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import { SceneLing } from './Visuals/SceneLing';
import { SceneRupture } from './Visuals/SceneRupture';
import { SceneVeo } from './Visuals/SceneVeo';
import { SceneCellular } from './Visuals/SceneCellular';
import { SceneTravel } from './Visuals/SceneTravel';
import { SceneGeometry } from './Visuals/SceneGeometry';
import { VisualConfig, VisualMode } from '../types';

interface SceneProps {
  config: VisualConfig;
  analyser: AnalyserNode | null;
}

const SceneContent: React.FC<SceneProps> = ({ config, analyser }) => {
  const isRupture = config.mode === VisualMode.RUPTURE;
  const isVeo = config.mode === VisualMode.VEO;
  const isCellular = config.mode === VisualMode.CELLULAR;
  const isTravel = config.mode === VisualMode.TRAVEL;
  const isGeometry = config.mode === VisualMode.GEOMETRY;

  // Geometry handles its own background (Basquiat style)
  const showBackground = !isRupture && !isVeo && !isCellular && !isTravel && !isGeometry;

  return (
    <>
      {/* Backgrounds */}
      {showBackground && <color attach="background" args={[config.backgroundColor]} />}
      {(isVeo || isTravel) && <color attach="background" args={['#000000']} />}
      
      {/* Lighting/Stars only for standard scenes */}
      {showBackground && <ambientLight intensity={0.5} />}
      {showBackground && <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />}

      <Suspense fallback={null}>
        {config.mode === VisualMode.LING && <SceneLing config={config} analyser={analyser} />}
        {config.mode === VisualMode.RUPTURE && <SceneRupture config={config} analyser={analyser} />}
        {config.mode === VisualMode.CELLULAR && <SceneCellular config={config} analyser={analyser} />}
        {config.mode === VisualMode.TRAVEL && <SceneTravel config={config} analyser={analyser} />}
        {config.mode === VisualMode.GEOMETRY && <SceneGeometry config={config} analyser={analyser} />}
        {config.mode === VisualMode.VEO && <SceneVeo config={config} analyser={analyser} />}
      </Suspense>

      <EffectComposer>
        <Bloom 
          luminanceThreshold={isRupture ? 0.5 : (isVeo || isTravel || isGeometry ? 0.8 : 0.1)} 
          luminanceSmoothing={0.9} 
          height={300} 
          intensity={isVeo ? config.bloomIntensity * 0.5 : config.bloomIntensity} 
        />
        <ChromaticAberration 
          blendFunction={BlendFunction.NORMAL} 
          offset={[0.002 * config.distortion, 0.002 * config.distortion]} 
        />
      </EffectComposer>
    </>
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
        // The 2D shader planes (Cellular, Travel, Veo) now automatically scale to fill viewport 
        // regardless of this zoom value.
        <OrthographicCamera makeDefault position={[0, 0, 10]} zoom={40} />
      )}

      {/* Controls: Orbit is only enabled in 3D mode. In 2D, view is locked. */}
      <OrbitControls 
        makeDefault 
        enabled={is3D}
        enableDamping 
        autoRotate={is3D && config.mode === VisualMode.LING} 
        autoRotateSpeed={0.5} 
      />
      
      <SceneContent config={config} analyser={analyser} />
    </Canvas>
  );
};
