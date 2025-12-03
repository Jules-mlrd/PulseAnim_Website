import React, { useEffect, useRef, useState, ReactNode, useMemo } from 'react';
import { ArrowRight, ArrowUpRight, Mail, Music, Globe, Monitor, ChevronDown, ArrowDownRight, Layers, Cpu, Code, Zap } from 'lucide-react';
import InfiniteMenu from './InfiniteMenu';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { MeshTransmissionMaterial, Float, Environment, PerspectiveCamera, MeshDistortMaterial, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

const menuItems = [
  {
    image: 'https://picsum.photos/300/300?grayscale',
    link: '#',
    title: 'Audio Viz',
    description: 'Analyse fréquentielle en temps réel'
  },
  {
    image: 'https://picsum.photos/400/400?grayscale',
    link: '#',
    title: '3D Shaders',
    description: 'Expérimentations WebGL & effets procéduraux'
  },
  {
    image: 'https://picsum.photos/500/500?grayscale',
    link: '#',
    title: 'UI Design',
    description: 'Interfaces fluides, animées et responsive'
  },
  {
    image: 'https://picsum.photos/600/600?grayscale',
    link: '#',
    title: 'Gen AI',
    description: 'Intégration LLM & outils créatifs intelligents'
  },
  {
    image: 'https://picsum.photos/301/301?grayscale',
    link: '#',
    title: 'PulseAnim',
    description: 'Réactivité Audio Avancée'
  },
  {
    image: 'https://picsum.photos/401/401?grayscale',
    link: '#',
    title: 'Fluid Sim',
    description: 'Simulation Physique en Temps Réel'
  },
  {
    image: 'https://picsum.photos/501/501?grayscale',
    link: '#',
    title: 'Dashboard',
    description: 'Data Visualization Interactive'
  },
  {
    image: 'https://picsum.photos/601/601?grayscale',
    link: '#',
    title: 'Neural Net',
    description: 'Visualisation de Réseaux'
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
    // Manual dampening instead of MathUtils.damp to avoid potential errors
    const dampSpeed = 4 * delta;
    smoothScroll.current = THREE.MathUtils.lerp(smoothScroll.current, scrollRef.current, dampSpeed);
    
    const scroll = smoothScroll.current;
    const t = state.clock.elapsedTime;

    if (groupRef.current) {
        // Continuous Path Interpolation
        const states = [
            { t: 0, x: 0, y: 0, z: 0, s: 1.1, rx: 0, ry: 0 },
            { t: 0.3, x: viewport.width * 0.25, y: -1, z: -3, s: 0.8, rx: 0.5, ry: 1 },
            { t: 0.6, x: -viewport.width * 0.25, y: -1.5, z: -2, s: 0.7, rx: 2.0, ry: 3.5 },
            { t: 0.85, x: -viewport.width * 0.3, y: 3, z: -8, s: 0.3, rx: 1.5, ry: 2.5 },
            { t: 1.0, x: 0, y: -2, z: -4, s: 0.6, rx: 2.5, ry: 4.5 }
        ];

        let target = states[0];
        
        for (let i = 0; i < states.length - 1; i++) {
            if (scroll >= states[i].t && scroll <= states[i + 1].t) {
                const s1 = states[i];
                const s2 = states[i + 1];
                const factor = (scroll - s1.t) / (s2.t - s1.t);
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

        groupRef.current.position.set(target.x, target.y, target.z);
        groupRef.current.scale.setScalar(target.s);
        groupRef.current.rotation.x = target.rx + Math.sin(t * 0.1) * 0.1;
        groupRef.current.rotation.y = target.ry + t * 0.05;
    }

    if (nucleusRef.current) {
        const pulse = 1 + Math.sin(t * 1.5) * 0.05 + scroll * 0.2; 
        nucleusRef.current.scale.setScalar(pulse);
        nucleusRef.current.rotation.x = t * 0.2;
        nucleusRef.current.rotation.y = t * 0.3;
    }

    if (ring1Ref.current) {
        ring1Ref.current.rotation.x = t * 0.5 + scroll * 10; 
        ring1Ref.current.rotation.z = Math.sin(t * 0.5) * 0.5;
    }

    if (ring2Ref.current) {
        ring2Ref.current.rotation.y = t * 0.1 + scroll * 2;
        ring2Ref.current.rotation.x = Math.cos(t * 0.2) * 0.3; 
    }

    if (ring3Ref.current) {
        ring3Ref.current.rotation.z = -t * 0.1 + scroll * 3;
        ring3Ref.current.rotation.x = t * 0.1;
    }
  });

  return (
    <group ref={groupRef}>
        <Float speed={2} rotationIntensity={0.2} floatIntensity={0.4}>
            
            <mesh ref={nucleusRef}>
                <sphereGeometry args={[1.4, 64, 64]} />
                <meshPhysicalMaterial 
                    color="#ffffff" 
                    emissive="#1a1a1a"
                    emissiveIntensity={0.1}
                    envMapIntensity={5} 
                    clearcoat={1} 
                    clearcoatRoughness={0} 
                    metalness={1} 
                    roughness={0}
                />
            </mesh>

            <mesh ref={ring1Ref}>
                <torusGeometry args={[2.4, 0.05, 32, 100]} />
                <meshPhysicalMaterial 
                    color="#d4d4d8" 
                    metalness={1} 
                    roughness={0.1} 
                    clearcoat={1}
                    envMapIntensity={4}
                    emissive="#52525b" 
                    emissiveIntensity={0.2}
                />
            </mesh>

            <mesh ref={ring2Ref}>
                <torusGeometry args={[3.8, 0.8, 64, 128]} />
                <MeshTransmissionMaterial 
                    backside
                    samples={4} 
                    resolution={512}
                    thickness={3}
                    chromaticAberration={0.06} 
                    anisotropy={0.1}
                    distortion={0.0}
                    distortionScale={0.0}
                    temporalDistortion={0.0}
                    iridescence={0.0}
                    roughness={0.0}
                    color="#ffffff"
                    toneMapped={false}
                />
            </mesh>
            
            <mesh ref={ring3Ref}>
                <torusKnotGeometry args={[5.5, 0.08, 128, 16, 2, 3]} />
                <meshStandardMaterial 
                    color="#e4e4e7" 
                    wireframe 
                    transparent 
                    opacity={0.15} 
                    blending={THREE.AdditiveBlending}
                    side={THREE.DoubleSide}
                />
            </mesh>

        </Float>
    </group>
  );
};

// Custom Icons
const PixelIcon = ({ d, className }: { d: string, className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" strokeLinejoin="miter" className={className} xmlns="http://www.w3.org/2000/svg">
    <path d={d} />
  </svg>
);

const PixelBoxIcon = ({ className }: { className?: string }) => (
    <PixelIcon d="M2 12V4H22V12H21V20H3V12H2ZM4 10H20V6H4V10ZM5 18H19V12H5V18ZM7 14H17V16H7V14Z" className={className} />
);

const PixelCodeIcon = ({ className }: { className?: string }) => (
    <PixelIcon d="M2 4H22V20H2V4ZM4 6V18H20V6H4ZM6 8H12V10H6V8ZM6 12H16V14H6V12ZM6 15H10V17H6V15Z" className={className} />
);

const PlantIcon = ({ className }: { className?: string }) => (
   <PixelIcon d="M11 22H13V18H18V16H14V12H18V6H12V4H14V2H10V4H12V10H8V8H4V14H8V18H11V22Z" className={className} />
);

export const LandingPage: React.FC = () => {
  const titleRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<number>(0);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    scrollRef.current = scrollTop / (scrollHeight - clientHeight);
  };

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!titleRef.current) return;
      
      const { clientX, clientY } = e;
      const { innerWidth, innerHeight } = window;
      
      const xPos = (clientX / innerWidth - 0.5) * 2;
      const yPos = (clientY / innerHeight - 0.5) * 2;
      
      const rotateX = -yPos * 15; 
      const rotateY = xPos * 15;
      
      titleRef.current.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className="absolute inset-0 z-50 overflow-y-auto overflow-x-hidden font-sans selection:bg-black selection:text-white scroll-smooth custom-scrollbar bg-transparent" onScroll={handleScroll}>
      
      <style>{`
        @keyframes float-gentle {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        .animate-float-gentle {
            animation: float-gentle 8s ease-in-out infinite;
        }
        
        .retro-heading {
            color: #FFFFFF;
            -webkit-text-stroke: 2px #000000;
            paint-order: stroke fill;
            filter: drop-shadow(4px 4px 0px #000000);
            font-weight: 900;
        }
        
        .retro-title {
            color: #FFFFFF;
            -webkit-text-stroke: 3px #000000;
            paint-order: stroke fill;
            filter: drop-shadow(8px 8px 0px #000000);
            font-weight: 900;
            font-family: 'Montserrat', sans-serif;
        }
        
        .retro-text-sm {
            color: #FFFFFF;
            -webkit-text-stroke: 1px #000000;
            paint-order: stroke fill;
            filter: drop-shadow(2px 2px 0px #000000);
            font-weight: 900;
            letter-spacing: 0.1em;
            text-transform: uppercase;
        }
      `}</style>

      {/* --- BACKGROUND CANVAS --- */}
      <div className="fixed inset-0 z-0 pointer-events-none">
          <Canvas gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}>
              <PerspectiveCamera makeDefault position={[0, 0, 10]} fov={50} />
              
              <ambientLight intensity={0.4} />
              <spotLight position={[10, 10, 10]} angle={0.2} penumbra={1} intensity={150} color="#e5e7eb" castShadow />
              <pointLight position={[-10, -10, -10]} intensity={5} color="#9ca3af" />
              <pointLight position={[0, 0, 5]} intensity={3} color="#f3f4f6" distance={10} />
              
              <Environment preset="studio" blur={1} /> 

              <ArtisticBackground scrollRef={scrollRef} />
          </Canvas>
      </div>

      {/* --- HEADER --- */}
      <header className="fixed top-0 left-0 w-full p-6 md:px-12 flex justify-between items-center z-50 mix-blend-normal pointer-events-auto md:pointer-events-none">
         <div onClick={() => scrollToSection('home')} className="pointer-events-auto w-12 h-12 bg-[#000000] text-white flex items-center justify-center font-black text-lg border-2 border-transparent hover:scale-105 transition-transform cursor-pointer shadow-[4px_4px_0px_rgba(255,255,255,0.5)] font-display">
            PA
         </div>

         <nav className="hidden md:flex items-center gap-8 pointer-events-auto bg-[#000000] px-8 py-3 border-2 border-[#ffffff] shadow-[4px_4px_0_#000000]">
            <button onClick={() => scrollToSection('about')} className="text-white hover:text-gray-300 transition-colors font-bold text-xs uppercase tracking-widest">
                About
            </button>
            <button onClick={() => scrollToSection('works')} className="text-white hover:text-gray-300 transition-colors font-bold text-xs uppercase tracking-widest">
                Work
            </button>
            <button onClick={() => scrollToSection('method')} className="text-white hover:text-gray-300 transition-colors font-bold text-xs uppercase tracking-widest">
                Skills
            </button>
            <button onClick={() => scrollToSection('contact')} className="bg-white text-black px-4 py-1 font-black text-xs uppercase tracking-widest hover:bg-gray-200">
                Contact
            </button>
         </nav>
         
         <button onClick={() => scrollToSection('contact')} className="pointer-events-auto md:hidden font-black uppercase bg-[#000000] text-white px-4 py-2 border-2 border-white shadow-[4px_4px_0_#000000]">
            Contact
         </button>
      </header>

      {/* --- HERO SECTION --- */}
      <section id="home" className="relative min-h-screen flex flex-col justify-start pt-20 md:pt-28 items-center overflow-hidden z-10 bg-transparent">
         
         <div className="relative z-40 text-center w-full max-w-[1400px] mx-auto px-4">
            <ScrollReveal>
                 <div className="flex flex-col items-center mb-2 gap-2">
                    <h3 className="retro-text-sm text-lg md:text-xl">
                        JULES MILARD
                    </h3>
                    <h3 className="retro-text-sm text-sm md:text-base opacity-90">
                        CREATIVE DEVELOPER
                    </h3>
                 </div>
            </ScrollReveal>

            <ScrollReveal delay={100}>
                <div className="relative flex flex-col items-center justify-center py-0 md:py-4">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60%] h-[60%] bg-[#E5E7EB] opacity-30 blur-[80px] rounded-full pointer-events-none"></div>

                    <div 
                        ref={titleRef}
                        className="relative z-10 flex flex-col items-center justify-center transition-transform duration-100 ease-out will-change-transform cursor-default"
                        style={{ transformStyle: 'preserve-3d' }}
                    >
                        <h1 className="retro-title text-6xl md:text-9xl tracking-tighter leading-none mb-2 md:mb-4">
                            CREATIVE
                        </h1>
                        <h1 className="retro-title text-6xl md:text-9xl tracking-tighter leading-none">
                            DEVELOPER
                        </h1>
                    </div>
                    
                    <div className="absolute right-[5%] top-[0%] md:right-[15%] md:top-[0%] rotate-[12deg] bg-[#000000] px-4 py-2 border-2 border-[#ffffff] shadow-[4px_4px_0_#ffffff] pointer-events-none z-30 font-display animate-float-gentle" style={{ animationDelay: '1s' }}>
                        <span className="text-white font-black text-xs uppercase tracking-widest">EST. 2025</span>
                    </div>
                </div>
            </ScrollReveal>

            <ScrollReveal delay={200}>
                <p className="mt-8 md:mt-12 text-lg md:text-xl text-[#000000] font-bold max-w-3xl mx-auto leading-relaxed backdrop-blur-md bg-white/40 rounded-xl p-6 border-2 border-black/10 relative z-40 shadow-lg text-center">
                   Conceiving immersive digital experiences that blend engineering, design and artificial intelligence.
                   <br/><br/>
                   <span className="font-medium text-base">Étudiant en 4ᵉ année à l’ESME (Majeure Transformation Digitale), je transforme mes idées en interfaces vivantes.</span>
                </p>
            </ScrollReveal>

            <ScrollReveal delay={300}>
                <div className="mt-12 flex flex-col md:flex-row items-center justify-center gap-6 relative z-40">
                     <button 
                        onClick={() => scrollToSection('works')}
                        className="group relative px-8 py-4 bg-[#000000] text-white border-2 border-[#000000] shadow-[6px_6px_0_#ffffff] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[4px_4px_0_#ffffff] active:translate-x-[6px] active:translate-y-[6px] active:shadow-none transition-all font-display"
                    >
                        <div className="flex items-center gap-3 font-bold tracking-widest uppercase text-sm">
                            <span>View Projects</span>
                            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                        </div>
                    </button>
                    
                    <button onClick={() => scrollToSection('contact')} className="px-8 py-4 bg-white text-black border-2 border-black shadow-[6px_6px_0_#000000] hover:shadow-[6px_6px_0_#333333] hover:-translate-y-1 transition-all font-bold uppercase text-sm tracking-widest font-display">
                        Get in Touch
                    </button>
                </div>
            </ScrollReveal>
         </div>

         <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-black flex flex-col items-center gap-2 z-40">
            <span className="retro-text-sm text-[10px]">Scroll</span>
            <ChevronDown size={24} className="animate-bounce text-black" strokeWidth={3} />
        </div>
      </section>

      {/* --- MANIFESTO SECTION --- */}
      <section id="about" className="py-24 px-6 md:px-24 relative z-10 bg-transparent">
         <div className="max-w-6xl mx-auto flex flex-col items-center text-center gap-16">
             <ScrollReveal>
                 <div className="relative font-display z-40">
                     <h3 className="retro-heading text-4xl md:text-6xl font-black leading-tight relative z-10">
                         WHERE ENGINEERING <br/>
                         MEETS CREATIVITY
                     </h3>
                 </div>
             </ScrollReveal>
             
             <ScrollReveal delay={100}>
                 <div className="relative z-40 space-y-6 text-lg font-medium text-gray-700 bg-white/80 backdrop-blur-xl p-8 rounded-xl border-2 border-black shadow-[8px_8px_0_#000000]">
                     <p className="font-bold text-black text-sm md:text-base leading-relaxed max-w-2xl mx-auto">
                         Je construis des expériences numériques qui respirent.
                         <br/>
                         En combinant logique d’ingénieur, animation 3D et IA générative, je fais évoluer des interfaces classiques vers de véritables univers interactifs.
                     </p>
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
                         <div className="group p-6 border-2 border-black bg-white shadow-[4px_4px_0_#000000] hover:-translate-y-1 transition-transform">
                             <PixelBoxIcon className="w-8 h-8 mb-4 text-black" />
                             <h4 className="font-black uppercase tracking-wider text-black text-sm">Creative Tech</h4>
                         </div>
                         <div className="group p-6 border-2 border-black bg-white shadow-[4px_4px_0_#000000] hover:-translate-y-1 transition-transform">
                             <PixelCodeIcon className="w-8 h-8 mb-4 text-black" />
                             <h4 className="font-black uppercase tracking-wider text-black text-sm">Frontend Engineering</h4>
                         </div>
                         <div className="group p-6 border-2 border-black bg-white shadow-[4px_4px_0_#000000] hover:-translate-y-1 transition-transform">
                             <PlantIcon className="w-8 h-8 mb-4 text-black" />
                             <h4 className="font-black uppercase tracking-wider text-black text-sm">Generative Design</h4>
                         </div>
                     </div>
                 </div>
             </ScrollReveal>
         </div>
      </section>

      {/* --- WORKFLOW & SKILLS SECTION --- */}
      <section id="method" className="py-32 px-6 md:px-24 bg-transparent relative overflow-hidden z-10">
          <div className="max-w-6xl mx-auto relative z-40">
              <ScrollReveal>
                  <div className="flex items-center justify-between mb-20 font-display">
                      <h2 className="retro-heading text-5xl md:text-7xl font-black uppercase">
                        Method & Skills
                      </h2>
                      <ArrowDownRight className="w-12 h-12 md:w-20 md:h-20 text-black hidden md:block" strokeWidth={3} />
                  </div>
              </ScrollReveal>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-24">
                  {[
                    { title: '01. Conception', desc: 'Analyse des besoins et direction artistique. Je transforme des concepts abstraits en plans techniques concrets.', icon: Layers },
                    { title: '02. Engineering', desc: 'Architecture robuste et code modulaire. React, TypeScript et Node.js pour des applications scalables.', icon: Code },
                    { title: '03. Creative Dev', desc: 'WebGL, Three.js et Shaders. Création d’expériences immersives et d’interfaces réactives.', icon: Cpu },
                    { title: '04. Optimization', desc: 'Performance et fluidité. Animations 60FPS, accessibilité et polish visuel.', icon: Zap }
                  ].map((step, i) => (
                      <ScrollReveal key={i} delay={i * 100}>
                          <div className="group h-full bg-white border-4 border-black p-8 shadow-[8px_8px_0_#000000] hover:shadow-[12px_12px_0_#000000] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between">
                                <div className="mb-6">
                                    <div className="w-12 h-12 bg-black text-white flex items-center justify-center mb-6">
                                        <step.icon size={24} />
                                    </div>
                                    <h3 className="text-2xl font-black uppercase mb-4 font-display">{step.title}</h3>
                                    <p className="text-sm font-bold text-gray-600 leading-relaxed">{step.desc}</p>
                                </div>
                                <div className="w-full h-[2px] bg-black/10 group-hover:bg-black transition-colors"></div>
                          </div>
                      </ScrollReveal>
                  ))}
              </div>

              <ScrollReveal delay={400}>
                <div className="border-t-4 border-black pt-12">
                     <h3 className="text-xl font-black uppercase mb-8 tracking-widest">Tech Stack</h3>
                     <div className="flex flex-wrap gap-4">
                        {['React', 'TypeScript', 'Next.js', 'Three.js', 'WebGL', 'GLSL', 'Node.js', 'Tailwind', 'Framer Motion', 'Python', 'AI Integration', 'Git'].map((tech, i) => (
                            <div key={i} className="px-6 py-3 border-2 border-black bg-white shadow-[4px_4px_0_#000000] hover:bg-black hover:text-white transition-colors cursor-default">
                                <span className="font-bold uppercase text-xs tracking-wider">{tech}</span>
                            </div>
                        ))}
                     </div>
                </div>
              </ScrollReveal>
          </div>
      </section>

      {/* --- INFINITE MENU SECTION --- */}
      <section id="works" className="relative min-h-[130vh] w-full bg-white/40 backdrop-blur-md overflow-hidden z-10 border-t-4 border-black">
         <div className="absolute inset-0 z-0">
            <InfiniteMenu items={menuItems} />
         </div>
         
         <div className="absolute inset-0 z-40 pointer-events-none flex flex-col justify-between p-6 md:p-12">
            <div className="flex justify-between items-start">
                 <div className="bg-white px-4 py-2 border-2 border-black shadow-[4px_4px_0_#000000] text-black text-xs font-black uppercase tracking-widest pointer-events-auto">
                    Featured Work • Drag to Explore
                 </div>

                 <div className="flex flex-col items-end text-right">
                    <div className="flex items-center gap-4 mb-2">
                        <div className="h-[2px] w-12 bg-black"></div>
                        <span className="text-xs font-black tracking-[0.2em] uppercase bg-black text-white px-3 py-1">
                            Interactive Showroom
                        </span>
                    </div>
                    <h2 className="retro-heading text-6xl md:text-8xl font-black leading-none text-white drop-shadow-[6px_6px_0_#000000]" style={{ WebkitTextStroke: '2px black' }}>
                        SELECTED<br/>WORKS
                    </h2>
                 </div>
            </div>

            <div className="flex flex-col md:flex-row justify-between items-end gap-8">
                <div className="max-w-md bg-white p-6 border-2 border-black shadow-[8px_8px_0_#000000] pointer-events-auto">
                    <h3 className="font-black text-xl uppercase mb-3 border-b-2 border-black pb-2">Overview</h3>
                    <p className="text-sm font-bold text-gray-800 leading-relaxed">
                        Un espace immersif mettant en avant mes projets. 
                        Manipulez la scène, explorez les détails et découvrez mes expérimentations sous toutes leurs formes.
                    </p>
                </div>

                <div className="flex flex-col items-end gap-4">
                     <div className="flex flex-col gap-2 text-[10px] font-black text-black tracking-widest uppercase bg-white p-3 border-2 border-black shadow-[4px_4px_0_#000000]">
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-black"></span>
                            <span>Drag to Rotate</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-black border border-white"></span>
                            <span>Click to Expand</span>
                        </div>
                    </div>
                    
                    <div className="hidden md:block text-right text-[10px] font-black text-gray-500 uppercase">
                        Rendered in WebGL • Powered by AI
                    </div>
                </div>
            </div>
         </div>
      </section>

      {/* --- FOOTER --- */}
      <footer id="contact" className="bg-[#000000] text-white py-20 px-6 md:px-12 relative z-20 border-t-8 border-white">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start gap-12 relative z-40">
              <div className="space-y-6">
                  <h2 className="retro-heading text-4xl md:text-5xl font-black uppercase leading-none font-display">
                      Let's build <br/> something iconic.
                  </h2>
                  <button className="group flex items-center gap-3 px-6 py-3 bg-white text-black font-black uppercase tracking-widest hover:bg-gray-200 border-4 border-transparent hover:border-black transition-all shadow-[6px_6px_0_#333]">
                      <Mail size={20} strokeWidth={2.5} />
                      <span>Get in touch</span>
                  </button>
              </div>

              <div className="grid grid-cols-2 gap-12 text-sm font-mono">
                  <div className="space-y-4">
                      <h4 className="retro-text-sm text-lg border-b-2 border-white pb-2 inline-block">Socials</h4>
                      <a href="#" className="block font-bold hover:text-gray-300 hover:translate-x-2 transition-transform">LinkedIn</a>
                      <a href="#" className="block font-bold hover:text-gray-300 hover:translate-x-2 transition-transform">Twitter / X</a>
                      <a href="#" className="block font-bold hover:text-gray-300 hover:translate-x-2 transition-transform">GitHub</a>
                  </div>
                  <div className="space-y-4">
                      <h4 className="retro-text-sm text-lg border-b-2 border-white pb-2 inline-block">Sitemap</h4>
                      <a onClick={() => scrollToSection('home')} className="block font-bold hover:text-gray-300 transition-colors cursor-pointer">Home</a>
                      <a onClick={() => scrollToSection('works')} className="block font-bold hover:text-gray-300 transition-colors cursor-pointer">Work</a>
                      <a onClick={() => scrollToSection('about')} className="block font-bold hover:text-gray-300 transition-colors cursor-pointer">Lab</a>
                  </div>
              </div>
          </div>
          
          <div className="max-w-7xl mx-auto mt-20 pt-8 border-t-2 border-gray-800 flex flex-col md:flex-row justify-between items-center text-xs font-bold text-gray-500 relative z-40 uppercase tracking-wider">
              <p>© 2025 Jules Milard. All rights reserved.</p>
              <p>Designed with <span className="text-white">♥</span> & Pixel Dust</p>
          </div>
      </footer>

    </div>
  );
};