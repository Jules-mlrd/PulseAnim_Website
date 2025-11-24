
import React, { useEffect, useRef, useState, ReactNode } from 'react';
import { ArrowRight, ArrowUpRight, Mail, Music, Globe, Monitor, ChevronDown, ArrowDownRight, MousePointer2, Terminal, Heart, Zap, Sparkles, Code2, Cpu } from 'lucide-react';
import InfiniteMenu from './InfiniteMenu';

interface LandingPageProps {
  onEnter: () => void;
}

const menuItems = [
  {
    image: 'https://picsum.photos/300/300?grayscale',
    link: 'https://google.com/',
    title: 'Audio Viz',
    description: 'Real-time Frequency Analysis'
  },
  {
    image: 'https://picsum.photos/400/400?grayscale',
    link: 'https://google.com/',
    title: '3D Shaders',
    description: 'WebGL Experiments'
  },
  {
    image: 'https://picsum.photos/500/500?grayscale',
    link: 'https://google.com/',
    title: 'UI Design',
    description: 'Interface Animation'
  },
  {
    image: 'https://picsum.photos/600/600?grayscale',
    link: 'https://google.com/',
    title: 'Gen AI',
    description: 'LLM Integration'
  }
];

// ScrollReveal component
const ScrollReveal: React.FC<{ children?: ReactNode; delay?: number }> = ({ children, delay = 0 }) => {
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
      className={`transition-all duration-1000 transform ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
      }`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
};

export const LandingPage: React.FC<LandingPageProps> = ({ onEnter }) => {
  const tiltRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!tiltRef.current) return;

      const { innerWidth, innerHeight } = window;
      const x = (e.clientX - innerWidth / 2) / (innerWidth / 2);
      const y = (e.clientY - innerHeight / 2) / (innerHeight / 2);

      // Rotate X is based on Y position (tilt up/down)
      // Rotate Y is based on X position (tilt left/right)
      const rotateX = -y * 15; // Max 15 degrees
      const rotateY = x * 15; 

      tiltRef.current.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Custom visual style for the 3D text
  const title3DStyle = {
    color: '#FFFFFF',
    WebkitTextStroke: '3px #5B21B6', 
    textShadow: `
      1px 1px 0 #5B21B6,
      2px 2px 0 #5B21B6,
      3px 3px 0 #5B21B6,
      4px 4px 0 #5B21B6,
      5px 5px 0 #5B21B6,
      6px 6px 0 #5B21B6,
      10px 10px 20px rgba(91, 33, 182, 0.5)
    `,
    paintOrder: 'stroke fill'
  };

  return (
    <div className="relative w-full min-h-screen bg-[#FFFBF4] text-[#1a1a1a] font-sans overflow-x-hidden selection:bg-[#5B21B6] selection:text-white">
      
      {/* CSS for animations */}
      <style>{`
        @keyframes float-slow {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-15px) rotate(2deg); }
        }
        @keyframes float-reverse {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(15px) rotate(-2deg); }
        }
        @keyframes orbit-cw {
          0% { transform: translate(0, 0) rotate(0deg); }
          25% { transform: translate(20px, -20px) rotate(5deg); }
          50% { transform: translate(0, -40px) rotate(0deg); }
          75% { transform: translate(-20px, -20px) rotate(-5deg); }
          100% { transform: translate(0, 0) rotate(0deg); }
        }
         @keyframes orbit-ccw {
          0% { transform: translate(0, 0) rotate(0deg); }
          25% { transform: translate(-20px, 20px) rotate(-5deg); }
          50% { transform: translate(0, 40px) rotate(0deg); }
          75% { transform: translate(20px, 20px) rotate(5deg); }
          100% { transform: translate(0, 0) rotate(0deg); }
        }
        .animate-float-slow { animation: float-slow 6s ease-in-out infinite; }
        .animate-float-reverse { animation: float-reverse 7s ease-in-out infinite; }
        .animate-orbit-cw { animation: orbit-cw 12s ease-in-out infinite; }
        .animate-orbit-ccw { animation: orbit-ccw 10s ease-in-out infinite; }
      `}</style>

      {/* --- HERO SECTION --- */}
      <section className="relative w-full h-screen flex flex-col items-center justify-center overflow-hidden">
        
        {/* Main 3D Title Container */}
        <div 
          ref={tiltRef}
          className="relative z-10 p-10 cursor-default transition-transform duration-100 ease-out preserve-3d"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Gravitating Emotes / Floating Icons */}
          <div className="absolute inset-0 pointer-events-none" style={{ transform: 'translateZ(50px)' }}>
            
            {/* Top Right - Cursor */}
            <div className="absolute -top-16 -right-12 animate-orbit-cw z-20">
               <MousePointer2 
                  size={64} 
                  fill="white" 
                  className="text-[#5B21B6] drop-shadow-[4px_4px_0px_#5B21B6]" 
                  strokeWidth={2}
               />
            </div>

            {/* Bottom Left - Code */}
            <div className="absolute -bottom-12 -left-16 animate-orbit-ccw z-20" style={{ animationDelay: '1s' }}>
               <Terminal 
                  size={56} 
                  fill="white" 
                  className="text-[#5B21B6] drop-shadow-[4px_4px_0px_#5B21B6]" 
                  strokeWidth={2}
               />
            </div>

            {/* Middle Left - Heart */}
            <div className="absolute top-1/2 -left-24 animate-float-slow z-20" style={{ animationDelay: '0.5s' }}>
                <Heart 
                   size={48} 
                   fill="white" 
                   className="text-[#5B21B6] drop-shadow-[3px_3px_0px_#5B21B6]" 
                   strokeWidth={2}
                />
            </div>

            {/* Top Left - Sparkles */}
            <div className="absolute -top-8 left-0 animate-float-reverse z-20" style={{ animationDelay: '2s' }}>
                <Sparkles 
                   size={40} 
                   fill="white" 
                   className="text-[#5B21B6] drop-shadow-[3px_3px_0px_#5B21B6]" 
                   strokeWidth={2}
                />
            </div>

            {/* Bottom Right - Zap */}
            <div className="absolute bottom-0 -right-8 animate-float-slow z-20" style={{ animationDelay: '1.5s' }}>
                <Zap 
                   size={52} 
                   fill="white" 
                   className="text-[#5B21B6] drop-shadow-[4px_4px_0px_#5B21B6]" 
                   strokeWidth={2}
                />
            </div>
          </div>

          <div className="flex flex-col items-center justify-center leading-none select-none relative group">
              <h1 
                className="text-[12vw] md:text-[140px] font-black tracking-tight font-display transition-all duration-300 group-hover:scale-[1.02]"
                style={title3DStyle}
              >
                CREATIVE
              </h1>
              <h1 
                className="text-[12vw] md:text-[140px] font-black tracking-tight font-display transition-all duration-300 group-hover:scale-[1.02]"
                style={title3DStyle}
              >
                DEVELOPER
              </h1>
          </div>
        </div>
        
        <div className="absolute bottom-10 animate-bounce">
            <ChevronDown size={32} className="text-[#5B21B6]" />
        </div>
      </section>

      {/* --- MANIFESTO / INTRO --- */}
      <section className="py-24 px-6 md:px-12 bg-[#FFFBF4] relative z-10 border-t-2 border-[#5B21B6]">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            <ScrollReveal>
               <h2 className="text-5xl md:text-7xl font-black mb-8 leading-[0.9] text-[#5B21B6] font-display">
                 DIGITAL<br/>CRAFTSMAN
               </h2>
               <div className="space-y-6 text-lg font-medium text-gray-800">
                  <p>
                    Je conçois des expériences web immersives qui fusionnent 
                    <span className="bg-[#5B21B6] text-white px-2 py-0.5 mx-1 font-bold">art</span>
                    et 
                    <span className="bg-[#5B21B6] text-white px-2 py-0.5 mx-1 font-bold">technologie</span>.
                  </p>
                  <p>
                    Spécialisé dans les visuels réactifs audio et les interfaces 3D, 
                    mon objectif est de transformer le code en émotion brute.
                  </p>
               </div>

               <div className="mt-12 flex gap-4">
                  <div className="border-2 border-[#5B21B6] p-6 shadow-[8px_8px_0px_#5B21B6] bg-white hover:translate-y-1 hover:shadow-[4px_4px_0px_#5B21B6] transition-all">
                      <Cpu size={32} className="text-[#5B21B6] mb-4" />
                      <h3 className="font-bold text-xl mb-2 font-display">Creative Tech</h3>
                      <p className="text-sm text-gray-600">WebGL, Three.js, React Three Fiber</p>
                  </div>
                  <div className="border-2 border-[#5B21B6] p-6 shadow-[8px_8px_0px_#5B21B6] bg-white hover:translate-y-1 hover:shadow-[4px_4px_0px_#5B21B6] transition-all">
                      <Code2 size={32} className="text-[#5B21B6] mb-4" />
                      <h3 className="font-bold text-xl mb-2 font-display">Frontend Arch</h3>
                      <p className="text-sm text-gray-600">React, TypeScript, Tailwind, Next.js</p>
                  </div>
               </div>
            </ScrollReveal>

            <ScrollReveal delay={200}>
              <div className="relative w-full aspect-square border-2 border-[#5B21B6] bg-white p-2 shadow-[12px_12px_0px_#5B21B6]">
                 <div className="w-full h-full bg-[#5B21B6] overflow-hidden relative group cursor-pointer" onClick={onEnter}>
                    <img 
                      src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop" 
                      className="w-full h-full object-cover opacity-80 mix-blend-overlay group-hover:scale-110 transition-transform duration-700" 
                      alt="Abstract"
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="bg-white px-6 py-3 border-2 border-black shadow-[4px_4px_0px_black] transform rotate-[-5deg] group-hover:rotate-0 transition-transform">
                             <span className="text-2xl font-black font-display text-black">ENTER APP</span>
                        </div>
                    </div>
                 </div>
              </div>
            </ScrollReveal>
        </div>
      </section>

      {/* --- INFINITE MENU SECTION --- */}
      <section className="h-[120vh] bg-[#FFFBF4] relative border-t-2 border-[#5B21B6]">
         <InfiniteMenu items={menuItems} />
      </section>

      {/* --- FOOTER --- */}
      <footer className="bg-[#5B21B6] text-[#FFFBF4] py-12 border-t-2 border-black">
         <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center">
             <div className="mb-8 md:mb-0 text-center md:text-left">
                 <h2 className="text-4xl font-black font-display mb-2">LET'S TALK</h2>
                 <p className="opacity-80 font-mono">contact@creative-dev.com</p>
             </div>
             
             <div className="flex gap-8">
                 <a href="#" className="hover:text-white transition-colors"><Mail /></a>
                 <a href="#" className="hover:text-white transition-colors"><Globe /></a>
                 <a href="#" className="hover:text-white transition-colors"><Music /></a>
             </div>
         </div>
         <div className="text-center mt-12 opacity-50 text-xs font-mono">
             © 2024 VIBESYNC AI. ALL RIGHTS RESERVED.
         </div>
      </footer>
    </div>
  );
};
