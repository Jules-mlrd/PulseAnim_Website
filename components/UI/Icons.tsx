import React from 'react';

// Custom Icons
export const PixelIcon = ({ d, className }: { d: string, className?: string }) => (
    <svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" strokeLinejoin="miter" className={className} xmlns="http://www.w3.org/2000/svg">
        <path d={d} />
    </svg>
);

export const PixelBoxIcon = ({ className }: { className?: string }) => (
    <PixelIcon d="M2 12V4H22V12H21V20H3V12H2ZM4 10H20V6H4V10ZM5 18H19V12H5V18ZM7 14H17V16H7V14Z" className={className} />
);

export const PixelCodeIcon = ({ className }: { className?: string }) => (
    <PixelIcon d="M2 4H22V20H2V4ZM4 6V18H20V6H4ZM6 8H12V10H6V8ZM6 12H16V14H6V12ZM6 15H10V17H6V15Z" className={className} />
);

export const PlantIcon = ({ className }: { className?: string }) => (
    <PixelIcon d="M11 22H13V18H18V16H14V12H18V6H12V4H14V2H10V4H12V10H8V8H4V14H8V18H11V22Z" className={className} />
);
