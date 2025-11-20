
import React, { useEffect, useRef, useState, ReactNode } from 'react';
import { ArrowRight, ArrowUpRight, Mail, Music, Globe, Monitor, ChevronDown, Code, Box, ArrowDownRight } from 'lucide-react';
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

// Custom SVG Icons with Reference Style (White Fill, Violet Stroke)
const PixelIcon = ({ d, className }: { d: string, className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
    <path d={d} fill="white" stroke="#5B21B6" strokeWidth="1.5" strokeLinecap="square" strokeLinejoin="miter" />
  </svg>
);

const TrophyIcon = ({ className }: { className?: string }) => (
    <PixelIcon d="M7 2H17V4H7V2ZM5 6H19V8H21V12C21 14.5 19.5 16.5 17 17.5V20H9V17.5C6.5 16.5 5 14.5 5 12V8H7V6ZM9 14H17V12H19V10H5V12H7V14ZM11 18H15V16H11V18ZM10 22H16V20H10V22Z" className={className} />
);

const BulbIcon = ({ className }: { className?: string }) => (
  <PixelIcon d="M9 2H15V4H9V2ZM6 6H18V8H20V14C20 16.5 18.5 18.5 16 19.5V22H8V19.5C5.5 18.5 4 16.5 4 14V8H6V6ZM8 16H16V14H18V10H6V14H8V16ZM10 20H14V18H10V20Z" className={className} />
);

const CursorIcon = ({ className }: { className?: string }) => (
  <PixelIcon d="M5.5 3.5L5.5 20.5L9.5 16.5L13.5 21.5L16.5 19.5L12.5 14.5L18.5 14.5L5.5 3.5Z" className={className} />
);

const PlantIcon = ({ className }: { className?: string }) => (
   <PixelIcon d="M11 22H13V18H18V16H14V12H18V6H12V4H14V2H10V4H12V10H8V8H4V14H8V18H11V22Z" className={className} />
);

export const LandingPage: React.FC<LandingPageProps> = ({ onEnter }) => {
  return (
    <div className="absolute inset-0 z-50 bg-[#FFFBF4] text-[#1a1a1a] overflow-y-auto overflow-x-hidden font-sans selection:bg-purple-400 selection:text-white scroll-smooth custom-scrollbar">
      
      {/* --- HEADER --- */}
      <header className="fixed top-0 left-0 w-full p-6 md:px-12 flex justify-between items-center z-50 mix-blend-normal">
         {/* Logo / Initials */}
         <div className="w-10 h-10 bg-[#5B21B6] text-white flex items-center justify-center font-black text-sm border-2 border-transparent hover:bg-[#4C1D95] transition-colors cursor-pointer shadow-[4px_4px_0px_rgba(0,0,0,0.2)] font-display">
            PA
         </div>

         {/* Nav */}
         <nav className="hidden md:flex items-center gap-8">
            {['About', 'Archive', 'Speaking', 'Blogs', 'Contact'].map((item) => (
                <button key={item} className="text-xs font-bold uppercase tracking-widest text-[#5B21B6] hover:underline decoration-2 underline-offset-4 transition-all">
                    {item}
                </button>
            ))}
         </nav>
         
         {/* Mobile Menu Button */}
         <button className="md:hidden text-xs font-bold uppercase border-2 border-[#5B21B6] text-[#5B21B6] px-3 py-1 rounded-sm">
            Menu
         </button>
      </header>

      {/* --- HERO SECTION --- */}
      <section className="relative min-h-screen flex flex-col justify-center items-center overflow-hidden pt-10">
         
         {/* Background Grid */}
         <div className="absolute inset-0 pointer-events-none opacity-[0.05]" 
              style={{ backgroundImage: 'linear-gradient(#5B21B6 1px, transparent 1px), linear-gradient(90deg, #5B21B6 1px, transparent 1px)', backgroundSize: '40px 40px' }} 
         />

         {/* Main Content */}
         <div className="relative z-10 text-center w-full max-w-[1400px] mx-auto px-4">
            <ScrollReveal>
                 <div className="flex flex-col items-center mb-4">
                    <h3 className="text-[#5B21B6] font-black text-sm md:text-xl uppercase tracking-[0.2em] mb-2 font-display">
                        PULSE ANIM
                    </h3>
                    <h3 className="text-[#8B5CF6] font-black text-sm md:text-xl uppercase tracking-[0.2em] font-display">
                        PRESENTS
                    </h3>
                 </div>
            </ScrollReveal>

            <ScrollReveal delay={100}>
                <div className="relative flex flex-col items-center justify-center py-10 md:py-20">
                    
                    {/* Soft Glow Background */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-[#E9D5FF] opacity-40 blur-[100px] rounded-full pointer-events-none"></div>

                    {/* Floating Icons */}
                    <div className="absolute left-[5%] top-[10%] animate-bounce duration-[3500ms]">
                        <CursorIcon className="w-12 h-12 md:w-16 md:h-16 rotate-[-15deg]" />
                    </div>
                    <div className="absolute right-[10%] top-[20%] animate-bounce duration-[4500ms] delay-100">
                        <BulbIcon className="w-10 h-10 md:w-14 md:h-14 rotate-[10deg]" />
                    </div>
                    <div className="absolute left-[15%] bottom-[10%] animate-bounce duration-[4000ms] delay-200">
                        <PlantIcon className="w-10 h-10 md:w-14 md:h-14 rotate-[-5deg]" />
                    </div>
                    <div className="absolute right-[5%] bottom-[20%] animate-bounce duration-[3000ms] delay-300">
                        <TrophyIcon className="w-10 h-10 md:w-14 md:h-14 rotate-[5deg]" />
                    </div>

                    {/* --- TITLE COMPOSITION --- */}
                    <div className="relative z-10 font-display">
                        {/* Orbit Ring (SVG) */}
                        <div className="absolute top-[35%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[130%] h-[150%] pointer-events-none z-20 opacity-80 hidden md:block">
                            <svg viewBox="0 0 400 150" className="w-full h-full overflow-visible">
                                <ellipse cx="200" cy="75" rx="190" ry="40" fill="none" stroke="#7C3AED" strokeWidth="2" transform="rotate(-5 200 75)" />
                            </svg>
                        </div>

                        {/* Line 1: CREATIVE */}
                        <h1 className="relative block text-[60px] sm:text-[90px] md:text-[150px] lg:text-[180px] font-black leading-[0.85] tracking-tighter cursor-default select-none">
                             {/* Hard Shadow Layer */}
                             <span className="absolute inset-0 text-[#5B21B6] translate-x-[4px] translate-y-[4px] md:translate-x-[8px] md:translate-y-[8px]" aria-hidden="true">
                                CREATIVE
                             </span>
                             {/* Gradient Fill Layer with Stroke simulated via Text Shadow or WebkitStroke */}
                             <span className="relative block text-transparent bg-clip-text bg-gradient-to-b from-[#FFFFFF] to-[#D8B4FE] [-webkit-text-stroke:2px_#5B21B6] md:[-webkit-text-stroke:3px_#5B21B6]">
                                CREATIVE
                             </span>
                        </h1>

                        {/* Line 2: DEVELOPER */}
                        <h1 className="relative block text-[60px] sm:text-[90px] md:text-[150px] lg:text-[180px] font-black leading-[0.85] tracking-tighter cursor-default select-none mt-2 md:mt-4">
                             <span className="absolute inset-0 text-[#5B21B6] translate-x-[4px] translate-y-[4px] md:translate-x-[8px] md:translate-y-[8px]" aria-hidden="true">
                                DEVELOPER
                             </span>
                             <span className="relative block text-transparent bg-clip-text bg-gradient-to-b from-[#FFFFFF] to-[#D8B4FE] [-webkit-text-stroke:2px_#5B21B6] md:[-webkit-text-stroke:3px_#5B21B6]">
                                DEVELOPER
                             </span>
                        </h1>
                    </div>
                    
                    {/* Tag */}
                    <div className="absolute right-[5%] top-[0%] md:right-[20%] md:-top-4 rotate-[12deg] bg-[#FFF] border-2 border-[#5B21B6] px-3 py-1 shadow-[4px_4px_0_#5B21B6] pointer-events-none z-30 font-display">
                        <span className="text-xs font-black uppercase text-[#5B21B6]">EST. 2025</span>
                    </div>
                </div>
            </ScrollReveal>

            <ScrollReveal delay={200}>
                <p className="mt-8 text-base md:text-xl text-[#4C1D95] font-bold max-w-2xl mx-auto leading-relaxed">
                   Crafting immersive digital experiences with code, design, and artificial intelligence.
                </p>
            </ScrollReveal>

            <ScrollReveal delay={300}>
                <div className="mt-12 flex flex-col md:flex-row items-center justify-center gap-6">
                     <button 
                        onClick={onEnter}
                        className="group relative px-8 py-4 bg-[#5B21B6] text-white border-2 border-[#5B21B6] shadow-[6px_6px_0_#A78BFA] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[4px_4px_0_#A78BFA] active:translate-x-[6px] active:translate-y-[6px] active:shadow-none transition-all font-display"
                    >
                        <div className="flex items-center gap-3 font-bold tracking-widest uppercase text-sm">
                            <span>View Projects</span>
                            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                        </div>
                    </button>
                    
                    <button className="px-8 py-4 bg-white text-[#5B21B6] border-2 border-[#5B21B6] shadow-[6px_6px_0_#DDD6FE] hover:shadow-[6px_6px_0_#C4B5FD] hover:-translate-y-1 transition-all font-bold uppercase text-sm tracking-widest font-display">
                        Get in Touch
                    </button>
                </div>
            </ScrollReveal>
         </div>

         <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-[#5B21B6]/50 flex flex-col items-center gap-2">
            <span className="text-[10px] uppercase tracking-widest font-bold">Scroll</span>
            <ChevronDown size={20} className="animate-bounce" />
        </div>
      </section>

      {/* --- MANIFESTO SECTION --- */}
      <section className="py-24 px-6 md:px-24 border-y-2 border-[#5B21B6] bg-white">
         <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
             <ScrollReveal>
                 <div className="relative font-display">
                     <div className="absolute -top-8 -left-8 w-16 h-16 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl"></div>
                     <div className="absolute -bottom-8 -right-8 w-24 h-24 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl"></div>
                     <h3 className="text-4xl md:text-6xl font-black leading-tight relative z-10 text-[#1a1a1a]">
                         BRIDGING <br/>
                         <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-600">LOGIC</span> & 
                         <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600"> MAGIC</span>
                     </h3>
                 </div>
             </ScrollReveal>
             
             <ScrollReveal delay={100}>
                 <div className="space-y-6 text-lg font-medium text-gray-700">
                     <p>
                         We build digital products that feel alive. By combining rigorous engineering with fluid motion and generative aesthetics, we turn static interfaces into living ecosystems.
                     </p>
                     <div className="grid grid-cols-2 gap-4 mt-8">
                         <div className="p-4 border-2 border-[#5B21B6] bg-[#FFF] shadow-[4px_4px_0_#5B21B6]">
                             <Box className="mb-2 text-[#5B21B6]" />
                             <h4 className="font-bold text-[#5B21B6]">Creative Tech</h4>
                         </div>
                         <div className="p-4 border-2 border-[#5B21B6] bg-[#FFF] shadow-[4px_4px_0_#5B21B6]">
                             <Code className="mb-2 text-[#5B21B6]" />
                             <h4 className="font-bold text-[#5B21B6]">Frontend Arch</h4>
                         </div>
                     </div>
                 </div>
             </ScrollReveal>
         </div>
      </section>

      {/* --- INFINITE MENU SECTION --- */}
      <section className="relative h-[90vh] w-full bg-[#FFFBF4] border-b-2 border-[#5B21B6] overflow-hidden">
         <div className="absolute top-6 left-6 z-20 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/20 text-white text-xs font-mono uppercase tracking-widest">
            Featured Work • Drag to Explore
         </div>
         <div className="absolute inset-0">
            <InfiniteMenu items={menuItems} />
         </div>
      </section>

      {/* --- PROJECTS LIST --- */}
      <section className="py-32 px-6 md:px-24 bg-[#FFFBF4] relative overflow-hidden">
          <div className="max-w-5xl mx-auto">
              <ScrollReveal>
                  <div className="flex items-center justify-between mb-20 font-display">
                      <h2 className="text-5xl md:text-7xl font-black uppercase text-[#1a1a1a]">
                        Selected Works
                      </h2>
                      {/* Fix: Replaced undefined ArrowDownRightIcon with ArrowDownRight */}
                      <ArrowDownRight className="w-12 h-12 md:w-20 md:h-20 text-[#5B21B6] hidden md:block" />
                  </div>
              </ScrollReveal>

              <div className="space-y-8">
                  {[
                    { title: 'PulseAnim', cat: 'Audio Visualizer', icon: Music, color: 'bg-purple-100' },
                    { title: 'VibeSync', cat: 'WebGL Experience', icon: Globe, color: 'bg-blue-100' },
                    { title: 'Neon UI', cat: 'Interface Kit', icon: Monitor, color: 'bg-pink-100' }
                  ].map((project, i) => (
                      <ScrollReveal key={i} delay={i * 100}>
                          <div onClick={onEnter} className="group relative cursor-pointer bg-white border-2 border-[#5B21B6] p-8 shadow-[8px_8px_0_#DDD6FE] hover:shadow-[8px_8px_0_#5B21B6] hover:-translate-y-1 transition-all duration-300 flex flex-col md:flex-row md:items-center justify-between gap-6">
                                <div className="flex items-center gap-6">
                                    <div className={`p-4 border-2 border-[#5B21B6] ${project.color} shadow-[4px_4px_0_#5B21B6]`}>
                                        <project.icon size={24} className="text-[#5B21B6]" />
                                    </div>
                                    <div>
                                        <h3 className="text-2xl md:text-3xl font-black uppercase text-[#1a1a1a] font-display">{project.title}</h3>
                                        <p className="font-mono text-xs text-gray-500 uppercase tracking-widest mt-1">{project.cat}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <span className="font-bold text-sm uppercase text-[#5B21B6]">View Project</span>
                                    <div className="bg-[#5B21B6] text-white p-2 rounded-full">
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
      <footer className="bg-[#050505] text-[#FDF9F3] py-20 px-6 md:px-12 border-t-2 border-[#5B21B6]">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start gap-12">
              <div className="space-y-6">
                  <h2 className="text-4xl font-black uppercase leading-none font-display">
                      Let's build <br/> something <span className="text-[#A78BFA]">iconic</span>.
                  </h2>
                  <button className="group flex items-center gap-3 px-6 py-3 bg-white text-black font-bold uppercase tracking-widest hover:bg-[#A78BFA] transition-colors">
                      <Mail size={18} />
                      <span>Get in touch</span>
                  </button>
              </div>

              <div className="grid grid-cols-2 gap-12 text-sm font-mono text-gray-400">
                  <div className="space-y-4">
                      <h4 className="text-white font-bold uppercase tracking-widest border-b border-gray-800 pb-2">Socials</h4>
                      <a href="#" className="block hover:text-[#A78BFA] hover:translate-x-2 transition-transform">LinkedIn</a>
                      <a href="#" className="block hover:text-[#A78BFA] hover:translate-x-2 transition-transform">Twitter / X</a>
                      <a href="#" className="block hover:text-[#A78BFA] hover:translate-x-2 transition-transform">GitHub</a>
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
              <p>© 2025 PulseAnim. All rights reserved.</p>
              <p>Designed with <span className="text-red-500">♥</span> & Pixel Dust</p>
          </div>
      </footer>

    </div>
  );
};
