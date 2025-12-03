import React, { useRef, useEffect } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { ScrollReveal } from '../../UI/ScrollReveal';

interface HeroProps {
    scrollToSection: (id: string) => void;
}

export const Hero: React.FC<HeroProps> = ({ scrollToSection }) => {
    const titleRef = useRef<HTMLDivElement>(null);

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
                        <br /><br />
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
    );
};
