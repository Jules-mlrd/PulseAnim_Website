import React, { useState } from 'react';
import { Scene } from './components/Scene';
import { ControlPanel } from './components/UI/ControlPanel';
import { LandingPage } from './components/UI/LandingPage';
import { useAudioAnalyzer } from './hooks/useAudioAnalyzer';
import { VisualConfig, DEFAULT_CONFIG, VisualMode } from './types';

const App: React.FC = () => {
  const [hasEntered, setHasEntered] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [config, setConfig] = useState<VisualConfig>(DEFAULT_CONFIG);
  const [sensitivity, setSensitivity] = useState(1.5);

  // Use the hook with dynamic sensitivity
  const { analyserRef, audioData, startMicrophone, startFile } = useAudioAnalyzer({
    isListening,
    sensitivity
  });

  const toggleListening = () => {
    if (!isListening) {
      startMicrophone();
      setIsListening(true);
    } else {
      setIsListening(false);
    }
  };

  const handleEnter = () => {
    setHasEntered(true);
    // Force Cellular mode and 2D view when entering, as requested
    setConfig(prev => ({
      ...prev,
      mode: VisualMode.CELLULAR,
      viewMode: '2D'
    }));
  };

  const handleBackToHome = () => {
    setHasEntered(false);
  };

  const handleFileUpload = (file: File) => {
    setIsListening(true);
    startFile(file);
  };

  const handleImageUpload = (file: File) => {
    const url = URL.createObjectURL(file);
    setConfig(prev => ({ ...prev, imageUrl: url }));
  };

  const handleConfigChange = (key: keyof VisualConfig, value: any) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden font-sans">
      {/* Scene is always rendered for seamless transition */}
      <div className={`absolute inset-0 transition-all duration-1000 ${hasEntered ? 'scale-100 opacity-100' : 'scale-110 opacity-60 blur-sm'}`}>
        <Scene config={config} analyser={analyserRef.current} />
      </div>

      {!hasEntered ? (
        <LandingPage onEnter={handleEnter} />
      ) : (
        <ControlPanel 
          config={config}
          audioData={audioData}
          isListening={isListening}
          onToggleListening={toggleListening}
          onFileUpload={handleFileUpload}
          onImageUpload={handleImageUpload}
          onConfigChange={handleConfigChange}
          sensitivity={sensitivity}
          onSensitivityChange={setSensitivity}
          onBackToHome={handleBackToHome}
        />
      )}
    </div>
  );
};

export default App;