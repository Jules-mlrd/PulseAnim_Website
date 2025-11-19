import React, { useEffect, useRef, useState, ReactNode } from 'react';
import { ArrowRight, Music, Box, Monitor, Code, Sparkles, ChevronDown, Linkedin, ExternalLink } from 'lucide-react';
import ColorBends from './ColorBends';

interface LandingPageProps {
  onEnter: () => void;
}

// ScrollReveal component
const ScrollReveal = ({ children, delay = 0 }: { children: ReactNode, delay?: number }) => {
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
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-1000 ease-out transform ${
        isVisible ? 'opacity-100 translate-y-0 blur-0' : 'opacity-0 translate-y-10 blur-sm'
      }`}
    >
      {children}
    </div>
  );
};

export const LandingPage: React.FC<LandingPageProps> = ({ onEnter }) => {
  return (
    <div className="absolute inset-0 z-50 bg-black text-white overflow-y-auto overflow-x-hidden font-sans selection:bg-cyan-500 selection:text-black scroll-smooth custom-scrollbar">
      
      {/* Backgrounds */}
      <div className="fixed inset-0 z-0 opacity-30 pointer-events-none">
          <ColorBends 
             colors={['#000000', '#0a0a0a', '#1a237e', '#000000']} 
             speed={0.02}
             warpStrength={0.2}
          />
      </div>
      <div className="fixed inset-0 z-0 opacity-20 pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')] brightness-100 contrast-150"></div>

      {/* --- HEADER --- */}
      <header className="fixed top-0 left-0 w-full p-6 md:px-12 flex justify-between items-center z-50 mix-blend-difference">
         <div className="flex flex-col">
             <h2 className="text-sm font-bold tracking-[0.3em] uppercase text-white">JULES MILARD</h2>
             <span className="text-[9px] text-gray-400 font-mono">PORTFOLIO 2025</span>
         </div>
         <button onClick={onEnter} className="hidden md:flex items-center gap-2 text-xs font-bold hover:text-cyan-400 transition-colors uppercase tracking-widest border-b border-transparent hover:border-cyan-400 pb-1">
             Accès Portfolio <ArrowRight size={14} />
         </button>
      </header>

      {/* --- SECTION 1: HERO --- */}
      <section className="relative min-h-screen flex flex-col justify-center px-6 md:px-24 pt-20 z-10">
         <div className="max-w-6xl mx-auto w-full">
            <ScrollReveal>
                <span className="text-cyan-400 font-mono text-xs tracking-widest uppercase mb-4 block">Bienvenue dans mon univers</span>
            </ScrollReveal>

            <ScrollReveal delay={100}>
                <h1 className="text-[10vw] md:text-[7rem] leading-[0.9] font-black tracking-tighter text-white mb-8">
                    JULES<br/>
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-gray-500 via-white to-gray-500">MILARD</span>
                </h1>
            </ScrollReveal>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mt-8">
                <ScrollReveal delay={200}>
                    <h2 className="text-xl md:text-2xl font-light text-gray-200 mb-6 border-l-2 border-cyan-500 pl-6">
                        Ingénieur & Développeur Digital<br/>
                        <span className="text-gray-500 italic">Créatif — Technique — Interactif</span>
                    </h2>
                    <p className="text-sm md:text-base text-gray-400 font-light leading-relaxed text-justify">
                        Bonjour et bienvenue dans mon univers. Je m’appelle Jules Milard, étudiant en 4ème année d’ingénierie à l’ESME, spécialisé en transformation digitale, passionné par la conception d’expériences numériques immersives.
                    </p>
                    <div className="mt-6">
                         <a href="https://linkedin.com/in/jules-milard-438524230/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm text-white hover:text-cyan-400 transition-colors underline underline-offset-4">
                            <Linkedin size={16} /> linkedin.com/in/jules-milard
                         </a>
                    </div>
                </ScrollReveal>

                <ScrollReveal delay={300}>
                    <div className="flex flex-col justify-end h-full items-start md:items-end">
                         <button 
                            onClick={onEnter}
                            className="group relative px-8 py-6 bg-white hover:bg-cyan-400 text-black transition-all duration-300 w-full md:w-auto"
                        >
                            <div className="flex items-center justify-between gap-8 font-bold tracking-[0.2em] uppercase text-xs">
                                <span>Explore My Work</span>
                                <ArrowRight size={16} className="group-hover:translate-x-2 transition-transform" />
                            </div>
                        </button>
                    </div>
                </ScrollReveal>
            </div>
         </div>

         <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce text-gray-600">
            <ChevronDown size={24} />
        </div>
      </section>

      {/* --- SECTION 2: VISION --- */}
      <section className="relative py-24 px-6 md:px-24 bg-zinc-900/50 border-y border-white/5 backdrop-blur-sm z-10">
         <div className="max-w-5xl mx-auto">
            <ScrollReveal>
                <h3 className="text-sm font-mono text-gray-500 mb-8">01. VISION</h3>
                <p className="text-2xl md:text-4xl font-light leading-tight text-gray-200">
                    "Depuis toujours, je suis fasciné par la manière dont le code peut devenir un médium artistique : 
                    j’aime fusionner <span className="text-cyan-400">programmation</span>, <span className="text-purple-400">3D</span>, <span className="text-pink-400">animations 2D</span>, interactions sonores et graphismes visuels pour donner vie à des interfaces dynamiques et expressives."
                </p>
            </ScrollReveal>
         </div>
      </section>

      {/* --- SECTION 3: PROJECTS --- */}
      <section className="relative py-24 px-6 md:px-24 z-10">
          <div className="max-w-7xl mx-auto">
              <ScrollReveal>
                  <div className="flex items-end justify-between mb-16">
                      <div>
                        <h3 className="text-sm font-mono text-cyan-500 mb-2">02. PROJETS MARQUANTS</h3>
                        <h2 className="text-5xl font-bold text-white">SÉLECTION</h2>
                      </div>
                      <div className="hidden md:block h-[1px] bg-white/20 flex-1 ml-12 mb-4"></div>
                  </div>
              </ScrollReveal>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* 1 */}
                  <ScrollReveal delay={0}>
                    <div className="group p-8 border border-white/10 bg-white/5 hover:bg-white/10 transition-all duration-500 hover:border-cyan-500/30 h-full">
                        <div className="mb-6 p-4 bg-black/50 w-fit rounded-full group-hover:scale-110 transition-transform border border-white/10">
                            <Music className="text-cyan-400" size={28} />
                        </div>
                        <h4 className="text-2xl font-bold mb-4 text-white group-hover:text-cyan-300 transition-colors">Animation Musicale Réactive</h4>
                        <p className="text-gray-400 text-sm leading-relaxed mb-6">
                            J’ai développé une page web / une application interactive dans laquelle des animations 3D et 2D réagissent en temps réel à la musique — que ce soit via un fichier audio ou le micro. Chaque battement, chaque fréquence, agit comme un instrument visuel ; les particules, les formes, les ombres ou les couleurs évoluent selon l’intensité, le rythme ou le spectre sonore. C’est une expérience immersive, qui mêle technologie et émotion.
                        </p>
                        <ul className="flex gap-2 flex-wrap text-[10px] font-mono text-gray-500 uppercase">
                            <li className="border border-white/10 px-2 py-1 rounded">Web Audio API</li>
                            <li className="border border-white/10 px-2 py-1 rounded">React Three Fiber</li>
                        </ul>
                    </div>
                  </ScrollReveal>

                  {/* 2 */}
                  <ScrollReveal delay={100}>
                    <div className="group p-8 border border-white/10 bg-white/5 hover:bg-white/10 transition-all duration-500 hover:border-purple-500/30 h-full">
                        <div className="mb-6 p-4 bg-black/50 w-fit rounded-full group-hover:scale-110 transition-transform border border-white/10">
                            <Box className="text-purple-400" size={28} />
                        </div>
                        <h4 className="text-2xl font-bold mb-4 text-white group-hover:text-purple-300 transition-colors">Projets 3D Interactifs</h4>
                        <p className="text-gray-400 text-sm leading-relaxed mb-6">
                            J’ai modélisé et animé des objets ou des scènes 3D (géométriques, abstraites) que l’utilisateur peut manipuler du regard ou avec la souris / le toucher. Ces projets explorent les possibilités des shaders, des particules ou des feedback visuels pour créer des effets hypnotiques ou contemplatifs.
                        </p>
                         <ul className="flex gap-2 flex-wrap text-[10px] font-mono text-gray-500 uppercase">
                            <li className="border border-white/10 px-2 py-1 rounded">Three.js</li>
                            <li className="border border-white/10 px-2 py-1 rounded">GLSL Shaders</li>
                        </ul>
                    </div>
                  </ScrollReveal>

                  {/* 3 */}
                  <ScrollReveal delay={200}>
                    <div className="group p-8 border border-white/10 bg-white/5 hover:bg-white/10 transition-all duration-500 hover:border-pink-500/30 h-full">
                        <div className="mb-6 p-4 bg-black/50 w-fit rounded-full group-hover:scale-110 transition-transform border border-white/10">
                            <Monitor className="text-pink-400" size={28} />
                        </div>
                        <h4 className="text-2xl font-bold mb-4 text-white group-hover:text-pink-300 transition-colors">Design d’Interfaces Animées</h4>
                        <p className="text-gray-400 text-sm leading-relaxed mb-6">
                            J’ai conçu des sites avec des animations au scroll (parallax, apparition progressive, scale, transformation de texte…), des micro-interactions sur les boutons ou les cartes de projet, et des effets typographiques comme le glitch ou le split-text.
                        </p>
                         <ul className="flex gap-2 flex-wrap text-[10px] font-mono text-gray-500 uppercase">
                            <li className="border border-white/10 px-2 py-1 rounded">UI/UX</li>
                            <li className="border border-white/10 px-2 py-1 rounded">Motion Design</li>
                        </ul>
                    </div>
                  </ScrollReveal>

                  {/* 4 */}
                  <ScrollReveal delay={300}>
                    <div className="group p-8 border border-white/10 bg-white/5 hover:bg-white/10 transition-all duration-500 hover:border-yellow-500/30 h-full">
                        <div className="mb-6 p-4 bg-black/50 w-fit rounded-full group-hover:scale-110 transition-transform border border-white/10">
                            <Code className="text-yellow-400" size={28} />
                        </div>
                        <h4 className="text-2xl font-bold mb-4 text-white group-hover:text-yellow-300 transition-colors">Expérimentations Tech</h4>
                        <p className="text-gray-400 text-sm leading-relaxed mb-6">
                            Dans mes travaux, je teste régulièrement de nouvelles stacks — WebGL, Three.js, WebAudio, frameworks JS, shaders — pour repousser les limites de ce que peut être un portfolio numérique.
                        </p>
                         <ul className="flex gap-2 flex-wrap text-[10px] font-mono text-gray-500 uppercase">
                            <li className="border border-white/10 px-2 py-1 rounded">R&D</li>
                            <li className="border border-white/10 px-2 py-1 rounded">Innovation</li>
                        </ul>
                    </div>
                  </ScrollReveal>
              </div>
          </div>
      </section>

      {/* --- SECTION 4: OBJECTIVE --- */}
      <section className="relative py-24 px-6 bg-white text-black z-10">
         <div className="max-w-4xl mx-auto text-center">
            <ScrollReveal>
                <Sparkles className="mx-auto mb-6 text-cyan-600" size={40} />
                <h2 className="text-3xl md:text-5xl font-black mb-8 tracking-tight uppercase">Plus qu'une vitrine,<br/>Une Expérience.</h2>
                <p className="text-lg md:text-xl leading-relaxed font-medium text-gray-800">
                    Mon objectif avec ce portfolio : offrir plus qu’une simple vitrine — c’est une expérience. 
                    Quand tu arrives ici, je veux que tu ressentes l’énergie de mon travail, que tu touches du doigt 
                    ma créativité mais aussi ma rigueur technique, et que tu comprennes comment je peux transformer 
                    une idée abstraite en réel visuel.
                </p>
            </ScrollReveal>
         </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="relative min-h-[60vh] flex flex-col justify-center items-center px-6 z-20 bg-black">
          {/* Texture overlay */}
          <div className="absolute inset-0 opacity-20 pointer-events-none">
               <ColorBends colors={['#000000', '#222222']} speed={0.05} warpStrength={0.1} />
          </div>

          <ScrollReveal>
              <div className="text-center mb-12">
                  <h2 className="text-4xl md:text-7xl font-black text-white tracking-tighter mb-6">DISCUTONS ?</h2>
                  <p className="text-gray-400 max-w-md mx-auto">
                      Si tu veux en savoir plus, explorer mes projets, ou simplement discuter, je t’invite à naviguer dans mon site (et à me contacter via LinkedIn).
                  </p>
              </div>

              <div className="flex flex-col md:flex-row gap-6 items-center justify-center relative z-10">
                  <button 
                      onClick={onEnter}
                      className="px-10 py-5 bg-cyan-500 hover:bg-white text-black font-bold tracking-[0.2em] uppercase transition-colors duration-300 flex items-center gap-4"
                  >
                      Explore My Work <ArrowRight size={16} />
                  </button>
                  
                  <a 
                      href="https://linkedin.com/in/jules-milard-438524230/" 
                      target="_blank" 
                      rel="noreferrer"
                      className="px-10 py-5 border border-white/20 hover:bg-white/10 text-white font-bold tracking-[0.2em] uppercase transition-colors duration-300 flex items-center gap-4"
                  >
                      LinkedIn <ExternalLink size={16} />
                  </a>
              </div>
          </ScrollReveal>

          <div className="absolute bottom-8 w-full px-8 md:px-12 flex justify-between items-end text-[10px] text-gray-600 font-mono uppercase tracking-widest">
              <div className="flex flex-col">
                  <span>© 2025 Jules Milard</span>
                  <span>Ingénieur & Développeur</span>
              </div>
              <div className="text-right">
                  <span>Designed & Coded</span>
              </div>
          </div>
      </footer>

    </div>
  );
};
