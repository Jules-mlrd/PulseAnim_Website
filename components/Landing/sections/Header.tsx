import React from 'react';

interface HeaderProps {
    scrollToSection: (id: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ scrollToSection }) => {
    return (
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
    );
};
