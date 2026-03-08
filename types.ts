export interface ThumbnailData {
  title: string;
  description: string;
  tags: string;
  style: string;
}

export interface GeneratedImage {
  url: string; // Base64 data URL
  promptUsed: string;
}

export interface TextOverlayConfig {
  text: string;
  fontFamily: string;
  fontSize: number;
  color: string;
  strokeColor: string;
  strokeWidth: number;
  x: number; // Percentage 0-100
  y: number; // Percentage 0-100
  rotation: number;
  shadowBlur: number;
  shadowColor: string;
  isUppercase: boolean;
}

export enum GenerationStatus {
  IDLE = 'IDLE',
  GENERATING_PROMPT = 'GENERATING_PROMPT',
  GENERATING_IMAGE = 'GENERATING_IMAGE',
  EDITING_IMAGE = 'EDITING_IMAGE',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}

export interface SearchSource {
  title: string;
  uri: string;
}

export type AspectRatio = '16:9';

// Gemini types not exported by the package but needed for checking API key status
declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }
}
