export type ArabicFontKey =
  | "amiri"
  | "scheherazade"
  | "diwani"
  | "kufi"
  | "naskh"
  | "thuluth";

export type TextPosition = "top" | "center" | "bottom";
export type TextEffect = "none" | "glow" | "shadow" | "outline";
export type TextAnimation = "fade" | "word" | "letter" | "none";
export type VideoRatio = "9:16" | "1:1" | "16:9";
export type ExportQuality = "720p" | "1080p";
export type QoriStyle = "slow" | "medium" | "fast";
export type BackgroundMode = "preset" | "upload" | "solid";
export type BackgroundMotion = "none" | "kenburns" | "parallax";
export type IslamicPatternType =
  | "none"
  | "star8"
  | "arabesque"
  | "arch"
  | "lattice";
export type WatermarkPosition =
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right"
  | "bottom-center";

export interface FreeTextItem {
  id: string;
  text: string;
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  fontSize: number;
  color: string;
}

export interface TextSettings {
  arabic: string;
  latin: string;
  translation: string;
  reference: string;
  font: ArabicFontKey;
  fontSize: number; // 20..120
  color: string;
  latinColor: string;
  showLatin: boolean;
  showTranslation: boolean;
  position: TextPosition;
  effect: TextEffect;
  animation: TextAnimation;
  textStartTime: number; // seconds
  freeTexts: FreeTextItem[];
}

export interface AudioSettings {
  mode: "tts" | "upload" | "none";
  qoriStyle: QoriStyle;
  volume: number; // 0..100
  delay: number; // 0..5 seconds
  fadeIn: boolean;
  fadeOut: boolean;
  uploadedAudioUrl: string | null;
  uploadedAudioName: string | null;
  audioDuration: number; // seconds
  waveformPeaks: number[];
}

export interface BackgroundPreset {
  id: string;
  name: string;
  category: string;
  kind: "image" | "procedural";
  imageUrl?: string;
  gradientColors: [string, string, string?];
  accentColor: string;
  pattern: IslamicPatternType;
}

export interface BackgroundSettings {
  mode: BackgroundMode;
  presetId: string;
  uploadedMediaUrl: string | null;
  uploadedMediaType: "image" | "video" | null;
  uploadedMediaName: string | null;
  solidColor: string;
  patternType: IslamicPatternType;
  patternOpacity: number; // 0..100
  blur: number; // 0..20
  brightness: number; // 40..140
  darkOverlay: number; // 0..80
  motion: BackgroundMotion;
}

export interface WatermarkSettings {
  enabled: boolean;
  text: string;
  position: WatermarkPosition;
  fontSize: number; // 14..48
  color: string;
  opacity: number; // 20..100
  logoUrl: string | null;
  logoX: number; // normalized 0..1
  logoY: number; // normalized 0..1
  logoScale: number; // 0.3..2.0
}

export interface StudioProject {
  id: string;
  name: string;
  ratio: VideoRatio;
  duration: number; // 15..60
  text: TextSettings;
  audio: AudioSettings;
  background: BackgroundSettings;
  watermark: WatermarkSettings;
  updatedAt: number;
}

export interface AyatItem {
  id: string;
  title: string;
  category: "Al-Qur'an" | "Hadis" | "Doa" | "Kata Mutiara";
  arabic: string;
  latin: string;
  translation: string;
  reference: string;
}
