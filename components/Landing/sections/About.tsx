import React from 'react';
import { ScrollReveal } from '../../UI/ScrollReveal';
import { PixelBoxIcon, PixelCodeIcon, PlantIcon } from '../../UI/Icons';

export const About: React.FC = () => {
    return (
        <section id="about" className="py-24 px-6 md:px-24 relative z-10 bg-transparent">
            <div className="max-w-6xl mx-auto flex flex-col items-center text-center gap-16">
                <ScrollReveal>
                    <div className="relative font-display z-40">
                        <h3 className="retro-heading text-4xl md:text-6xl font-black leading-tight relative z-10">
                            WHERE ENGINEERING <br />
                            MEETS CREATIVITY
                        </h3>
                    </div>
                </ScrollReveal>

                <ScrollReveal delay={100}>
                    <div className="relative z-40 space-y-6 text-lg font-medium text-gray-700 bg-white/80 backdrop-blur-xl p-8 rounded-xl border-2 border-black shadow-[8px_8px_0_#000000]">
                        <p className="font-bold text-black text-sm md:text-base leading-relaxed max-w-2xl mx-auto">
                            Je construis des expériences numériques qui respirent.
                            <br />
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
    );
};
