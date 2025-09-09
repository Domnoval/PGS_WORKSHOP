
export enum AppMode {
  GENERATE = 'GENERATE',
  EDIT = 'EDIT',
  ANALYZE = 'ANALYZE',
}

export interface GeneratedImage {
  id: string;
  src: string; // base64 data URL
  prompt: string;
  mimeType: string;
}

export interface StylePreset {
  name: string;
  prompt: string;
  imageUrl: string;
}

export enum AspectRatio {
  SQUARE = '1:1',
  PORTRAIT = '3:4',
  LANDSCAPE = '16:9',
}

export interface ProjectAnalysisResult {
  analysis: string;
  monetization: {
    idea: string;
    description: string;
  }[];
  continuations: {
    idea: string;
    description: string;
  }[];
  prompts: string[];
}
