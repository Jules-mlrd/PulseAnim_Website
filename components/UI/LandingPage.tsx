import React from 'react';
import { ArrowRight, Github, Globe, Cpu, Code, Zap } from 'lucide-react';
import ColorBends from './ColorBends';
import ShapeBlur from './ShapeBlur';

interface LandingPageProps {
  onEnter: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onEnter }) => {
  return (
    <div className="absolute inset-0 z-50 bg-black text-white overflow-hidden font-sans selection:bg-cyan-500 selection:text-black">
      
      {/* Background Animation Layer - Subtle */}
      <div className="absolute inset-0 z-0 opacity-40">
          <ColorBends 
             colors={['#050505', '#1a237e', '#000000']} // Darker, moodier colors
             speed={0.05} // Slower, more elegant
             warpStrength={0.5}
             noise={0.05}
          />
      </div>

      {/* Grid Overlay for Structure (Optional visual guide feel) */}
      <div className="absolute inset-0 z-10 pointer-events-none bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4rem_4rem]"></div>

      {/* Main Content Container */}
      <div className="relative z-20 w-full h-full flex flex-col p-6 md:p-12 justify-between">
        
        {/* Header / Nav */}
        <header className="flex justify-between items-start border-b border-white/10 pb-6">
          <div className="flex flex-col">
            <h2 className="text-sm font-bold tracking-widest uppercase text-white">VibeSync.AI</h2>
            <span className="text-[10px] text-gray-500 font-mono mt-1">EXPÉRIENCE AUDIOVISUELLE GÉNÉRATIVE</span>
          </div>
          
          <nav className="hidden md:flex gap-12 text-[10px] font-bold tracking-widest text-gray-400">
            <div className="flex flex-col gap-1 group cursor-pointer hover:text-white transition-colors">
              <span>01.</span>
              <span className="group-hover:translate-x-1 transition-transform">MANIFESTE</span>
            </div>
            <div className="flex flex-col gap-1 group cursor-pointer hover:text-white transition-colors">
              <span>02.</span>
              <span className="group-hover:translate-x-1 transition-transform">STACK TECHNIQUE</span>
            </div>
            <div className="flex flex-col gap-1 group cursor-pointer hover:text-white transition-colors">
              <span>03.</span>
              <span className="group-hover:translate-x-1 transition-transform">CONTACT</span>
            </div>
          </nav>
        </header>

        {/* Main Hero Section */}
        <main className="flex-1 flex flex-col justify-center relative">
          
          {/* Interactive Visual Element placed absolutely or in grid */}
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[40vw] h-[60vh] opacity-60 mix-blend-screen hidden md:block pointer-events-none">
             <ShapeBlur 
                variation={2} 
                shapeSize={1.5} 
                roundness={0.2} 
                borderSize={0.02} 
                circleSize={0.2}
                circleEdge={1.0}
             />
          </div>

          <div className="max-w-4xl relative z-30">
            <h1 className="text-[10vw] md:text-[8rem] leading-[0.8] font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white via-gray-200 to-gray-600 mb-12 mix-blend-difference">
              SONIC<br/>MATTER
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
              <div className="space-y-6">
                 <p className="text-sm md:text-base leading-relaxed text-gray-300 font-light border-l border-cyan-500/50 pl-4">
                   Une exploration digitale où les fréquences sonores sculptent la matière numérique en temps réel. 
                   VibeSync transcende l'écoute traditionnelle en transformant chaque onde en une structure visuelle unique.
                 </p>
                 <p className="text-sm md:text-base leading-relaxed text-gray-400 font-light">
                   Propulsé par l'API Gemini de Google, le système analyse la sémantique musicale pour adapter 
                   dynamiquement la colorimétrie, la complexité géométrique et la turbulence des particules.
                 </p>
              </div>

              <div className="flex flex-col gap-8 items-start">
                 <div className="grid grid-cols-2 gap-4 w-full">
                    <div className="p-4 bg-white/5 border border-white/10 rounded-lg backdrop-blur-sm hover:bg-white/10 transition-colors">
                       <Cpu size={20} className="mb-2 text-cyan-400" />
                       <div className="text-xs font-bold text-white uppercase mb-1">Intelligence</div>
                       <div className="text-[10px] text-gray-500">Google Gemini 2.0 Flash</div>
                    </div>
                    <div className="p-4 bg-white/5 border border-white/10 rounded-lg backdrop-blur-sm hover:bg-white/10 transition-colors">
                       <Zap size={20} className="mb-2 text-purple-400" />
                       <div className="text-xs font-bold text-white uppercase mb-1">Rendu 3D</div>
                       <div className="text-[10px] text-gray-500">React Three Fiber / WebGL</div>
                    </div>
                 </div>

                 <button 
                  onClick={onEnter}
                  className="group relative px-8 py-4 bg-white text-black overflow-hidden rounded-none w-full md:w-auto transition-all hover:bg-cyan-400"
                 >
                   <div className="relative z-10 flex items-center justify-between gap-8 font-bold tracking-widest uppercase text-xs">
                     <span>Lancer l'Expérience</span>
                     <ArrowRight size={16} className="group-hover:translate-x-2 transition-transform" />
                   </div>
                 </button>
              </div>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="flex justify-between items-end border-t border-white/10 pt-6 text-[10px] uppercase font-mono tracking-widest text-gray-500">
           <div className="flex gap-6">
              <span className="flex items-center gap-2 hover:text-white cursor-pointer transition-colors"><Globe size={12} /> Paris, FR</span>
              <span className="flex items-center gap-2 hover:text-white cursor-pointer transition-colors"><Github size={12} /> Open Source</span>
           </div>
           <div className="text-right">
              <p>© 2025 VibeSync Portfolio</p>
              <p className="text-gray-700 mt-1">Web Audio API • GLSL • TypeScript</p>
           </div>
        </footer>

      </div>
    </div>
  );
};
