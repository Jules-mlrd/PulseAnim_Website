import { GoogleGenAI, Type, Schema } from "@google/genai";
import { VisualConfig, VisualMode, DEFAULT_CONFIG } from "../types";

// Initialize Gemini API
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const visualConfigSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    mode: {
      type: Type.STRING,
      enum: [VisualMode.LING, VisualMode.RUPTURE, VisualMode.VEO, VisualMode.CELLULAR, VisualMode.TRAVEL, VisualMode.GEOMETRY],
      description: "Select 'LING' for spiritual/cloudy, 'RUPTURE' for fractal/chaos, 'CELLULAR' for organic/cells, 'TRAVEL' for abstract/tunnel, 'GEOMETRY' for flat geometric/Basquiat art style, or 'VEO' for video generation.",
    },
    viewMode: {
      type: Type.STRING,
      enum: ['2D', '3D'],
      description: "Camera projection mode. 3D for perspective/depth, 2D for flat/orthographic view.",
    },
    primaryColor: {
      type: Type.STRING,
      description: "Main hex color code.",
    },
    secondaryColor: {
      type: Type.STRING,
      description: "Secondary hex color code.",
    },
    backgroundColor: {
      type: Type.STRING,
      description: "Background hex color code (usually dark/black).",
    },
    bloomIntensity: {
      type: Type.NUMBER,
      description: "Float between 0.0 and 5.0 (glow amount).",
    },
    particleSpeed: {
      type: Type.NUMBER,
      description: "Float between 0.1 and 5.0 (animation speed).",
    },
    distortion: {
      type: Type.NUMBER,
      description: "Float between 0.0 and 3.0 (audio reactivity/turbulence).",
    },
    complexity: {
      type: Type.NUMBER,
      description: "Float between 0.1 and 2.0. Controls density of particles or details of patterns.",
    },
    scale: {
      type: Type.NUMBER,
      description: "Float between 0.5 and 2.0. Controls global zoom or size of elements.",
    },
    description: {
      type: Type.STRING,
      description: "Short description of the generated theme in French.",
    }
  },
  required: ["mode", "viewMode", "primaryColor", "secondaryColor", "backgroundColor", "bloomIntensity", "particleSpeed", "distortion", "complexity", "scale", "description"],
};

export const generateVisualConfig = async (prompt: string): Promise<VisualConfig> => {
  try {
    const currentAi = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await currentAi.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate a visualizer configuration based on this mood: "${prompt}". 
      
      Modes:
      - LING: A spiritual, flowing cloud of particles. Good for soft, ethereal, or ghostly themes.
      - RUPTURE: A kaleidoscopic, fractal rupture. Good for intense, psychedelic, geometric, or chaotic themes.
      - CELLULAR: A biological, voronoi, cellular pattern. Good for organic, tissue, alien, or microscopic themes.
      - TRAVEL: A dream-like journey morphing between abstract textures/images. Good for cinematic, deep, or hallucination themes.
      - GEOMETRY: A flat, abstract geometric art style (Basquiat-inspired). Moving rectangles and ellipses. Good for artsy, retro, or modern design themes.
      - VEO: Only use this if the user specifically asks for video generation settings in the text prompt.

      Interpret colors, speed, and complexity based on the prompt.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: visualConfigSchema,
      },
    });

    if (response.text) {
        const data = JSON.parse(response.text);
        // Merge with default config to ensure new fields (complexity, scale) are present if AI omits them
        return { ...DEFAULT_CONFIG, ...data } as VisualConfig;
    }
    return DEFAULT_CONFIG;
  } catch (error) {
    console.error("Error generating config:", error);
    return DEFAULT_CONFIG;
  }
};

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const generateVeoVideo = async (imageFile: File, prompt: string): Promise<string | null> => {
  const veoAi = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const base64Image = await fileToBase64(imageFile);

  try {
    let operation = await veoAi.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      image: {
        imageBytes: base64Image,
        mimeType: imageFile.type,
      },
      prompt: prompt || "Cinematic animation, high quality, 4k",
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '16:9'
      }
    });

    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000));
      operation = await veoAi.operations.getVideosOperation({operation: operation});
    }

    const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
    
    if (videoUri) {
      const response = await fetch(`${videoUri}&key=${process.env.API_KEY}`);
      const blob = await response.blob();
      return URL.createObjectURL(blob);
    }
    
    return null;
  } catch (error) {
    console.error("Veo Generation Error:", error);
    throw error;
  }
};