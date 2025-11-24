
import React, { useEffect, useRef, useState, ReactNode, useMemo } from 'react';
import { ArrowRight, ArrowUpRight, Mail, Music, Globe, Monitor, ChevronDown, ArrowDownRight } from 'lucide-react';
import InfiniteMenu from './InfiniteMenu';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { MeshTransmissionMaterial, Float, Environment, PerspectiveCamera, MeshDistortMaterial, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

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
      className={`transition-all duration-1000 transform ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`} 
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
};

// --- Artistic 3D Background Component ---
const ArtisticBackground: React.FC<{ scrollRef: React.MutableRefObject<number> }> = ({ scrollRef }) => {
  const groupRef = useRef<THREE.Group>(null);
  const nucleusRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const { viewport } = useThree();
  
  // Smooth scroll tracking
  const smoothScroll = useRef(0);

  useFrame((state, delta) => {
    // Smooth dampening for scroll value
    smoothScroll.current = THREE.MathUtils.damp(smoothScroll.current, scrollRef.current, 4, delta);
    const scroll = smoothScroll.current;
    const t = state.clock.elapsedTime;

    if (groupRef.current) {
        // Continuous Path Interpolation
        // Define key states based on scroll percentages
        const states = [
            // State 0: Hero (Center)
            { t: 0, x: 0, y: 0, z: 0, s: 1.1, rx: 0, ry: 0 },
            // State 1: Manifesto (Right, slightly back)
            { t: 0.3, x: viewport.width * 0.25, y: -1, z: -3, s: 0.8, rx: 0.5, ry: 1 },
            
            // State 2: Projects (Previously State 3 settings, but moved earlier due to section swap)
            // Move left and closer for text readability
            { t: 0.6, x: -viewport.width * 0.25, y: -1.5, z: -2, s: 0.7, rx: 2.0, ry: 3.5 },

            // State 3: Infinite Menu (Previously State 2 settings, but moved later)
            // Hide/Shrink to avoid overlapping the 3D Menu
            { t: 0.85, x: -viewport.width * 0.3, y: 3, z: -8, s: 0.3, rx: 1.5, ry: 2.5 },
            
            // State 4: Footer (Center Bottom)
            { t: 1.0, x: 0, y: -2, z: -4, s: 0.6, rx: 2.5, ry: 4.5 }
        ];

        let target = states[0];
        
        // Find interpolation segment
        for (let i = 0; i < states.length - 1; i++) {
            if (scroll >= states[i].t && scroll <= states[i + 1].t) {
                const s1 = states[i];
                const s2 = states[i + 1];
                const factor = (scroll - s1.t) / (s2.t - s1.t);
                // Cubic ease in-out
                const ease = factor < 0.5 ? 4 * factor * factor * factor : 1 - Math.pow(-2 * factor + 2, 3) / 2;

                target = {
                    t: scroll,
                    x: THREE.MathUtils.lerp(s1.x, s2.x, ease),
                    y: THREE.MathUtils.lerp(s1.y, s2.y, ease),
                    z: THREE.MathUtils.lerp(s1.z, s2.z, ease),
                    s: THREE.MathUtils.lerp(s1.s, s2.s, ease),
                    rx: THREE.MathUtils.lerp(s1.rx, s2.rx, ease),
                    ry: THREE.MathUtils.lerp(s1.ry, s2.ry, ease),
                };
                break;
            } else if (scroll > states[states.length - 1].t) {
                target = states[states.length - 1];
            }
        }

        // Apply smooth movement
        groupRef.current.position.set(target.x, target.y, target.z);
        groupRef.current.scale.setScalar(target.s);
        groupRef.current.rotation.x = target.rx + Math.sin(t * 0.1) * 0.1;
        groupRef.current.rotation.y = target.ry + t * 0.05;
    }

    // Nucleus: Pulse & Organic Movement
    if (nucleusRef.current) {
        const pulse = 1 + Math.sin(t * 1.5) * 0.05 + scroll * 0.2; // Pulse harder when scrolling
        nucleusRef.current.scale.setScalar(pulse);
        nucleusRef.current.rotation.x = t * 0.2;
        nucleusRef.current.rotation.y = t * 0.3;
    }

    // Ring 1 (Inner): Fast Spin & Scroll Reactivity
    if (ring1Ref.current) {
        ring1Ref.current.rotation.x = t * 0.5 + scroll * 10; // Spin fast on scroll
        ring1Ref.current.rotation.z = Math.sin(t * 0.5) * 0.5;
    }

    // Ring 2 (Glass): Slow Rotation
    if (ring2Ref.current) {
        ring2Ref.current.rotation.y = t * 0.1 + scroll * 2;
        ring2Ref.current.rotation.x = Math.cos(t * 0.2) * 0.3; 
    }

    // Ring 3 (Outer): Counter-rotation
    if (ring3Ref.current) {
        ring3Ref.current.rotation.z = -t * 0.1 + scroll * 3;
        ring3Ref.current.rotation.x = t * 0.1;
    }
  });

  return (
    <group ref={groupRef}>
        <Float speed={2} rotationIntensity={0.2} floatIntensity={0.4}>
            
            {/* Nucleus */}
            <mesh ref={nucleusRef}>
                <sphereGeometry args={[1.4, 64, 64]} />
                <meshPhysicalMaterial 
                    color="#6D28D9" 
                    envMapIntensity={2.5} 
                    clearcoat={1} 
                    clearcoatRoughness={0} 
                    metalness={0.8} 
                    roughness={0.1}
                />
            </mesh>

            {/* Ring 1 */}
            <mesh ref={ring1Ref}>
                <torusGeometry args={[2.4, 0.04, 16, 100]} />
                <meshStandardMaterial 
                    color="#FBBF24" 
                    metalness={1} 
                    roughness={0.2} 
                    emissive="#D97706"
                    emissiveIntensity={0.5}
                />
            </mesh>

            {/* Ring 2: Glass */}
            <mesh ref={ring2Ref}>
                <torusGeometry args={[3.8, 0.7, 64, 100]} />
                <MeshTransmissionMaterial 
                    backside
                    samples={6}
                    thickness={2}
                    chromaticAberration={0.5}
                    anisotropy={0.5}
                    distortion={0.4}
                    distortionScale={0.5}
                    temporalDistortion={0.1}
                    iridescence={1}
                    iridescenceIOR={1.4}
                    roughness={0.1}
                    color="#ffffff" 
                    toneMapped={false}
                />
            </mesh>
            
            {/* Ring 3: Wireframe */}
            <mesh ref={ring3Ref}>
                <torusKnotGeometry args={[5.5, 0.08, 150, 20, 2, 3]} />
                <meshStandardMaterial 
                    color="#A78BFA" 
                    wireframe 
                    transparent 
                    opacity={0.15} 
                    blending={THREE.AdditiveBlending}
                />
            </mesh>

        </Float>
        
        {/* Particles */}
        <group scale={[1.5, 1.5, 1.5]}>
            <Sparkles count={80} scale={15} size={4} speed={0.4} opacity={0.5} color="#C4B5FD" />
        </group>
    </group>
  );
};

// Custom SVG Icons
const PixelIcon = ({ d, className }: { d: string, className?: string }) => (
  <svg viewBox="0 0 24 24" fill="white" stroke="#5B21B6" strokeWidth="1.5" strokeLinecap="square" strokeLinejoin="miter" className={className} xmlns="http://www.w3.org/2000/svg">
    <path d={d} />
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

const PixelBoxIcon = ({ className }: { className?: string }) => (
    <PixelIcon d="M2 12V4H22V12H21V20H3V12H2ZM4 10H20V6H4V10ZM5 18H19V12H5V18ZM7 14H17V16H7V14Z" className={className} />
);

const PixelCodeIcon = ({ className }: { className?: string }) => (
    <PixelIcon d="M2 4H22V20H2V4ZM4 6V18H20V6H4ZM6 8H12V10H6V8ZM6 12H16V14H6V12ZM6 15H10V17H6V15Z" className={className} />
);

const HeartIcon = ({ className }: { className?: string }) => (
  <PixelIcon d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" className={className} />
);

const ZapIcon = ({ className }: { className?: string }) => (
  <PixelIcon d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" className={className} />
);

const StarIcon = ({ className }: { className?: string }) => (
    <PixelIcon d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" className={className} />
);

const SmileIcon = ({ className }: { className?: string }) => (
    <PixelIcon d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z" className={className} />
);


export const LandingPage: React.FC<LandingPageProps> = ({ onEnter }) => {
  const titleRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<number>(0);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    // Normalize scroll progress (0 to 1)
    scrollRef.current = scrollTop / (scrollHeight - clientHeight);
  };

  // Mouse move effect for 3D tilt on Title
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!titleRef.current) return;
      
      const { clientX, clientY } = e;
      const { innerWidth, innerHeight } = window;
      
      // Normalize coordinates (-1 to 1)
      const xPos = (clientX / innerWidth - 0.5) * 2;
      const yPos = (clientY / innerHeight - 0.5) * 2;
      
      // Calculate rotation (max 15 degrees)
      const rotateX = -yPos * 15; 
      const rotateY = xPos * 15;
      
      titleRef.current.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);
  
  // Clean 3D Extrusion Style - White text with Purple Shadow/Stroke
  const shadowColor = '#8B5CF6'; 
  const title3DStyle: React.CSSProperties = {
    color: '#FFFFFF',
    WebkitTextStroke: `3px ${shadowColor}`, 
    paintOrder: 'stroke fill', 
    textShadow: `
      1px 1px 0 ${shadowColor},
      2px 2px 0 ${shadowColor},
      3px 3px 0 ${shadowColor},
      4px 4px 0 ${shadowColor},
      5px 5px 0 ${shadowColor},
      6px 6px 0 ${shadowColor},
      7px 7px 0 ${shadowColor},
      8px 8px 0 ${shadowColor},
      9px 9px 0 ${shadowColor},
      10px 10px 0 ${shadowColor},
      11px 11px 0 ${shadowColor},
      12px 12px 0 ${shadowColor},
      0 20px 30px rgba(139, 92, 246, 0.3)
    `
  };

  return (
    <div className="absolute inset-0 z-50 overflow-y-auto overflow-x-hidden font-sans selection:bg-purple-400 selection:text-white scroll-smooth custom-scrollbar bg-[#FFFBF4]" onScroll={handleScroll}>
      
      {/* --- BACKGROUND ARTISTIC CANVAS --- */}
      {/* Z-Index 0: Background Layer. pointer-events-none ensures it doesn't block scroll. */}
      <div className="fixed inset-0 z-0 pointer-events-none">
          <Canvas gl={{ antialias: true, alpha: true }}>
              <PerspectiveCamera makeDefault position={[0, 0, 10]} fov={50} />
              <ambientLight intensity={0.5} />
              <pointLight position={[10, 10, 10]} intensity={1} color="#A78BFA" />
              <pointLight position={[-10, -10, -10]} intensity={1} color="#C4B5FD" />
              
              <Environment preset="studio" />

              <ArtisticBackground scrollRef={scrollRef} />
          </Canvas>
      </div>

      {/* Styles for Orbit/Float Animations */}
      <style>{`
        @keyframes float-gentle {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-15px); }
        }
        @keyframes orbit-cw {
          0% { transform: rotate(0deg) translateX(var(--orbit-radius)) rotate(0deg); }
          100% { transform: rotate(360deg) translateX(var(--orbit-radius)) rotate(-360deg); }
        }
        @keyframes orbit-ccw {
          0% { transform: rotate(0deg) translateX(var(--orbit-radius)) rotate(0deg); }
          100% { transform: rotate(-360deg) translateX(var(--orbit-radius)) rotate(360deg); }
        }
        .animate-float-gentle {
            animation: float-gentle 6s ease-in-out infinite;
        }
        .orbit-container {
            position: absolute;
            top: 50%;
            left: 50%;
            width: 0;
            height: 0;
            pointer-events: none;
        }
      `}</style>

      {/* --- HEADER --- */}
      <header className="fixed top-0 left-0 w-full p-6 md:px-12 flex justify-between items-center z-50 mix-blend-normal pointer-events-none">
         {/* Logo / Initials */}
         <div className="pointer-events-auto w-10 h-10 bg-[#5B21B6] text-white flex items-center justify-center font-black text-sm border-2 border-transparent hover:bg-[#4C1D95] transition-colors cursor-pointer shadow-[4px_4px_0px_rgba(0,0,0,0.2)] font-display">
            PA
         </div>

         {/* Nav */}
         <nav className="hidden md:flex items-center gap-8 pointer-events-auto bg-[#FFFBF4]/80 backdrop-blur-sm px-6 py-2 border-2 border-[#5B21B6] shadow-[4px_4px_0_#5B21B6]">
            {['About', 'Archive', 'Speaking', 'Blogs', 'Contact'].map((item) => (
                <button key={item} className="text-xs font-bold uppercase tracking-widest text-[#5B21B6] hover:bg-[#5B21B6] hover:text-white px-2 py-1 transition-all">
                    {item}
                </button>
            ))}
         </nav>
         
         {/* Mobile Menu Button */}
         <button className="pointer-events-auto md:hidden text-xs font-bold uppercase border-2 border-[#5B21B6] bg-[#FFFBF4] text-[#5B21B6] px-3 py-1 shadow-[4px_4px_0_#5B21B6]">
            Menu
         </button>
      </header>

      {/* --- HERO SECTION --- */}
      {/* Relative z-10 ensures content is above the background canvas */}
      <section className="relative min-h-screen flex flex-col justify-center items-center overflow-hidden pt-10 z-10 bg-transparent">
         
         {/* Main Content */}
         <div className="relative z-40 text-center w-full max-w-[1400px] mx-auto px-4">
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
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60%] h-[60%] bg-[#E9D5FF] opacity-30 blur-[80px] rounded-full pointer-events-none"></div>

                    {/* --- TITLE COMPOSITION (INTERACTIVE & ANIMATED) --- */}
                    <div 
                        ref={titleRef}
                        className="relative z-10 font-display text-center transition-transform duration-100 ease-out will-change-transform"
                        style={{ transformStyle: 'preserve-3d' }}
                    >
                        {/* Gravitating Orbiters */}
                        <div className="orbit-container" style={{ transform: 'translateZ(-50px)' }}>
                             
                             {/* Ring 1 - Cursor */}
                             <div className="absolute" style={{ '--orbit-radius': '280px', animation: 'orbit-cw 20s linear infinite' } as React.CSSProperties}>
                                <CursorIcon className="w-12 h-12 -rotate-12 animate-pulse" />
                             </div>

                             {/* Ring 2 - Heart */}
                             <div className="absolute" style={{ '--orbit-radius': '320px', animation: 'orbit-ccw 25s linear infinite', animationDelay: '-5s' } as React.CSSProperties}>
                                <HeartIcon className="w-10 h-10" />
                             </div>

                             {/* Ring 3 - Zap */}
                             <div className="absolute" style={{ '--orbit-radius': '240px', animation: 'orbit-cw 18s linear infinite', animationDelay: '-10s' } as React.CSSProperties}>
                                <ZapIcon className="w-8 h-8" />
                             </div>

                             {/* Ring 4 - Star */}
                             <div className="absolute" style={{ '--orbit-radius': '380px', animation: 'orbit-ccw 30s linear infinite', animationDelay: '-2s' } as React.CSSProperties}>
                                <StarIcon className="w-14 h-14" />
                             </div>
                             
                             {/* Ring 5 - Bulb */}
                             <div className="absolute" style={{ '--orbit-radius': '350px', animation: 'orbit-cw 28s linear infinite', animationDelay: '-15s' } as React.CSSProperties}>
                                <BulbIcon className="w-10 h-10" />
                             </div>
                             
                             {/* Ring 6 - Smile */}
                             <div className="absolute" style={{ '--orbit-radius': '260px', animation: 'orbit-ccw 22s linear infinite', animationDelay: '-8s' } as React.CSSProperties}>
                                <SmileIcon className="w-12 h-12" />
                             </div>
                        </div>

                        {/* Floating Text Wrapper */}
                        <div className="animate-float-gentle">
                            {/* Line 1: CREATIVE */}
                            <h1 style={title3DStyle} className="text-[60px] sm:text-[90px] md:text-[150px] lg:text-[180px] font-black leading-[0.85] tracking-tight cursor-default select-none relative z-20">
                                CREATIVE
                            </h1>

                            {/* Line 2: DEVELOPER */}
                            <h1 style={title3DStyle} className="text-[60px] sm:text-[90px] md:text-[150px] lg:text-[180px] font-black leading-[0.85] tracking-tight cursor-default select-none mt-2 md:mt-4 relative z-20">
                                DEVELOPER
                            </h1>
                        </div>
                    </div>
                    
                    {/* Tag */}
                    <div className="absolute right-[5%] top-[0%] md:right-[20%] md:-top-4 rotate-[12deg] bg-[#FFF] border-2 border-[#5B21B6] px-3 py-1 shadow-[4px_4px_0_#5B21B6] pointer-events-none z-30 font-display animate-float-gentle" style={{ animationDelay: '1s' }}>
                        <span className="text-xs font-black uppercase text-[#5B21B6]">EST. 2025</span>
                    </div>
                </div>
            </ScrollReveal>

            <ScrollReveal delay={200}>
                <p className="mt-8 text-base md:text-xl text-[#4C1D95] font-bold max-w-2xl mx-auto leading-relaxed backdrop-blur-sm bg-white/30 rounded-xl p-4 border border-white/50 relative z-40">
                   Crafting immersive digital experiences with code, design, and artificial intelligence.
                </p>
            </ScrollReveal>

            <ScrollReveal delay={300}>
                <div className="mt-12 flex flex-col md:flex-row items-center justify-center gap-6 relative z-40">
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

         <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-[#5B21B6]/50 flex flex-col items-center gap-2 z-40">
            <span className="text-[10px] uppercase tracking-widest font-bold">Scroll</span>
            <ChevronDown size={20} className="animate-bounce" />
        </div>
      </section>

      {/* --- MANIFESTO SECTION --- */}
      <section className="py-24 px-6 md:px-24 relative z-10 bg-transparent">
         <PlantIcon className="absolute top-10 left-10 w-16 h-16 opacity-10 rotate-12" />

         <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
             <ScrollReveal>
                 <div className="relative font-display z-40">
                     <h3 className="text-4xl md:text-6xl font-black leading-tight relative z-10 text-[#1a1a1a]">
                         BRIDGING <br/>
                         <span className="text-[#5B21B6] drop-shadow-[2px_2px_0_#C4B5FD]">LOGIC</span> & 
                         <span className="text-[#5B21B6] drop-shadow-[2px_2px_0_#C4B5FD]"> MAGIC</span>
                     </h3>
                 </div>
             </ScrollReveal>
             
             <ScrollReveal delay={100}>
                 {/* Added higher z-index and stronger backdrop blur to ensure text readability over 3D model */}
                 <div className="relative z-40 space-y-6 text-lg font-medium text-gray-700 bg-white/70 backdrop-blur-lg p-8 rounded-xl border border-white/40 shadow-xl">
                     <p className="font-mono text-sm md:text-base leading-relaxed text-[#4C1D95]">
                         We build digital products that feel alive. By combining rigorous engineering with fluid motion and generative aesthetics, we turn static interfaces into living ecosystems.
                     </p>
                     <div className="grid grid-cols-2 gap-6 mt-8">
                         <div className="group p-6 border-2 border-[#5B21B6] bg-white shadow-[6px_6px_0_#5B21B6] hover:-translate-y-1 transition-transform">
                             <PixelBoxIcon className="w-8 h-8 mb-4 text-[#5B21B6]" />
                             <h4 className="font-black uppercase tracking-wider text-[#5B21B6] text-sm">Creative Tech</h4>
                         </div>
                         <div className="group p-6 border-2 border-[#5B21B6] bg-white shadow-[6px_6px_0_#5B21B6] hover:-translate-y-1 transition-transform">
                             <PixelCodeIcon className="w-8 h-8 mb-4 text-[#5B21B6]" />
                             <h4 className="font-black uppercase tracking-wider text-[#5B21B6] text-sm">Frontend Arch</h4>
                         </div>
                     </div>
                 </div>
             </ScrollReveal>
         </div>
      </section>

      {/* --- PROJECTS LIST --- */}
      <section className="py-32 px-6 md:px-24 bg-transparent relative overflow-hidden z-10">
          <div className="max-w-5xl mx-auto relative z-40">
              <ScrollReveal>
                  <div className="flex items-center justify-between mb-20 font-display">
                      <h2 className="text-5xl md:text-7xl font-black uppercase text-[#1a1a1a] drop-shadow-[4px_4px_0_#DDD6FE]">
                        Selected Works
                      </h2>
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
                          <div onClick={onEnter} className="group relative cursor-pointer bg-white/90 backdrop-blur-sm border-2 border-[#5B21B6] p-8 shadow-[8px_8px_0_#DDD6FE] hover:shadow-[8px_8px_0_#5B21B6] hover:-translate-y-1 transition-all duration-300 flex flex-col md:flex-row md:items-center justify-between gap-6">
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
                                    <div className="bg-[#5B21B6] text-white p-2 border-2 border-[#5B21B6] hover:bg-white hover:text-[#5B21B6] transition-colors">
                                        <ArrowUpRight size={20} />
                                    </div>
                                </div>
                          </div>
                      </ScrollReveal>
                  ))}
              </div>
          </div>
      </section>

      {/* --- INFINITE MENU SECTION --- */}
      <section className="relative h-[90vh] w-full bg-transparent overflow-hidden z-10">
         {/* Background Grid */}
         <div className="absolute inset-0 pointer-events-none opacity-[0.05]" 
              style={{ backgroundImage: 'linear-gradient(#5B21B6 1px, transparent 1px), linear-gradient(90deg, #5B21B6 1px, transparent 1px)', backgroundSize: '40px 40px' }} 
         />

         <div className="absolute top-6 left-6 z-20 bg-white px-4 py-2 border-2 border-[#5B21B6] shadow-[4px_4px_0_#5B21B6] text-[#5B21B6] text-xs font-black uppercase tracking-widest">
            Featured Work • Drag to Explore
         </div>
         <div className="absolute inset-0 z-30">
            <InfiniteMenu items={menuItems} />
         </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="bg-[#050505] text-[#FDF9F3] py-20 px-6 md:px-12 relative z-20">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start gap-12 relative z-40">
              <div className="space-y-6">
                  <h2 className="text-4xl font-black uppercase leading-none font-display">
                      Let's build <br/> something <span className="text-[#A78BFA]">iconic</span>.
                  </h2>
                  <button className="group flex items-center gap-3 px-6 py-3 bg-white text-black font-bold uppercase tracking-widest hover:bg-[#A78BFA] border-2 border-transparent hover:border-white transition-all">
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
          
          <div className="max-w-7xl mx-auto mt-20 pt-8 border-t border-gray-900 flex flex-col md:flex-row justify-between items-center text-xs font-mono text-gray-600 relative z-40">
              <p>© 2025 PulseAnim. All rights reserved.</p>
              <p>Designed with <span className="text-red-500">♥</span> & Pixel Dust</p>
          </div>
      </footer>

    </div>
  );
};
