
export enum VisualMode {
  CELLULAR = 'CELLULAR',
  RUPTURE = 'RUPTURE',
  TRAVEL = 'TRAVEL',
  LING = 'LING',
  GEOMETRY = 'GEOMETRY',
  NEURAL = 'NEURAL'
}

export interface VisualConfig {
  mode: VisualMode;
  viewMode: '2D' | '3D';
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  bloomIntensity: number;
  particleSpeed: number;
  distortion: number;
  complexity: number; // New: Controls density/detail (0.0 to 2.0)
  scale: number;      // New: Controls zoom/size (0.1 to 3.0)
  description: string;
  videoUrl?: string;
  imageUrl?: string;
}

export interface AudioData {
  frequency: Uint8Array;
  waveform: Uint8Array;
  averageFrequency: number;
  bass: number;
  mid: number;
  treble: number;
}

export const DEFAULT_CONFIG: VisualConfig = {
  mode: VisualMode.CELLULAR,
  viewMode: '3D',
  primaryColor: '#ccff90', // Light Green for Cellular default
  secondaryColor: '#00bcd4', // Cyan
  backgroundColor: '#000000',
  bloomIntensity: 1.5,
  particleSpeed: 1.0,
  distortion: 1.0,
  complexity: 1.0,
  scale: 1.0,
  description: "Mode Cellulaire: Organique et vivant",
  videoUrl: undefined,
  imageUrl: undefined
};

// Fix for missing JSX types in React Three Fiber components
// We use an index signature to allow both standard HTML elements (div, span, etc.) 
// and Three.js elements (mesh, pointLight, etc.) without conflict.
declare global {
  namespace JSX {
    interface IntrinsicElements {
      [elemName: string]: any;
    }
  }
  
  namespace React {
    namespace JSX {
      interface IntrinsicElements {
        [elemName: string]: any;
      }
    }
  }
}
