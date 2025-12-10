import React, { useEffect, useState, useRef } from 'react';
import { useProgress } from '@react-three/drei';

export const LoadingScreen: React.FC = () => {
    const { active } = useProgress();
    const [displayProgress, setDisplayProgress] = useState(0);
    const [fadeOut, setFadeOut] = useState(false);
    const startTimeRef = useRef<number | null>(null);

    useEffect(() => {
        const duration = 3000; // 3 seconds fixed duration

        const animate = (timestamp: number) => {
            if (!startTimeRef.current) startTimeRef.current = timestamp;
            const elapsed = timestamp - startTimeRef.current;
            const progress = Math.min((elapsed / duration) * 100, 100);

            setDisplayProgress(progress);

            if (elapsed < duration) {
                requestAnimationFrame(animate);
            } else {
                // Animation complete (3s have passed)
                // Wait for actual loading to complete if it hasn't
                if (!active) {
                    setFadeOut(true);
                }
            }
        };

        const frameId = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(frameId);
    }, []);

    // Effect to handle case where 3s passed BUT loading wasn't done yet, 
    // and then loading becomes done later.
    useEffect(() => {
        if (!active && displayProgress >= 100) {
            setFadeOut(true);
        }
    }, [active, displayProgress]);

    return (
        <div
            className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#f8f8f8] transition-opacity duration-1000 ease-in-out ${fadeOut ? 'opacity-0 pointer-events-none' : 'opacity-100 pointer-events-auto'
                }`}
        >
            {/* Noise Texture Overlay */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none z-0 mix-blend-multiply"
                style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
                }}
            />

            <style>{`
                @keyframes draw-line {
                    0% { stroke-dashoffset: 1000; }
                    100% { stroke-dashoffset: 0; }
                }
                @keyframes breathe {
                    0%, 100% { transform: scale(1); }
                    50% { transform: scale(0.95); }
                }
                @keyframes rotate-slow {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
                .draw-animation {
                    stroke-dasharray: 1000;
                    stroke-dashoffset: 1000;
                    animation: draw-line 3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                }
            `}</style>

            <div className="relative z-10 flex flex-col items-center justify-center">
                {/* SVG Geometry */}
                <div className="relative w-96 h-96" style={{ animation: 'breathe 8s ease-in-out infinite' }}>
                    <svg
                        viewBox="0 0 400 400"
                        className="w-full h-full overflow-visible"
                        style={{ animation: 'rotate-slow 60s linear infinite' }}
                    >
                        {/* Diagonal 1 */}
                        <line
                            x1="50" y1="50"
                            x2="350" y2="350"
                            stroke="black"
                            strokeWidth="1.5"
                            className="draw-animation"
                        />
                        <line
                            x1="40" y1="60"
                            x2="340" y2="360"
                            stroke="black"
                            strokeWidth="0.5"
                            className="draw-animation"
                            style={{ animationDelay: '0.1s' }}
                        />

                        {/* Diagonal 2 */}
                        <line
                            x1="350" y1="50"
                            x2="50" y2="350"
                            stroke="black"
                            strokeWidth="1.5"
                            className="draw-animation"
                            style={{ animationDelay: '0.2s' }}
                        />
                        <line
                            x1="360" y1="60"
                            x2="60" y2="360"
                            stroke="black"
                            strokeWidth="0.5"
                            className="draw-animation"
                            style={{ animationDelay: '0.3s' }}
                        />

                        {/* Central Diamond */}
                        <rect
                            x="185" y="185"
                            width="30" height="30"
                            fill="black"
                            transform="rotate(45 200 200)"
                            className="origin-center"
                            style={{
                                animation: 'breathe 2s ease-in-out infinite',
                            }}
                        />
                        <rect
                            x="185" y="185"
                            width="30" height="30"
                            fill="none"
                            stroke="black"
                            strokeWidth="1"
                            transform="rotate(45 200 200) scale(1.4)"
                            className="origin-center"
                            style={{
                                opacity: 0.5
                            }}
                        />
                    </svg>
                </div>

                {/* Typography and Progress Bar */}
                <div className="absolute bottom-[-60px] flex flex-col items-center gap-4 w-64">
                    <div className="flex flex-col items-center gap-2">
                        <div className="font-mono text-xs tracking-[0.3em] text-gray-500 uppercase">
                            System Loading
                        </div>
                        <div className="text-4xl font-black tracking-tighter text-black">
                            {displayProgress.toFixed(0)}
                            <span className="text-sm align-top ml-1 font-normal text-gray-400">%</span>
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full h-[2px] bg-gray-200 relative overflow-hidden">
                        <div
                            className="absolute top-0 left-0 h-full bg-black transition-none ease-linear"
                            style={{ width: `${displayProgress}%` }}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};
