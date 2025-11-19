import React, { useState } from 'react';
import { Scene } from './components/Scene';
import { ControlPanel } from './components/UI/ControlPanel';
import { useAudioAnalyzer } from './hooks/useAudioAnalyzer';
import { VisualConfig, DEFAULT_CONFIG } from './types';

const App: React.FC = () => {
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

  const handleFileUpload = (file: File) => {
    setIsListening(true);
    startFile(file);
  };

  const handleConfigChange = (key: keyof VisualConfig, value: any) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden font-sans">
      <Scene config={config} analyser={analyserRef.current} />
      <ControlPanel 
        config={config}
        audioData={audioData}
        isListening={isListening}
        onToggleListening={toggleListening}
        onFileUpload={handleFileUpload}
        onConfigChange={handleConfigChange}
        sensitivity={sensitivity}
        onSensitivityChange={setSensitivity}
      />
    </div>
  );
};

export default App;