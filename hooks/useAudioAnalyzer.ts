import { useState, useEffect, useRef, useCallback } from 'react';
import { AudioData } from '../types';

interface UseAudioAnalyzerProps {
  isListening: boolean;
  sensitivity: number; // 0.0 to 5.0
}

export const useAudioAnalyzer = ({ isListening, sensitivity }: UseAudioAnalyzerProps) => {
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | MediaElementAudioSourceNode | null>(null);
  const rafIdRef = useRef<number>(0);
  
  // Use a ref for sensitivity so the animation loop always reads the latest value
  // without needing to be recreated or restarted
  const sensitivityRef = useRef(sensitivity);

  useEffect(() => {
    sensitivityRef.current = sensitivity;
  }, [sensitivity]);
  
  // Helper to create empty data
  const createEmptyData = (): AudioData => ({
    frequency: new Uint8Array(128).fill(0),
    waveform: new Uint8Array(128).fill(128),
    averageFrequency: 0,
    bass: 0,
    mid: 0,
    treble: 0
  });

  const [audioData, setAudioData] = useState<AudioData>(createEmptyData());

  const analyze = useCallback(() => {
    if (!analyserRef.current) return;

    const analyser = analyserRef.current;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    const waveformArray = new Uint8Array(bufferLength);

    analyser.getByteFrequencyData(dataArray);
    analyser.getByteTimeDomainData(waveformArray);

    // Calculate averages
    let sum = 0;
    let bassSum = 0;
    let midSum = 0;
    let trebleSum = 0;

    // Frequency ranges (approximate for 128 bins)
    const bassRange = Math.floor(bufferLength * 0.1); // Lower 10%
    const midRange = Math.floor(bufferLength * 0.5);  // Next 40%
    
    for (let i = 0; i < bufferLength; i++) {
      const val = dataArray[i];
      sum += val;
      
      if (i < bassRange) bassSum += val;
      else if (i < midRange) midSum += val;
      else trebleSum += val;
    }

    // Use the ref value for calculation
    const sens = sensitivityRef.current;

    // Calculate raw averages (0-255)
    const rawAvg = sum / bufferLength;
    const rawBass = bassSum / bassRange;
    const rawMid = midSum / (midRange - bassRange);
    const rawTreble = trebleSum / (bufferLength - midRange);

    // Enhance reactivity: non-linear response to emphasize peaks (loud sounds)
    // Use a power curve to suppress noise and exaggerate loud signals
    const avg = Math.pow(rawAvg / 255, 1.2) * 255 * sens;
    const bass = Math.pow(rawBass / 255, 1.5) * 255 * sens * 1.2; // Extra punch for bass
    const mid = Math.pow(rawMid / 255, 1.1) * 255 * sens;
    const treble = Math.pow(rawTreble / 255, 1.5) * 255 * sens * 1.3; // Crisper treble

    setAudioData({
      frequency: dataArray,
      waveform: waveformArray,
      averageFrequency: Math.min(avg, 255),
      bass: Math.min(bass, 255),
      mid: Math.min(mid, 255),
      treble: Math.min(treble, 255)
    });

    rafIdRef.current = requestAnimationFrame(analyze);
  }, []);

  const startMicrophone = async () => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      
      const ctx = audioContextRef.current;
      if (ctx.state === 'suspended') await ctx.resume();

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      
      if (sourceRef.current) sourceRef.current.disconnect();
      
      const source = ctx.createMediaStreamSource(stream);
      sourceRef.current = source;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256; // 128 bins
      analyser.smoothingTimeConstant = 0.8;
      
      source.connect(analyser);
      analyserRef.current = analyser;

      analyze();
    } catch (err) {
      console.error("Microphone access denied:", err);
    }
  };

  const startFile = async (file: File) => {
     try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      
      const ctx = audioContextRef.current;
      if (ctx.state === 'suspended') await ctx.resume();

      const fileURL = URL.createObjectURL(file);
      const audio = new Audio();
      audio.src = fileURL;
      audio.loop = true;
      
      if (sourceRef.current) sourceRef.current.disconnect();

      const source = ctx.createMediaElementSource(audio);
      sourceRef.current = source;
      
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.8;

      source.connect(analyser);
      analyser.connect(ctx.destination); // Connect to speakers for file playback
      
      analyserRef.current = analyser;
      
      await audio.play();
      analyze();
    } catch (err) {
      console.error("File playback error:", err);
    }
  };

  const stopAudio = () => {
    if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    if (sourceRef.current) sourceRef.current.disconnect();
    if (analyserRef.current) analyserRef.current.disconnect();
  };

  useEffect(() => {
    if (!isListening) {
      stopAudio();
    }
    return () => {
      stopAudio();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isListening]);

  return { 
    analyserRef, 
    audioData, 
    startMicrophone, 
    startFile 
  };
};