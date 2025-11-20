
import React, { useEffect, useRef, useState, ReactNode } from 'react';
import { ArrowRight, Music, Box, Monitor, Code, ChevronDown, Linkedin, MousePointer2 } from 'lucide-react';
import { LiquidChrome } from './LiquidChrome';
import InfiniteMenu from './InfiniteMenu';

interface LandingPageProps {
  onEnter: () => void;
}

const menuItems = [
  {
    image: 'https://picsum.photos/300/300?grayscale',
    link: 'https://google.com/',
    title: 'Item 1',
    description: 'This is pretty cool, right?'
  },
  {
    image: 'https://picsum.photos/400/400?grayscale',
    link: 'https://google.com/',
    title: 'Item 2',
    description: 'This is pretty cool, right?'
  },
  {
    image: 'https://picsum.photos/500/500?grayscale',
    link: 'https://google.com/',
    title: 'Item 3',
    description: 'This is pretty cool, right?'
  },
  {
    image: 'https://picsum.photos/600/600?grayscale',
    link: 'https://google.com/',
    title: 'Item 4',
    description: 'This is pretty cool, right?'
  }
];

// ScrollReveal component
const ScrollReveal = ({ children, delay = 0 }: { children?: ReactNode, delay?: number }) => {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div 
      ref={ref} 
      className={`transition-all duration-1000 transform ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`} 
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
};

export const LandingPage: React.FC<LandingPageProps> = ({ onEnter }) => {
  return (
    <div className="absolute inset-0 z-50 text-gray-900 overflow-y-auto overflow-x-hidden font-sans selection:bg-cyan-500 selection:text-white scroll-smooth custom-scrollbar">
      
      {/* Background Container */}
      <div className="fixed inset-0 z-[-1]">
        {/* Base Layer */}
        <div className="absolute inset-0 bg-white" />
        
        {/* Liquid Chrome Effect */}
        <LiquidChrome 
            baseColor={[0.5, 0.6, 0.7]}
            speed={0.2}
            amplitude={0.4}
            frequencyX={2}
            frequencyY={2}
            interactive={true}
            className="absolute inset-0 w-full h-full opacity-40" 
        />
      </div>

      {/* --- HEADER --- */}
      <header className="fixed top-0 left-0 w-full p-6 md:px-12 flex justify-between items-center z-50">
         <div className="flex flex-col group cursor-pointer">
             <h2 className="text-sm font-black tracking-[0.3em] uppercase text-gray-900 group-hover:text-cyan-600 transition-colors">JULES MILARD</h2>
             <span className="text-[9px] text-gray-500 font-mono tracking-widest">PORTFOLIO 2025 • DIGITAL ENGINEER</span>
         </div>
         <button onClick={onEnter} className="hidden md:flex items-center gap-2 text-xs font-bold text-gray-800 hover:text-cyan-600 transition-colors uppercase tracking-widest border border-black/10 hover:border-cyan-600 px-4 py-2 rounded-full backdrop-blur-md bg-white/30">
             Accès Portfolio <ArrowRight size={14} />
         </button>
      </header>

      {/* --- SECTION 1: HERO (ARTISTIC & 3D) --- */}
      <section className="relative h-screen flex flex-col justify-center items-center overflow-hidden z-10">
         
         <div className="relative z-10 text-center px-6 max-w-7xl mx-auto w-full">
            <ScrollReveal>
                <div className="mb-6 flex items-center justify-center gap-4">
                    <span className="h-[1px] w-12 bg-cyan-600/50"></span>
                    <span className="text-cyan-600 font-mono text-xs tracking-[0.5em] uppercase">Creative Technologist</span>
                    <span className="h-[1px] w-12 bg-cyan-600/50"></span>
                </div>
            </ScrollReveal>

            <ScrollReveal delay={100}>
                <div className="mb-8 relative flex items-center justify-center hover:scale-[1.02] transition-transform duration-500 ease-out">
                     <h1 className="text-6xl md:text-9xl font-black tracking-tighter text-gray-900 drop-shadow-sm mix-blend-darken">
                        DIGITAL PORTFOLIO
                     </h1>
                </div>
            </ScrollReveal>

            <ScrollReveal delay={200}>
                <p className="text-sm md:text-lg text-gray-600 font-light max-w-2xl mx-auto leading-relaxed tracking-wide py-4 rounded-xl backdrop-blur-sm bg-white/10">
                   Fusionner l'ingénierie logicielle et l'art génératif pour créer des expériences web immersives et sensorielles.
                </p>
            </ScrollReveal>

            <ScrollReveal delay={300}>
                <div className="mt-12 flex flex-col items-center gap-4">
                     <button 
                        onClick={onEnter}
                        className="group relative px-10 py-4 bg-black text-white overflow-hidden rounded-full transition-all hover:scale-105 hover:shadow-[0_0_30px_rgba(0,0,0,0.2)] shadow-xl"
                    >
                        <div className="absolute inset-0 w-full h-full bg-cyan-500 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-in-out" />
                        <div className="relative flex items-center gap-3 font-bold tracking-[0.2em] uppercase text-xs group-hover:text-white transition-colors">
                            <span>Explorer l'Expérience</span>
                            <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                        </div>
                    </button>
                    <span className="text-[10px] text-gray-400 font-mono uppercase animate-pulse">Scroll pour découvrir</span>
                </div>
            </ScrollReveal>
         </div>

         <div className="absolute bottom-10 left-1/2 -translate-x-1/2 text-gray-400">
            <ChevronDown size={24} className="animate-bounce" />
        </div>
      </section>

      {/* --- SECTION 2: VISION (Minimalist) --- */}
      <section className="relative py-32 px-6 md:px-24 z-10">
         <div className="max-w-4xl mx-auto">
            <ScrollReveal>
                <div className="flex items-start gap-8">
                    <div className="hidden md:block text-xs font-mono text-gray-400 -rotate-90 mt-4 whitespace-nowrap origin-bottom-right">
                        MANIFESTO 2025
                    </div>
                    <div>
                        <h3 className="text-sm font-mono text-cyan-600 mb-8 tracking-widest">01. LA VISION</h3>
                        <p className="text-3xl md:text-5xl font-light leading-[1.2] text-gray-900 drop-shadow-sm">
                            "Je ne code pas seulement des sites web, je sculpte des <span className="text-cyan-600 font-medium relative inline-block">
                                espaces numériques
                                <span className="absolute bottom-0 left-0 w-full h-[2px] bg-cyan-600/30"></span>
                            </span>. Mon approche combine la rigueur de l'ingénieur et la sensibilité de l'artiste pour transformer le code en émotion."
                        </p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 border-t border-black/10 pt-8 bg-white/30 backdrop-blur-sm p-8 rounded-xl shadow-sm">
                            {[
                                { title: 'Interactivité', desc: 'Au-delà du clic, le mouvement et la réaction.' },
                                { title: 'Immersion', desc: 'WebGL et 3D pour une profondeur spatiale.' },
                                { title: 'Performance', desc: 'Optimisation technique sans compromis visuel.' }
                            ].map((item, i) => (
                                <div key={i}>
                                    <h4 className="text-lg font-bold text-gray-900 mb-2">{item.title}</h4>
                                    <p className="text-sm text-gray-600">{item.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </ScrollReveal>
         </div>
      </section>

      {/* --- NEW SECTION: INFINITE MENU GALLERY --- */}
      <section className="relative h-[800px] w-full z-10 bg-transparent overflow-hidden">
         <div className="absolute inset-0">
            <InfiniteMenu items={menuItems} />
         </div>
      </section>

      {/* --- SECTION 3: PROJECTS (3D Cards) --- */}
      <section className="relative py-24 px-6 md:px-24 z-10 bg-white/30 border-y border-black/5 backdrop-blur-md">
          <div className="max-w-7xl mx-auto">
              <ScrollReveal>
                  <div className="flex flex-col md:flex-row items-end justify-between mb-20">
                      <div>
                        <h3 className="text-sm font-mono text-cyan-600 mb-4 tracking-widest">02. SÉLECTION</h3>
                        <h2 className="text-6xl md:text-8xl font-black text-gray-900">
                            PROJETS
                        </h2>
                      </div>
                      <button onClick={onEnter} className="mt-8 md:mt-0 group flex items-center gap-2 text-sm font-bold border-b border-gray-900 pb-1 hover:text-cyan-600 hover:border-cyan-600 transition-all text-gray-900">
                          Voir tout <ArrowRight size={16} className="group-hover:translate-x-2 transition-transform" />
                      </button>
                  </div>
              </ScrollReveal>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10 perspective-1000">
                  {/* Card 1 */}
                  <ScrollReveal delay={0}>
                    <div className="group relative h-full p-8 rounded-2xl bg-white/80 border border-black/5 shadow-xl hover:border-cyan-500/40 transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_20px_50px_-10px_rgba(6,182,212,0.1)] overflow-hidden">
                        <div className="absolute inset-0 bg-cyan-50 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        
                        <div className="relative z-10">
                            <div className="flex justify-between items-start mb-10">
                                <div className="p-3 bg-gray-50 rounded-lg border border-black/5 text-cyan-600 group-hover:text-white group-hover:bg-cyan-500 transition-all duration-300">
                                    <Music size={24} />
                                </div>
                                <span className="text-[10px] font-mono border border-black/10 px-2 py-1 rounded-full text-gray-500 bg-white/90">WEB AUDIO API</span>
                            </div>
                            
                            <h4 className="text-3xl font-bold mb-4 text-gray-900 group-hover:text-cyan-700 transition-colors">Visualiseur Audio Réactif</h4>
                            <p className="text-gray-500 text-sm leading-relaxed mb-8">
                                Une expérience synesthésique où le son sculpte la matière numérique. Analyse de fréquences en temps réel pilotant des systèmes de particules complexes.
                            </p>

                            <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-widest text-gray-400 group-hover:text-cyan-700 transition-colors">
                                <span>Découvrir</span>
                                <div className="h-[1px] w-12 bg-gray-200 group-hover:bg-cyan-500 transition-colors" />
                            </div>
                        </div>
                    </div>
                  </ScrollReveal>

                  {/* Card 2 */}
                  <ScrollReveal delay={100}>
                    <div className="group relative h-full p-8 rounded-2xl bg-white/80 border border-black/5 shadow-xl hover:border-purple-500/40 transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_20px_50px_-10px_rgba(168,85,247,0.1)] overflow-hidden">
                        <div className="absolute inset-0 bg-purple-50 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        
                        <div className="relative z-10">
                            <div className="flex justify-between items-start mb-10">
                                <div className="p-3 bg-gray-50 rounded-lg border border-black/5 text-purple-600 group-hover:text-white group-hover:bg-purple-500 transition-all duration-300">
                                    <Box size={24} />
                                </div>
                                <span className="text-[10px] font-mono border border-black/10 px-2 py-1 rounded-full text-gray-500 bg-white/90">THREE.JS / WEBGL</span>
                            </div>
                            
                            <h4 className="text-3xl font-bold mb-4 text-gray-900 group-hover:text-purple-700 transition-colors">3D Interactive & Shaders</h4>
                            <p className="text-gray-500 text-sm leading-relaxed mb-8">
                                Exploration des frontières du WebGL. Création de scènes 3D performantes, shaders GLSL personnalisés et interactions physiques.
                            </p>

                            <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-widest text-gray-400 group-hover:text-purple-700 transition-colors">
                                <span>Découvrir</span>
                                <div className="h-[1px] w-12 bg-gray-200 group-hover:bg-purple-500 transition-colors" />
                            </div>
                        </div>
                    </div>
                  </ScrollReveal>

                  {/* Card 3 */}
                  <ScrollReveal delay={200}>
                    <div className="group relative h-full p-8 rounded-2xl bg-white/80 border border-black/5 shadow-xl hover:border-pink-500/40 transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_20px_50px_-10px_rgba(236,72,153,0.1)] overflow-hidden">
                        <div className="absolute inset-0 bg-pink-50 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        
                        <div className="relative z-10">
                            <div className="flex justify-between items-start mb-10">
                                <div className="p-3 bg-gray-50 rounded-lg border border-black/5 text-pink-600 group-hover:text-white group-hover:bg-pink-500 transition-all duration-300">
                                    <Monitor size={24} />
                                </div>
                                <span className="text-[10px] font-mono border border-black/10 px-2 py-1 rounded-full text-gray-500 bg-white/90">UI / UX DESIGN</span>
                            </div>
                            
                            <h4 className="text-3xl font-bold mb-4 text-gray-900 group-hover:text-pink-700 transition-colors">Design Interfaces Animées</h4>
                            <p className="text-gray-500 text-sm leading-relaxed mb-8">
                                Micro-interactions soignées et storytelling visuel. Une approche où chaque pixel compte et chaque transition raconte une histoire.
                            </p>

                            <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-widest text-gray-400 group-hover:text-pink-700 transition-colors">
                                <span>Découvrir</span>
                                <div className="h-[1px] w-12 bg-gray-200 group-hover:bg-pink-500 transition-colors" />
                            </div>
                        </div>
                    </div>
                  </ScrollReveal>

                  {/* Card 4 */}
                  <ScrollReveal delay={300}>
                    <div className="group relative h-full p-8 rounded-2xl bg-white/80 border border-black/5 shadow-xl hover:border-yellow-500/40 transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_20px_50px_-10px_rgba(234,179,8,0.1)] overflow-hidden">
                        <div className="absolute inset-0 bg-yellow-50 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        
                        <div className="relative z-10">
                            <div className="flex justify-between items-start mb-10">
                                <div className="p-3 bg-gray-50 rounded-lg border border-black/5 text-yellow-600 group-hover:text-white group-hover:bg-yellow-500 transition-all duration-300">
                                    <Code size={24} />
                                </div>
                                <span className="text-[10px] font-mono border border-black/10 px-2 py-1 rounded-full text-gray-500 bg-white/90">R&D / TECH</span>
                            </div>
                            
                            <h4 className="text-3xl font-bold mb-4 text-gray-900 group-hover:text-yellow-700 transition-colors">Expérimentations & IA</h4>
                            <p className="text-gray-500 text-sm leading-relaxed mb-8">
                                Laboratoire créatif intégrant les dernières technologies : IA générative (Gemini), WebGPU et algorithmes procéduraux.
                            </p>

                            <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-widest text-gray-400 group-hover:text-yellow-700 transition-colors">
                                <span>Découvrir</span>
                                <div className="h-[1px] w-12 bg-gray-200 group-hover:bg-yellow-500 transition-colors" />
                            </div>
                        </div>
                    </div>
                  </ScrollReveal>
              </div>
          </div>
      </section>

      {/* --- SECTION 4: CTA --- */}
      <section className="relative py-32 px-6 bg-black text-white z-10 overflow-hidden">
         {/* Decorational Circle */}
         <div className="absolute -top-24 -right-24 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none"></div>
         
         <div className="max-w-5xl mx-auto text-center relative z-10">
            <ScrollReveal>
                <h2 className="text-4xl md:text-7xl font-black mb-8 tracking-tight uppercase leading-tight text-white">
                    Prêt à <span className="text-cyan-400">casser</span><br/> les codes ?
                </h2>
                <p className="text-xl leading-relaxed font-medium text-gray-400 max-w-2xl mx-auto mb-12">
                    L'expérience ne fait que commencer. Plongez dans mon portfolio interactif pour découvrir comment le code prend vie.
                </p>
                <button 
                    onClick={onEnter}
                    className="px-12 py-6 bg-white text-black rounded-full text-sm font-bold tracking-[0.2em] uppercase hover:bg-cyan-400 hover:text-white hover:scale-105 transition-all duration-300 shadow-2xl"
                >
                    Entrer dans la Matrix
                </button>
            </ScrollReveal>
         </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="relative py-20 px-6 z-20 bg-white border-t border-black/5">
          <ScrollReveal>
              <div className="flex flex-col md:flex-row justify-between items-center gap-8">
                  <div className="text-center md:text-left">
                      <h3 className="text-2xl font-bold text-gray-900 tracking-widest uppercase mb-2">Jules Milard</h3>
                      <p className="text-gray-400 text-xs font-mono">© 2025 DESIGNED & CODED WITH PASSION</p>
                  </div>

                  <div className="flex gap-6">
                      <a 
                          href="https://linkedin.com/in/jules-milard-438524230/" 
                          target="_blank" 
                          rel="noreferrer"
                          className="p-3 border border-black/10 rounded-full hover:bg-black hover:text-white transition-all duration-300 text-gray-600"
                      >
                          <Linkedin size={20} />
                      </a>
                      <button 
                        onClick={onEnter}
                        className="p-3 border border-black/10 rounded-full hover:bg-cyan-500 hover:text-white transition-all duration-300 text-gray-600"
                      >
                          <MousePointer2 size={20} />
                      </button>
                  </div>
              </div>
          </ScrollReveal>
      </footer>

    </div>
  );
};
