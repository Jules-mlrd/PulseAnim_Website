import React from 'react';
import InfiniteMenu from '../../UI/InfiniteMenu';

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

export const Works: React.FC = () => {
    return (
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
                            SELECTED<br />WORKS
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
    );
};
