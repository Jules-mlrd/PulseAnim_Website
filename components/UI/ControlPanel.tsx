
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

// Composant Slider Optimisé et Épuré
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
        <div className="space-y-2 mb-4">
            <div className="flex justify-between items-center text-xs">
                <span className="text-gray-300 flex items-center gap-2 font-medium">
                    {Icon && <Icon size={14} className="opacity-70" />} {label}
                </span>
                <span className={`text-white font-mono text-[10px] bg-white/10 px-1.5 py-0.5 rounded`}>
                    {Number(localValue).toFixed(1)}
                </span>
            </div>
            <input 
                type="range" 
                min={min} max={max} step={step}
                value={localValue} 
                onChange={handleChange}
                className={`w-full h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-white hover:accent-gray-200`}
            />
        </div>
    );
};

const ColorControl = ({ label, value, onChange }: any) => (
      <div className="space-y-1.5">
        <label className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">{label}</label>
        <div className="h-8 rounded-md border border-white/10 overflow-hidden relative cursor-pointer hover:border-white/30 transition-colors shadow-sm">
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10 mix-blend-difference text-white text-[10px] font-mono opacity-80">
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
        className={`fixed top-4 right-4 z-50 p-2.5 rounded-full backdrop-blur-xl border transition-all shadow-lg ${
          isOpen ? 'bg-white/20 border-white/20 text-white' : 'bg-black/40 border-white/10 text-gray-300 hover:bg-white/10'
        }`}
      >
        {isOpen ? <X size={18} /> : <Sliders size={18} />}
      </button>

      {/* Main Container - White Transparent Glass */}
      <div className={`fixed inset-y-0 right-0 w-full md:w-80 bg-white/5 backdrop-blur-2xl border-l border-white/10 shadow-2xl transition-transform duration-500 cubic-bezier(0.2, 0.8, 0.2, 1) z-40 flex flex-col font-sans ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        
        {/* Header */}
        <div className="h-16 shrink-0 flex items-center px-6 border-b border-white/5 bg-white/5">
          <div>
            <h1 className="text-lg font-semibold text-white tracking-tight">
              PulseAnim
            </h1>
            <div className="flex items-center gap-2">
              <div className={`w-1.5 h-1.5 rounded-full bg-${colorClass}-400 shadow-[0_0_8px_currentColor]`} />
              <span className="text-[10px] font-medium tracking-wider text-gray-400 uppercase">
                {config.mode}
              </span>
            </div>
          </div>
        </div>

        {/* Clean Tabs */}
        <div className="flex border-b border-white/5 shrink-0 bg-black/20">
           {[
             { id: 'MAIN', label: 'Visual', icon: Layout },
             { id: 'AUDIO', label: 'Audio', icon: Activity },
             { id: 'TWEAK', label: 'Tweak', icon: Sliders },
           ].map((tab) => (
             <button
               key={tab.id}
               onClick={() => setActiveTab(tab.id as Tab)}
               className={`flex-1 py-3 text-[10px] uppercase font-bold tracking-wider flex items-center justify-center gap-2 transition-all relative ${
                 activeTab === tab.id 
                   ? 'text-white bg-white/5' 
                   : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'
               }`}
             >
               <tab.icon size={14} />
               {tab.label}
               {activeTab === tab.id && <div className="absolute bottom-0 left-0 w-full h-[1px] bg-white/50"></div>}
             </button>
           ))}
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-6">
          
          {activeTab === 'MAIN' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-2 duration-300">
              
              {/* View Mode */}
              <div className="p-1 bg-black/20 rounded-lg flex gap-1">
                {['2D', '3D'].map((mode) => (
                   <button
                   key={mode}
                   onClick={() => onConfigChange('viewMode', mode)}
                   className={`flex-1 py-1.5 rounded-md flex items-center justify-center gap-2 text-[10px] font-bold uppercase transition-all ${
                     config.viewMode === mode ? 'bg-white/20 text-white shadow-sm' : 'text-gray-500 hover:text-gray-300'
                   }`}
                 >
                   {mode === '2D' ? <Square size={12} /> : <Box size={12} />} {mode}
                 </button>
                ))}
              </div>

               {/* Themes */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest pl-1">Select Mode</label>
                <div className="grid grid-cols-1 gap-2">
                  {[
                    { mode: VisualMode.CELLULAR, label: 'Cellular', desc: 'Organic & Alive' },
                    { mode: VisualMode.RUPTURE, label: 'Rupture', desc: 'Fractal Chaos' },
                    { mode: VisualMode.TRAVEL, label: 'Travel', desc: 'Deep Journey' },
                    { mode: VisualMode.LING, label: 'Ling', desc: 'Ethereal Dust' },
                    { mode: VisualMode.GEOMETRY, label: 'Geometry', desc: 'Abstract Art' },
                    { mode: VisualMode.NEURAL, label: 'Neural', desc: 'Connected Minds' },
                  ].map((theme) => (
                    <button
                      key={theme.mode}
                      onClick={() => onConfigChange('mode', theme.mode)}
                      className={`relative px-4 py-3 rounded-lg text-left transition-all border ${
                        config.mode === theme.mode
                        ? 'bg-white/10 border-white/20 shadow-lg'
                        : 'bg-transparent border-transparent hover:bg-white/5 text-gray-400'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className={`text-xs font-bold ${config.mode === theme.mode ? 'text-white' : 'text-gray-400'}`}>{theme.label}</span>
                        {config.mode === theme.mode && <div className={`w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_5px_white]`} />}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Image Upload */}
              <div className="space-y-2 pt-2 border-t border-white/5">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest pl-1">Texture Override</label>
                  <label className={`flex flex-row items-center justify-between p-3 rounded-lg bg-black/20 border border-white/5 hover:border-white/20 cursor-pointer transition-all group`}>
                    <div className="flex items-center gap-3">
                         <ImageIcon size={16} className="text-gray-400 group-hover:text-white" />
                         <span className="text-xs font-medium text-gray-400 group-hover:text-white transition-colors">Upload Image</span>
                    </div>
                    <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded text-gray-300">Select</span>
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="hidden"
                      onChange={(e) => e.target.files?.[0] && onImageUpload(e.target.files[0])} 
                    />
                  </label>
               </div>
            </div>
          )}

          {activeTab === 'AUDIO' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-2 duration-300">
               <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={onToggleListening}
                    className={`flex flex-col items-center justify-center gap-2 p-4 rounded-xl transition-all border ${
                      isListening 
                        ? 'bg-white/20 text-white border-white/30' 
                        : 'bg-black/20 text-gray-400 border-transparent hover:bg-white/5'
                    }`}
                  >
                    {isListening ? <Pause size={20} /> : <Play size={20} />}
                    <span className="text-[10px] font-bold uppercase tracking-widest">{isListening ? 'Stop' : 'Start Mic'}</span>
                  </button>

                  <label className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl bg-black/20 text-gray-400 border border-transparent hover:bg-white/5 cursor-pointer transition-all">
                    <Upload size={20} />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Load File</span>
                    <input 
                      type="file" 
                      accept="audio/*" 
                      className="hidden"
                      onChange={(e) => e.target.files?.[0] && onFileUpload(e.target.files[0])} 
                    />
                  </label>
               </div>

               <div className="pt-4 border-t border-white/5">
                  <SmoothRangeControl 
                    label="Microphone Sensitivity" 
                    icon={Volume2} 
                    value={sensitivity} 
                    min={0.1} max={5.0} step={0.1} 
                    onChange={onSensitivityChange} 
                    colorClass={colorClass}
                  />
               </div>

               <div className="space-y-2">
                 <div className="flex justify-between text-[10px] text-gray-500 font-bold uppercase tracking-widest">
                    <span>Low</span>
                    <span>Mid</span>
                    <span>High</span>
                 </div>
                 <div className="h-20 bg-black/30 rounded-lg flex items-end gap-[1px] p-1 overflow-hidden">
                    {Array.from(audioData.frequency).slice(0, 40).map((val, i) => (
                      <div 
                        key={i} 
                        className="flex-1 rounded-t-[1px] bg-white/80 transition-all duration-75 ease-out"
                        style={{ 
                          height: `${(Number(val) / 255) * 100}%`,
                          opacity: 0.2 + (Number(val) / 255) * 0.8 
                        }}
                      />
                    ))}
                 </div>
               </div>
            </div>
          )}

          {activeTab === 'TWEAK' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-2 duration-300">
              
              <div className="space-y-1">
                <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3">Dynamics</h3>
                
                <SmoothRangeControl 
                    label="Complexity" icon={Grid} 
                    value={config.complexity} min={0.1} max={2.0} step={0.1} 
                    onChange={(v: number) => onConfigChange('complexity', v)}
                />
                <SmoothRangeControl 
                    label="Scale" icon={ZoomIn} 
                    value={config.scale} min={0.2} max={3.0} step={0.1} 
                    onChange={(v: number) => onConfigChange('scale', v)}
                />
                <SmoothRangeControl 
                    label="Distortion" icon={Zap} 
                    value={config.distortion} min={0} max={3} step={0.1} 
                    onChange={(v: number) => onConfigChange('distortion', v)}
                />
                <SmoothRangeControl 
                    label="Speed" icon={Maximize2} 
                    value={config.particleSpeed} min={0.0} max={5} step={0.1} 
                    onChange={(v: number) => onConfigChange('particleSpeed', v)}
                />
              </div>

              <div className="space-y-3 pt-4 border-t border-white/5">
                 <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Appearance</h3>
                 
                 <SmoothRangeControl 
                    label="Bloom" icon={Sun} 
                    value={config.bloomIntensity} min={0} max={3} step={0.1} 
                    onChange={(v: number) => onConfigChange('bloomIntensity', v)}
                 />

                 <div className="grid grid-cols-3 gap-2">
                    <ColorControl label="Primary" value={config.primaryColor} onChange={(v: string) => onConfigChange('primaryColor', v)} />
                    <ColorControl label="Secondary" value={config.secondaryColor} onChange={(v: string) => onConfigChange('secondaryColor', v)} />
                    <ColorControl label="Background" value={config.backgroundColor} onChange={(v: string) => onConfigChange('backgroundColor', v)} />
                 </div>
              </div>
            </div>
          )}
          
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/5 bg-white/5 shrink-0">
            <button 
                onClick={onBackToHome}
                className="w-full py-3 px-4 bg-transparent hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white rounded-lg text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all"
            >
                <LogOut size={14} />
                Exit to Home
            </button>
        </div>
      </div>
    </>
  );
};
