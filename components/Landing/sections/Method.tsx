import React from 'react';
import { ArrowDownRight, Layers, Code, Cpu, Zap } from 'lucide-react';
import { ScrollReveal } from '../../UI/ScrollReveal';

export const Method: React.FC = () => {
    return (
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
    );
};
