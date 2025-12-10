import React, { useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { PerspectiveCamera, Environment } from '@react-three/drei';
import { ArtisticBackground } from './ArtisticBackground';
import { Header } from './sections/Header';
import { Hero } from './sections/Hero';
import { About } from './sections/About';
import { Method } from './sections/Method';
import { Works } from './sections/Works';
import { Footer } from './sections/Footer';
import { LoadingScreen } from '../UI/LoadingScreen';

export const LandingPage: React.FC = () => {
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


            <LoadingScreen />

            {/* --- BACKGROUND CANVAS --- */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <Canvas gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}>
                    <PerspectiveCamera makeDefault position={[0, 0, 10]} fov={50} />

                    <ambientLight intensity={2} />
                    <spotLight position={[10, 10, 10]} angle={0.2} penumbra={1} intensity={300} color="#ffffff" castShadow />
                    {/* Rim Light */}
                    <spotLight position={[-5, 5, -5]} angle={0.5} penumbra={1} intensity={200} color="#ffffff" />
                    <pointLight position={[-10, -10, -10]} intensity={15} color="#ffffff" />
                    <pointLight position={[0, 0, 5]} intensity={10} color="#ffffff" distance={20} />

                    <Environment files="/assets/images/vertopal.com_unnamed.hdr" blur={1} />

                    <ArtisticBackground scrollRef={scrollRef} />
                </Canvas>
            </div>

            <Header scrollToSection={scrollToSection} />
            <Hero scrollToSection={scrollToSection} />
            <About />
            <Method />
            <Works />
            <Footer scrollToSection={scrollToSection} />

        </div>
    );
};
