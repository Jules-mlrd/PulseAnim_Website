export enum VisualMode {
  LING = 'LING',
  RUPTURE = 'RUPTURE',
  VEO = 'VEO',
  CELLULAR = 'CELLULAR',
  TRAVEL = 'TRAVEL',
  GEOMETRY = 'GEOMETRY'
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
  mode: VisualMode.LING,
  viewMode: '3D',
  primaryColor: '#e0f7fa',
  secondaryColor: '#64b5f6',
  backgroundColor: '#000000',
  bloomIntensity: 2.0,
  particleSpeed: 1.0,
  distortion: 1.0,
  complexity: 1.0,
  scale: 1.0,
  description: "Mode Ling: Esprit éthéré et nuageux"
};