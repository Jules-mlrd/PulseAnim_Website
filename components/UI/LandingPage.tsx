
import React, { useEffect, useRef, useState, ReactNode } from 'react';
import { ArrowRight, ArrowUpRight, Mail, Star, Trophy, Eye, MousePointer2, Globe, Code, Box, Monitor, Music, ChevronDown } from 'lucide-react';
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

// Pixel Art SVG Icons
const PixelStar = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
     <path d="M12 2L14 9H21L16 13L18 20L12 16L6 20L8 13L3 9H10L12 2Z" fill="#FFD700" stroke="black" strokeWidth="2" strokeLinejoin="round" />
  </svg>
);

const PixelCursor = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
    <path d="M5.5 3.5L5.5 20.5L9.5 16.5L13.5 21.5L16.5 19.5L12.5 14.5L18.5 14.5L5.5 3.5Z" fill="white" stroke="black" strokeWidth="2"/>
  </svg>
);

const OrbitPath = () => (
  <svg className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140%] h-[140%] pointer-events-none z-0 opacity-40" viewBox="0 0 400 200" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="200" cy="100" rx="180" ry="60" fill="none" stroke="black" strokeWidth="1" strokeDasharray="5 5" transform="rotate(-15 200 100)" />
  </svg>
);

export const LandingPage: React.FC<LandingPageProps> = ({ onEnter }) => {
  return (
    <div className="absolute inset-0 z-50 bg-[#FDF9F3] text-[#1a1a1a] overflow-y-auto overflow-x-hidden font-sans selection:bg-purple-400 selection:text-white scroll-smooth custom-scrollbar">
      
      {/* --- HEADER --- */}
      <header className="fixed top-0 left-0 w-full p-6 md:px-12 flex justify-between items-center z-50 mix-blend-darken">
         {/* Logo / Initials */}
         <div className="w-10 h-10 bg-black text-[#FDF9F3] flex items-center justify-center font-black text-sm border-2 border-transparent hover:bg-purple-600 hover:border-black transition-colors cursor-pointer shadow-[4px_4px_0px_rgba(0,0,0,0.2)]">
            JM
         </div>

         {/* Nav */}
         <nav className="hidden md:flex items-center gap-8">
            {['About', 'Archive', 'Speaking', 'Blogs', 'Contact'].map((item) => (
                <button key={item} className="text-xs font-bold uppercase tracking-widest hover:text-purple-600 hover:underline decoration-2 underline-offset-4 transition-all">
                    {item}
                </button>
            ))}
         </nav>
         
         {/* Mobile Menu Button (placeholder) */}
         <button className="md:hidden text-xs font-bold uppercase border-2 border-black px-3 py-1 rounded-sm">
            Menu
         </button>
      </header>

      {/* --- HERO SECTION --- */}
      <section className="relative min-h-screen flex flex-col justify-center items-center overflow-hidden pt-20">
         
         {/* Background Grid */}
         <div className="absolute inset-0 pointer-events-none opacity-[0.03]" 
              style={{ backgroundImage: 'linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)', backgroundSize: '40px 40px' }} 
         />

         {/* Decor elements */}
         <OrbitPath />
         
         {/* Floating Elements */}
         <div className="absolute top-1/4 left-[15%] animate-bounce duration-[3000ms]">
            <PixelStar className="w-12 h-12 drop-shadow-[4px_4px_0_rgba(0,0,0,1)] rotate-[-15deg]" />
         </div>
         <div className="absolute bottom-1/3 right-[15%] animate-bounce duration-[4000ms]">
            <PixelCursor className="w-16 h-16 drop-shadow-[4px_4px_0_rgba(0,0,0,1)] rotate-[15deg]" />
         </div>
         <div className="absolute top-1/3 right-[20%] opacity-60">
             <div className="w-4 h-4 bg-purple-500 border border-black shadow-[2px_2px_0_black]"></div>
         </div>
         <div className="absolute bottom-1/4 left-[25%] opacity-60">
             <div className="w-6 h-6 rounded-full border-2 border-black flex items-center justify-center bg-white shadow-[3px_3px_0_black]">
                <div className="w-2 h-2 bg-black rounded-full animate-ping" />
             </div>
         </div>

         <div className="relative z-10 text-center px-6">
            <ScrollReveal>
                <h2 className="text-sm md:text-base font-bold tracking-[0.3em] uppercase mb-6 text-gray-500 flex items-center justify-center gap-3">
                   <span className="w-8 h-[2px] bg-gray-400"></span>
                   Jules Milard
                   <span className="w-8 h-[2px] bg-gray-400"></span>
                </h2>
            </ScrollReveal>

            <ScrollReveal delay={100}>
                <div className="relative">
                    <h1 className="text-6xl md:text-9xl font-black tracking-tighter leading-[0.9] select-none">
                        <span className="block text-transparent bg-clip-text bg-gradient-to-b from-[#E9D5FF] to-[#A855F7] [-webkit-text-stroke:2px_black] drop-shadow-[6px_6px_0_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1 hover:drop-shadow-[2px_2px_0_rgba(0,0,0,1)] transition-all duration-200 cursor-default">
                            CREATIVE
                        </span>
                        <span className="block text-transparent bg-clip-text bg-gradient-to-b from-[#E9D5FF] to-[#A855F7] [-webkit-text-stroke:2px_black] drop-shadow-[6px_6px_0_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1 hover:drop-shadow-[2px_2px_0_rgba(0,0,0,1)] transition-all duration-200 cursor-default">
                            DEVELOPER
                        </span>
                    </h1>
                    
                    {/* Tag */}
                    <div className="absolute -right-4 top-0 rotate-[15deg] bg-[#FFD700] border-2 border-black px-3 py-1 shadow-[4px_4px_0_black] hidden md:block">
                        <span className="text-xs font-black uppercase">Open to work</span>
                    </div>
                </div>
            </ScrollReveal>

            <ScrollReveal delay={200}>
                <p className="mt-12 text-base md:text-xl text-gray-700 font-medium max-w-2xl mx-auto leading-relaxed">
                   Sculpting digital spaces with <span className="bg-purple-200 px-1 border border-black/10 rounded-sm">code</span> and <span className="bg-yellow-200 px-1 border border-black/10 rounded-sm">art</span>. 
                   <br className="hidden md:block"/>
                   Focusing on WebGL, React Three Fiber & Interactive UI.
                </p>
            </ScrollReveal>

            <ScrollReveal delay={300}>
                <div className="mt-12 flex flex-col md:flex-row items-center justify-center gap-6">
                     <button 
                        onClick={onEnter}
                        className="group relative px-8 py-4 bg-black text-white border-2 border-black shadow-[6px_6px_0_#A855F7] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[4px_4px_0_#A855F7] active:translate-x-[6px] active:translate-y-[6px] active:shadow-none transition-all"
                    >
                        <div className="flex items-center gap-3 font-bold tracking-widest uppercase text-sm">
                            <span>Enter Experience</span>
                            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                        </div>
                    </button>
                    
                    <button className="px-8 py-4 bg-white text-black border-2 border-black shadow-[6px_6px_0_rgba(0,0,0,0.1)] hover:shadow-[6px_6px_0_rgba(0,0,0,0.2)] hover:-translate-y-1 transition-all font-bold uppercase text-sm tracking-widest">
                        View Resume
                    </button>
                </div>
            </ScrollReveal>
         </div>

         <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-gray-400 flex flex-col items-center gap-2">
            <span className="text-[10px] uppercase tracking-widest font-bold">Scroll</span>
            <ChevronDown size={20} className="animate-bounce" />
        </div>
      </section>

      {/* --- MANIFESTO SECTION --- */}
      <section className="py-24 px-6 md:px-24 border-y-2 border-black bg-white">
         <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
             <ScrollReveal>
                 <div className="relative">
                     <div className="absolute -top-8 -left-8 w-16 h-16 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl"></div>
                     <div className="absolute -bottom-8 -right-8 w-24 h-24 bg-yellow-200 rounded-full mix-blend-multiply filter blur-xl"></div>
                     <h3 className="text-4xl md:text-6xl font-black leading-tight relative z-10">
                         THE GAP BETWEEN <br/>
                         <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-600">DESIGN</span> & 
                         <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600"> ENGINEERING</span>
                     </h3>
                 </div>
             </ScrollReveal>
             
             <ScrollReveal delay={100}>
                 <div className="space-y-6 text-lg font-medium text-gray-700">
                     <p>
                         I don't just write code; I build immersive ecosystems. My work bridges the technical reliability of engineering with the emotive power of design.
                     </p>
                     <div className="grid grid-cols-2 gap-4 mt-8">
                         <div className="p-4 border-2 border-black bg-[#FDF9F3] shadow-[4px_4px_0_black]">
                             <Box className="mb-2 text-purple-600" />
                             <h4 className="font-bold">3D & WebGL</h4>
                         </div>
                         <div className="p-4 border-2 border-black bg-[#FDF9F3] shadow-[4px_4px_0_black]">
                             <Code className="mb-2 text-purple-600" />
                             <h4 className="font-bold">Creative Dev</h4>
                         </div>
                     </div>
                 </div>
             </ScrollReveal>
         </div>
      </section>

      {/* --- INFINITE MENU SECTION (Preserved) --- */}
      {/* Encapsulated in a darker container to make the 3D standout as a "gallery" feature */}
      <section className="relative h-[90vh] w-full bg-[#0a0a0a] border-b-2 border-black overflow-hidden">
         <div className="absolute top-6 left-6 z-20 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/20 text-white text-xs font-mono uppercase tracking-widest">
            Interactive Gallery • Drag to Explore
         </div>
         <div className="absolute inset-0">
            <InfiniteMenu items={menuItems} />
         </div>
      </section>

      {/* --- PROJECTS LIST --- */}
      <section className="py-32 px-6 md:px-24 bg-[#FDF9F3] relative overflow-hidden">
          {/* Decor */}
          <div className="absolute right-0 top-20 w-64 h-64 bg-purple-300 rounded-full blur-3xl opacity-20 pointer-events-none"></div>

          <div className="max-w-5xl mx-auto">
              <ScrollReveal>
                  <div className="flex items-center justify-between mb-20">
                      <h2 className="text-5xl md:text-7xl font-black uppercase text-black">
                        Selected Works
                      </h2>
                      <ArrowDownRightIcon className="w-12 h-12 md:w-20 md:h-20 text-purple-600 hidden md:block" />
                  </div>
              </ScrollReveal>

              <div className="space-y-8">
                  {[
                    { title: 'PulseAnim', cat: 'Audio Visualizer', icon: Music, color: 'bg-purple-100' },
                    { title: 'VibeSync', cat: 'WebGL Experience', icon: Globe, color: 'bg-blue-100' },
                    { title: 'Neon UI', cat: 'Interface Kit', icon: Monitor, color: 'bg-pink-100' }
                  ].map((project, i) => (
                      <ScrollReveal key={i} delay={i * 100}>
                          <div onClick={onEnter} className="group relative cursor-pointer bg-white border-2 border-black p-8 shadow-[8px_8px_0_#e5e7eb] hover:shadow-[8px_8px_0_#A855F7] hover:-translate-y-1 transition-all duration-300 flex flex-col md:flex-row md:items-center justify-between gap-6">
                                <div className="flex items-center gap-6">
                                    <div className={`p-4 border-2 border-black ${project.color} shadow-[4px_4px_0_black]`}>
                                        <project.icon size={24} className="text-black" />
                                    </div>
                                    <div>
                                        <h3 className="text-2xl md:text-3xl font-black uppercase">{project.title}</h3>
                                        <p className="font-mono text-xs text-gray-500 uppercase tracking-widest mt-1">{project.cat}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <span className="font-bold text-sm uppercase">View Project</span>
                                    <div className="bg-black text-white p-2 rounded-full">
                                        <ArrowUpRight size={20} />
                                    </div>
                                </div>
                          </div>
                      </ScrollReveal>
                  ))}
              </div>
          </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="bg-black text-[#FDF9F3] py-20 px-6 md:px-12 border-t-2 border-black">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start gap-12">
              <div className="space-y-6">
                  <h2 className="text-4xl font-black uppercase leading-none">
                      Let's build <br/> something <span className="text-purple-400">epic</span>.
                  </h2>
                  <button className="group flex items-center gap-3 px-6 py-3 bg-white text-black font-bold uppercase tracking-widest hover:bg-purple-400 transition-colors">
                      <Mail size={18} />
                      <span>Get in touch</span>
                  </button>
              </div>

              <div className="grid grid-cols-2 gap-12 text-sm font-mono text-gray-400">
                  <div className="space-y-4">
                      <h4 className="text-white font-bold uppercase tracking-widest border-b border-gray-800 pb-2">Socials</h4>
                      <a href="#" className="block hover:text-purple-400 hover:translate-x-2 transition-transform">LinkedIn</a>
                      <a href="#" className="block hover:text-purple-400 hover:translate-x-2 transition-transform">Twitter / X</a>
                      <a href="#" className="block hover:text-purple-400 hover:translate-x-2 transition-transform">GitHub</a>
                  </div>
                  <div className="space-y-4">
                      <h4 className="text-white font-bold uppercase tracking-widest border-b border-gray-800 pb-2">Sitemap</h4>
                      <a href="#" className="block hover:text-white transition-colors">Home</a>
                      <a href="#" className="block hover:text-white transition-colors">Work</a>
                      <a href="#" className="block hover:text-white transition-colors">Lab</a>
                  </div>
              </div>
          </div>
          
          <div className="max-w-7xl mx-auto mt-20 pt-8 border-t border-gray-900 flex flex-col md:flex-row justify-between items-center text-xs font-mono text-gray-600">
              <p>© 2025 Jules Milard. All rights reserved.</p>
              <p>Designed with <span className="text-red-500">♥</span> & Pixel Dust</p>
          </div>
      </footer>

    </div>
  );
};

// Helper Icon for specific use
const ArrowDownRightIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 4.5l-15 15m0 0h11.25m-11.25 0V8.25" />
    </svg>
);
