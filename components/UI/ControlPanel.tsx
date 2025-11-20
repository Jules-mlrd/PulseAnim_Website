
import React, { useState, useEffect } from 'react';
import { VisualConfig, AudioData, VisualMode } from '../../types';
import { Upload, Play, Pause, Activity, Sliders, Layout, Volume2, Zap, Maximize2, Sun, Box, Square, X, Grid, ZoomIn, LogOut, Image as ImageIcon } from 'lucide-react';

interface ControlPanelProps {
  config: VisualConfig;
  audioData: AudioData;
  isListening: boolean;
  onToggleListening: () => void;
  onFileUpload: (file: File) => void;
  onImageUpload: (file: File) => void;
  onConfigChange: (key: keyof VisualConfig, value: any) => void;
  sensitivity: number;
  onSensitivityChange: (val: number) => void;
  onBackToHome: () => void;
}

type Tab = 'MAIN' | 'AUDIO' | 'TWEAK';

// Composant Slider Optimisé pour la fluidité
const SmoothRangeControl = ({ label, icon: Icon, value, min, max, step, onChange, colorClass = 'cyan' }: any) => {
    const [localValue, setLocalValue] = useState(value || min);

    useEffect(() => {
        setLocalValue(value);
    }, [value]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newVal = parseFloat(e.target.value);
        setLocalValue(newVal);
        onChange(newVal);
    };

    return (
        <div className="space-y-2 bg-white/5 p-3 rounded-xl border border-white/5 hover:border-white/10 transition-colors">
            <div className="flex justify-between items-center text-xs">
                <span className="text-gray-400 flex items-center gap-2 font-medium">
                    {Icon && <Icon size={14} />} {label}
                </span>
                <span className={`text-${colorClass}-400 font-mono bg-black/20 px-1.5 py-0.5 rounded`}>
                    {Number(localValue).toFixed(1)}
                </span>
            </div>
            <input 
                type="range" 
                min={min} max={max} step={step}
                value={localValue} 
                onChange={handleChange}
                className={`w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-${colorClass}-500 hover:accent-${colorClass}-400`}
            />
        </div>
    );
};

const ColorControl = ({ label, value, onChange }: any) => (
      <div className="space-y-2">
        <label className="text-[10px] uppercase font-bold text-gray-500">{label}</label>
        <div className="h-10 rounded-lg border border-white/10 overflow-hidden relative cursor-pointer hover:border-white/30 transition-colors">
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10 mix-blend-difference text-white text-[10px] font-mono opacity-50">
                {value}
            </div>
            <input 
            type="color" 
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="absolute inset-0 w-[150%] h-[150%] -top-2 -left-2 cursor-pointer p-0 border-0"
            />
        </div>
    </div>
);

export const ControlPanel: React.FC<ControlPanelProps> = ({
  config,
  audioData,
  isListening,
  onToggleListening,
  onFileUpload,
  onImageUpload,
  onConfigChange,
  sensitivity,
  onSensitivityChange,
  onBackToHome
}) => {
  const [isOpen, setIsOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('MAIN');

  const getThemeColor = () => {
    switch (config.mode) {
        case VisualMode.CELLULAR: return 'yellow';
        case VisualMode.RUPTURE: return 'purple';
        case VisualMode.TRAVEL: return 'orange';
        case VisualMode.LING: return 'cyan';
        case VisualMode.GEOMETRY: return 'rose';
        case VisualMode.NEURAL: return 'emerald';
        default: return 'gray';
    }
  };
  
  const colorClass = getThemeColor();

  return (
    <>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed top-4 right-4 z-50 p-3 rounded-full backdrop-blur-md border transition-all shadow-xl ${
          isOpen ? 'bg-white/10 border-white/20 text-white' : 'bg-black/60 border-white/10 text-gray-400 hover:bg-white/10'
        }`}
      >
        {isOpen ? <X size={20} /> : <Sliders size={20} />}
      </button>

      <div className={`fixed inset-y-0 right-0 w-full md:w-96 bg-black/80 backdrop-blur-2xl border-l border-white/10 shadow-2xl transition-transform duration-500 ease-out z-40 flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        
        {/* Header */}
        <div className="h-20 shrink-0 flex items-center px-6 border-b border-white/10 bg-gradient-to-r from-black to-transparent">
          <div>
            <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-500 tracking-tighter">
              PulseAnim
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <div className={`w-2 h-2 rounded-full bg-${colorClass}-500 animate-pulse`} />
              <span className={`text-xs font-bold tracking-widest text-${colorClass}-500 uppercase opacity-80`}>
                {config.mode}
              </span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-white/10 shrink-0">
           {[
             { id: 'MAIN', label: 'Général', icon: Layout },
             { id: 'AUDIO', label: 'Audio', icon: Activity },
             { id: 'TWEAK', label: 'Réglages', icon: Sliders },
           ].map((tab) => (
             <button
               key={tab.id}
               onClick={() => setActiveTab(tab.id as Tab)}
               className={`flex-1 py-4 text-[10px] uppercase font-bold tracking-wider flex flex-col items-center gap-1.5 transition-all ${
                 activeTab === tab.id 
                   ? `text-${colorClass}-400 bg-white/5 border-b-2 border-${colorClass}-500` 
                   : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'
               }`}
             >
               <tab.icon size={16} />
               {tab.label}
             </button>
           ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">
          
          {activeTab === 'MAIN' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="p-1 bg-gray-900/50 rounded-xl flex gap-1 border border-white/5">
                <button
                  onClick={() => onConfigChange('viewMode', '2D')}
                  className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-2 text-xs font-bold transition-all ${
                    config.viewMode === '2D' ? `bg-gray-700 text-white shadow-lg` : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  <Square size={14} /> 2D
                </button>
                <button
                  onClick={() => onConfigChange('viewMode', '3D')}
                  className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-2 text-xs font-bold transition-all ${
                    config.viewMode === '3D' ? `bg-gray-700 text-white shadow-lg` : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  <Box size={14} /> 3D
                </button>
              </div>

               <div className="space-y-3">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Contenu Visuel</label>
                  <label className={`flex flex-row items-center justify-between p-4 rounded-xl bg-gray-800/40 border border-white/5 hover:bg-gray-800/60 cursor-pointer transition-all group`}>
                    <div className="flex items-center gap-3">
                         <div className={`p-2 rounded-lg bg-white/5 text-${colorClass}-400 group-hover:bg-white/10 transition-colors`}>
                             <ImageIcon size={20} />
                         </div>
                         <div className="flex flex-col">
                             <span className="text-xs font-bold text-gray-200 group-hover:text-white transition-colors">Image de Fond / Texture</span>
                             <span className="text-[10px] text-gray-500">Appliquer aux scènes</span>
                         </div>
                    </div>
                    <div className="px-3 py-1 rounded bg-white/5 text-[10px] font-mono text-gray-400 border border-white/5 group-hover:border-white/20">
                        UPLOAD
                    </div>
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="hidden"
                      onChange={(e) => e.target.files?.[0] && onImageUpload(e.target.files[0])} 
                    />
                  </label>
               </div>

              <div className="space-y-3">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Thèmes Visuels</label>
                <div className="grid grid-cols-1 gap-3">
                  {[
                    { mode: VisualMode.CELLULAR, label: 'Cellulaire', desc: 'Organique & Vivant', color: 'yellow' },
                    { mode: VisualMode.RUPTURE, label: 'Rupture', desc: 'Fractal & Chaos', color: 'purple' },
                    { mode: VisualMode.TRAVEL, label: 'Voyage', desc: 'Immersion Abstraite', color: 'orange' },
                    { mode: VisualMode.LING, label: 'Esprit (Ling)', desc: 'Particules éthérées', color: 'cyan' },
                    { mode: VisualMode.GEOMETRY, label: 'Géométrie', desc: 'Art Basquiat / p5.js', color: 'rose' },
                    { mode: VisualMode.NEURAL, label: 'Neural', desc: 'Réseau Connecté 3D', color: 'emerald' },
                  ].map((theme) => (
                    <button
                      key={theme.mode}
                      onClick={() => onConfigChange('mode', theme.mode)}
                      className={`relative p-4 rounded-xl text-left transition-all border overflow-hidden group ${
                        config.mode === theme.mode
                        ? `bg-gradient-to-r from-${theme.color}-900/40 to-transparent border-${theme.color}-500/50`
                        : 'bg-gray-900/40 border-white/5 hover:border-white/20'
                      }`}
                    >
                      <div className="relative z-10 flex justify-between items-center">
                        <div>
                          <span className={`block text-sm font-bold ${config.mode === theme.mode ? 'text-white' : 'text-gray-300'}`}>{theme.label}</span>
                          <span className="text-[10px] text-gray-500">{theme.desc}</span>
                        </div>
                        {config.mode === theme.mode && <div className={`w-2 h-2 rounded-full bg-${theme.color}-400 shadow-[0_0_10px_currentColor]`} />}
                      </div>
                      <div className={`absolute inset-0 opacity-0 group-hover:opacity-10 bg-gradient-to-r from-${theme.color}-500 to-transparent transition-opacity`} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'AUDIO' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
               <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={onToggleListening}
                    className={`flex flex-col items-center justify-center gap-2 p-6 rounded-2xl transition-all border ${
                      isListening 
                        ? 'bg-red-500/10 text-red-400 border-red-500/30' 
                        : 'bg-gray-800/40 text-gray-300 border-white/5 hover:bg-gray-800/60'
                    }`}
                  >
                    {isListening ? <Pause size={24} /> : <Play size={24} />}
                    <span className="text-xs font-bold uppercase">{isListening ? 'Arrêter' : 'Microphone'}</span>
                  </button>

                  <label className="flex flex-col items-center justify-center gap-2 p-6 rounded-2xl bg-gray-800/40 text-gray-300 border border-white/5 hover:bg-gray-800/60 cursor-pointer transition-all">
                    <Upload size={24} />
                    <span className="text-xs font-bold uppercase">Fichier Audio</span>
                    <input 
                      type="file" 
                      accept="audio/*" 
                      className="hidden"
                      onChange={(e) => e.target.files?.[0] && onFileUpload(e.target.files[0])} 
                    />
                  </label>
               </div>

               <div className="pt-4 border-t border-white/10">
                  <SmoothRangeControl 
                    label="Sensibilité (Gain)" 
                    icon={Volume2} 
                    value={sensitivity} 
                    min={0.1} max={3.0} step={0.1} 
                    onChange={onSensitivityChange} 
                    colorClass={colorClass}
                  />
               </div>

               <div className="space-y-2">
                 <div className="flex justify-between text-xs text-gray-500 font-bold uppercase tracking-widest">
                    <span>Basses</span>
                    <span>Moyennes</span>
                    <span>Aigues</span>
                 </div>
                 <div className="h-24 bg-black/40 rounded-xl border border-white/5 p-2 flex items-end gap-1">
                    {Array.from(audioData.frequency).slice(0, 32).map((val, i) => (
                      <div 
                        key={i} 
                        className={`flex-1 rounded-t-sm transition-all duration-75 bg-${colorClass}-500/80`}
                        style={{ 
                          height: `${(Number(val) / 255) * 100}%`,
                          opacity: 0.3 + (Number(val) / 255) * 0.7 
                        }}
                      />
                    ))}
                 </div>
               </div>
            </div>
          )}

          {activeTab === 'TWEAK' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest border-b border-white/10 pb-2">Paramètres Clés</h3>
                
                <SmoothRangeControl 
                    label="Complexité / Densité" 
                    icon={Grid} 
                    value={config.complexity} 
                    min={0.1} max={2.0} step={0.1} 
                    onChange={(v: number) => onConfigChange('complexity', v)}
                    colorClass={colorClass}
                />

                <SmoothRangeControl 
                    label="Échelle / Zoom" 
                    icon={ZoomIn} 
                    value={config.scale} 
                    min={0.2} max={3.0} step={0.1} 
                    onChange={(v: number) => onConfigChange('scale', v)}
                    colorClass={colorClass}
                />

                <SmoothRangeControl 
                    label="Réactivité Audio" 
                    icon={Zap} 
                    value={config.distortion} 
                    min={0} max={3} step={0.1} 
                    onChange={(v: number) => onConfigChange('distortion', v)}
                    colorClass={colorClass}
                />
                
                <SmoothRangeControl 
                    label="Vitesse Animation" 
                    icon={Maximize2} 
                    value={config.particleSpeed} 
                    min={0.0} max={5} step={0.1} 
                    onChange={(v: number) => onConfigChange('particleSpeed', v)}
                    colorClass={colorClass}
                />
              </div>

              <div className="space-y-4">
                 <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest border-b border-white/10 pb-2">Couleurs & Lumière</h3>

                 <SmoothRangeControl 
                    label="Éclat (Bloom)" 
                    icon={Sun} 
                    value={config.bloomIntensity} 
                    min={0} max={5} step={0.1} 
                    onChange={(v: number) => onConfigChange('bloomIntensity', v)}
                    colorClass={colorClass}
                 />

                 <div className="grid grid-cols-3 gap-2 pt-2">
                    <ColorControl label="Couleur 1" value={config.primaryColor} onChange={(v: string) => onConfigChange('primaryColor', v)} />
                    <ColorControl label="Couleur 2" value={config.secondaryColor} onChange={(v: string) => onConfigChange('secondaryColor', v)} />
                    <ColorControl label="Fond" value={config.backgroundColor} onChange={(v: string) => onConfigChange('backgroundColor', v)} />
                 </div>
              </div>
            </div>
          )}
          
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-white/10 bg-black/40 shrink-0">
            <button 
                onClick={onBackToHome}
                className="w-full py-3 px-4 bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white rounded-xl text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all"
            >
                <LogOut size={14} />
                Retour Accueil
            </button>
        </div>
      </div>
    </>
  );
};
