import React from 'react';
import { Mail } from 'lucide-react';

interface FooterProps {
    scrollToSection: (id: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ scrollToSection }) => {
    return (
        <footer id="contact" className="bg-[#000000] text-white py-20 px-6 md:px-12 relative z-20 border-t-8 border-white">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start gap-12 relative z-40">
                <div className="space-y-6">
                    <h2 className="retro-heading text-4xl md:text-5xl font-black uppercase leading-none font-display">
                        Let's build <br /> something iconic.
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
    );
};
