import React, { useEffect, useRef, useState, ReactNode } from 'react';
import { ArrowRight, Music, Box, Monitor, Code, Sparkles, ChevronDown, Linkedin, ExternalLink } from 'lucide-react';
import ColorBends from './ColorBends';
import ShapeBlur from './ShapeBlur';

interface LandingPageProps {
  onEnter: () => void;
}

// --- Scroll Reveal Component ---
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
      
      {/* --- Backgrounds --- */}
      <div className="fixed inset-0 z-0 opacity-30 pointer-events-none">
          <ColorBends 
             colors={['#000000', '#050505', '#1a237e', '#000000']} 
             speed={0.02}
             warpStrength={0.2}
          />
      </div>
      <div className="fixed inset-0 z-0 opacity-20 pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')] brightness-100 contrast-150"></div>

      {/* --- Header --- */}
      <header className="fixed top-0 left-0 w-full p-6 md:px-12 flex justify-between items-center z-50 mix-blend-difference pointer-events-none">
          <div className="pointer-events-auto flex flex-col">
              <h2 className="text-sm font-bold tracking-[0.3em] uppercase text-white">PORTFOLIO</h2>
              <span className="text-[9px] text-gray-400 font-mono">JULES MILARD — 2025</span>
          </div>
          <div className="pointer-events-auto flex gap-4">
               <a 
                 href="https://linkedin.com/in/jules-milard-438524230/" 
                 target="_blank" 
                 rel="noopener noreferrer"
                 className="hidden md:flex items-center gap-2 text-xs font-bold hover:text-cyan-400 transition-colors uppercase tracking-widest"
               >
                  <Linkedin size={14} /> LinkedIn
               </a>
               <button onClick={onEnter} className="flex items-center gap-2 text-xs font-bold hover:text-cyan-400 transition-colors uppercase tracking-widest border-l border-white/20 pl-4">
                   Accès Portfolio <ArrowRight size={14} />
               </button>
          </div>
      </header>

      {/* --- SECTION 1: HERO --- */}
      <section className="relative min-h-screen flex flex-col justify-center px-6 md:px-24 pt-20 z-10">
        <div className="max-w-6xl mx-auto w-full mt-10 md:mt-0">
            <ScrollReveal>
                <div className="flex items-center gap-4 mb-6">
                    <div className="h-[1px] w-12 bg-cyan-500"></div>
                    <span className="text-cyan-400 font-mono text-xs tracking-widest uppercase">Ingénieur & Développeur Digital</span>
                </div>
            </ScrollReveal>

            <ScrollReveal delay={100}>
                <h1 className="text-[11vw] md:text-[9rem] leading-[0.85] font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-200 to-gray-600 mb-8">
                JULES<br/>
                <span className="text-stroke-white text-transparent bg-clip-text bg-gradient-to-r from-gray-500 to-black">MILARD</span>
                </h1>
            </ScrollReveal>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-12 items-end">
                <ScrollReveal delay={200}>
                    <h3 className="text-xl md:text-2xl font-light text-gray-200 mb-6">
                        Créatif — Technique — Interactif
                    </h3>
                    <p className="text-sm md:text-base text-gray-400 font-light leading-relaxed max-w-md text-justify">
                        Bonjour et bienvenue dans mon univers. Je m’appelle Jules Milard, étudiant en 4ème année d’ingénierie à l’ESME, spécialisé en transformation digitale, passionné par la conception d’expériences numériques immersives.
                    </p>
                </ScrollReveal>
                
                <ScrollReveal delay={300}>
                    <div className="flex flex-col gap-6 items-start">
                        <a href="https://linkedin.com/in/jules-milard-438524230/" target="_blank" rel="noopener noreferrer" className="text-sm font-mono text-cyan-400 hover:underline underline-offset-4 flex items-center gap-2">
                           <Linkedin size={14} /> linkedin.com/in/jules-milard
                        </a>
                        <button 
                            onClick={onEnter}
                            className="group relative px-8 py-5 bg-white hover:bg-cyan-400 text-black transition-all duration-300 w-full md:w-auto shadow-[0_0_30px_-10px_rgba(255,255,255,0.3)]"
                        >
                            <div className="flex items-center justify-between gap-12 font-bold tracking-[0.2em] uppercase text-xs">
                                <span>Explorer mon travail</span>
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
      <section className="relative min-h-[80vh] flex items-center px-6 md:px-24 py-24 z-10 border-t border-white/5 bg-black/80 backdrop-blur-xl">
         <div className="absolute right-0 top-0 w-1/2 h-full opacity-20 pointer-events-none hidden md:block overflow-hidden">
             <ShapeBlur variation={0} shapeSize={1.8} />
         </div>

         <div className="max-w-4xl mx-auto relative z-10">
            <ScrollReveal>
                <h2 className="text-4xl md:text-6xl font-bold tracking-tighter mb-12">
                    LE CODE COMME <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-600">MÉDIUM ARTISTIQUE</span>
                </h2>
            </ScrollReveal>

            <ScrollReveal delay={100}>
                <div className="space-y-8 text-lg md:text-xl font-light text-gray-300 leading-relaxed border-l-2 border-white/10 pl-8">
                    <p>
                        Depuis toujours, je suis fasciné par la manière dont le code peut devenir un médium artistique.
                    </p>
                    <p>
                        J’aime fusionner <span className="text-white font-medium">programmation, 3D, animations 2D</span>, interactions sonores et graphismes visuels pour donner vie à des interfaces dynamiques et expressives.
                    </p>
                </div>
            </ScrollReveal>
         </div>
      </section>

      {/* --- SECTION 3: PROJETS --- */}
      <section className="relative min-h-screen px-6 md:px-24 py-24 z-10 bg-zinc-950">
        <div className="max-w-7xl mx-auto">
            <ScrollReveal>
                <h3 className="text-xs font-mono text-cyan-500 tracking-[0.5em] uppercase mb-4">Réalisations</h3>
                <h2 className="text-4xl md:text-6xl font-bold tracking-tighter mb-20 text-white">PROJETS MARQUANTS</h2>
            </ScrollReveal>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {[
                    {
                        title: "Animation Musicale Réactive",
                        icon: Music,
                        color: "cyan",
                        text: "J’ai développé une page web / une application interactive dans laquelle des animations 3D et 2D réagissent en temps réel à la musique — que ce soit via un fichier audio ou le micro. Chaque battement, chaque fréquence, agit comme un instrument visuel ; les particules, les formes, les ombres ou les couleurs évoluent selon l’intensité, le rythme ou le spectre sonore. C’est une expérience immersive, qui mêle technologie et émotion, et qui reflète bien mon goût pour l’expérimentation."
                    },
                    {
                        title: "Projets 3D Interactifs",
                        icon: Box,
                        color: "purple",
                        text: "J’ai modélisé et animé des objets ou des scènes 3D (géométriques, abstraites) que l’utilisateur peut manipuler du regard ou avec la souris / le toucher. Ces projets explorent les possibilités des shaders, des particules ou des feedback visuels pour créer des effets hypnotiques ou contemplatifs."
                    },
                    {
                        title: "Design d’Interfaces Animées",
                        icon: Monitor,
                        color: "pink",
                        text: "J’ai conçu des sites avec des animations au scroll (parallax, apparition progressive, scale, transformation de texte…), des micro-interactions sur les boutons ou les cartes de projet, et des effets typographiques comme le glitch ou le split-text."
                    },
                    {
                        title: "Expérimentations Tech",
                        icon: Code,
                        color: "yellow",
                        text: "Dans mes travaux, je teste régulièrement de nouvelles stacks — WebGL, Three.js, WebAudio, frameworks JS, shaders — pour repousser les limites de ce que peut être un portfolio numérique."
                    }
                ].map((project, idx) => (
                    <ScrollReveal key={idx} delay={idx * 100}>
                        <div className="group relative h-full p-8 md:p-12 border border-white/10 bg-white/5 hover:bg-white/10 transition-all duration-500">
                             <div className={`absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-${project.color}-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity`}></div>
                             
                             <project.icon className={`text-${project.color}-400 mb-8 group-hover:scale-110 transition-transform duration-300`} size={32} />
                             
                             <h4 className="text-2xl font-bold mb-4 text-white group-hover:text-white transition-colors">{project.title}</h4>
                             <p className="text-sm text-gray-400 leading-relaxed font-light text-justify">
                                 {project.text}
                             </p>
                        </div>
                    </ScrollReveal>
                ))}
            </div>
        </div>
      </section>

      {/* --- SECTION 4: OBJECTIVE --- */}
      <section className="relative py-32 border-t border-white/10 bg-black">
          <div className="max-w-5xl mx-auto px-6 text-center">
              <ScrollReveal>
                  <div className="inline-block p-4 rounded-full bg-white/5 mb-8">
                    <Sparkles size={32} className="text-white" />
                  </div>
                  <h2 className="text-3xl md:text-5xl font-bold text-white mb-8 leading-tight">
                      PLUS QU'UNE SIMPLE VITRINE,<br/>
                      <span className="text-gray-500">C'EST UNE EXPÉRIENCE.</span>
                  </h2>
              </ScrollReveal>
              <ScrollReveal delay={100}>
                  <p className="text-gray-400 text-lg leading-relaxed max-w-3xl mx-auto font-light">
                    Quand tu arrives ici, je veux que tu ressentes l’énergie de mon travail, que tu touches du doigt ma créativité mais aussi ma rigueur technique, et que tu comprennes comment je peux transformer une idée abstraite en réel visuel.
                  </p>
              </ScrollReveal>
          </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="relative min-h-[60vh] flex flex-col justify-center items-center text-center px-6 z-20 bg-gradient-to-b from-black to-zinc-900 border-t border-white/10">
          <div className="absolute inset-0 opacity-10 pointer-events-none">
            <ColorBends colors={['#1a237e', '#000000']} speed={0.1} warpStrength={0.1} />
          </div>

          <ScrollReveal>
              <h2 className="text-5xl md:text-7xl font-black tracking-tighter mb-8 text-white mix-blend-difference">
                  DISCUTONS ?
              </h2>
              <p className="text-gray-400 mb-12 max-w-md mx-auto">
                Si tu veux en savoir plus, explorer mes projets, ou simplement discuter, je t’invite à naviguer dans mon site.
              </p>
              
              <div className="flex flex-col md:flex-row gap-6 justify-center relative z-10">
                  <button 
                      onClick={onEnter}
                      className="px-10 py-4 bg-cyan-500 text-black font-bold text-sm tracking-[0.2em] hover:bg-white transition-colors shadow-[0_0_20px_rgba(6,182,212,0.5)]"
                  >
                      EXPLORE MY WORK
                  </button>
                  
                  <a 
                      href="https://linkedin.com/in/jules-milard-438524230/" 
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-10 py-4 bg-transparent border border-white/30 text-white font-bold text-sm tracking-[0.2em] hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
                  >
                      LINKEDIN <ExternalLink size={14} />
                  </a>
              </div>
          </ScrollReveal>

          <div className="absolute bottom-8 w-full px-12 flex justify-between text-[10px] text-gray-600 font-mono uppercase tracking-widest">
              <span>© 2025 JULES MILARD</span>
              <span>ENGINEER & DEVELOPER</span>
          </div>
      </footer>

    </div>
  );
};