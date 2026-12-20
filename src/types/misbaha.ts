export type BeadShapeId =
  | 'round'
  | 'oval'
  | 'barrel'
  | 'faceted'
  | 'ribbed'
  | 'teardrop';

export type GoldFinishId =
  | 'yellow24k'
  | 'antique'
  | 'matte'
  | 'rose'
  | 'white'
  | 'filigree';

export type BeadSizeId = 'small' | 'medium' | 'large' | 'royal';

export type BeadCountOption = 11 | 33 | 45 | 99 | 100;

export type TasselStyleId = 'silk' | 'ottoman' | 'crescent' | 'minimal';

export type VelvetThemeId = 'obsidian' | 'emerald' | 'ivory';

export type ActiveView = 'misbaha' | 'gallery' | 'history';

export interface BeadShapeSpec {
  id: BeadShapeId;
  name: string;
  subtitle: string;
  aspectRatio: number; // height / width ratio along cord
}

export interface GoldFinishSpec {
  id: GoldFinishId;
  name: string;
  subtitle: string;
  karatLabel: string;
  // Multi-stop realistic metallic shading colors
  specular: string;
  highlight: string;
  mid: string;
  deep: string;
  shadow: string;
  rim: string;
  cord: string;
  cordHighlight: string;
  swatchGradient: string;
  isMatte?: boolean;
  isFiligree?: boolean;
  isFaceted?: boolean;
  // Acoustic profile for Web Audio clink synthesis
  soundBaseFreq: number;
  soundOvertone: number;
  soundDecay: number;
  soundNoiseGain: number;
}

export interface BeadSizeSpec {
  id: BeadSizeId;
  name: string;
  mm: string;
  radiusScale: number; // multiplier for bead radius on stage
  spacingFactor: number;
}

export interface TasselStyleSpec {
  id: TasselStyleId;
  name: string;
  subtitle: string;
}

export interface VelvetThemeSpec {
  id: VelvetThemeId;
  name: string;
  cssClass: string;
  isLight: boolean;
  swatch: string;
  panelBg: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentSoft: string;
  controlBg: string;
  controlActiveBg: string;
}

export interface MisbahaConfig {
  shape: BeadShapeId;
  finish: GoldFinishId;
  size: BeadSizeId;
  beadCount: BeadCountOption;
  tassel: TasselStyleId;
  velvet: VelvetThemeId;
}

export interface MisbahaPreset {
  id: string;
  name: string;
  origin: string;
  description: string;
  config: MisbahaConfig;
}

export interface DhikrItem {
  id: string;
  text: string;
  target: number;
  transliteration?: string;
  meaning: string;
  isCustom?: boolean;
}

export interface TasbihSession {
  id: string;
  dhikrId: string;
  dhikrText: string;
  count: number;
  target: number;
  completedRounds: number;
  timestamp: number;
  misbahaSummary: string;
}
