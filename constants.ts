
import { StylePreset, AspectRatio } from './types';

export const STYLE_PRESETS: StylePreset[] = [
  {
    name: 'Cinematic',
    prompt: 'cinematic, dramatic lighting, high detail, wide angle, 8k',
    imageUrl: 'https://picsum.photos/id/10/200/200',
  },
  {
    name: 'Photorealistic',
    prompt: 'photorealistic, hyperrealistic, 85mm lens, f/1.8, sharp focus, detailed',
    imageUrl: 'https://picsum.photos/id/24/200/200',
  },
  {
    name: 'Anime',
    prompt: 'anime style, vibrant colors, studio ghibli inspired, detailed background',
    imageUrl: 'https://picsum.photos/id/31/200/200',
  },
  {
    name: 'Sci-Fi',
    prompt: 'sci-fi concept art, futuristic, cyberpunk, neon lighting, epic scale',
    imageUrl: 'https://picsum.photos/id/42/200/200',
  },
  {
    name: 'Fantasy',
    prompt: 'fantasy art, epic, detailed, magical, D&D character art style, matte painting',
    imageUrl: 'https://picsum.photos/id/48/200/200',
  },
  {
    name: 'Watercolor',
    prompt: 'watercolor painting, soft colors, wet-on-wet technique, paper texture',
    imageUrl: 'https://picsum.photos/id/119/200/200',
  },
];

export const ASPECT_RATIOS: AspectRatio[] = [
  AspectRatio.SQUARE,
  AspectRatio.PORTRAIT,
  AspectRatio.LANDSCAPE,
];
