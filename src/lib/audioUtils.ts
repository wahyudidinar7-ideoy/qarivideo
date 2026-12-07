import { QoriStyle } from "./types";

export async function analyzeAudioFile(file: File): Promise<{
  duration: number;
  peaks: number[];
  dataUrl: string;
}> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Gagal membaca file audio"));
    reader.readAsDataURL(file);
  });

  const arrayBuffer = await file.arrayBuffer();
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();
  try {
    const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
    const channelData = audioBuffer.getChannelData(0);
    const barCount = 48;
    const step = Math.max(1, Math.floor(channelData.length / barCount));
    const peaks: number[] = [];

    for (let i = 0; i < barCount; i++) {
      let max = 0;
      const start = i * step;
      const end = Math.min(channelData.length, start + step);
      for (let j = start; j < end; j++) {
        const val = Math.abs(channelData[j]);
        if (val > max) max = val;
      }
      peaks.push(Math.max(0.08, Math.min(1, max)));
    }

    return {
      duration: audioBuffer.duration,
      peaks,
      dataUrl,
    };
  } finally {
    await ctx.close();
  }
}

export function generateSimulatedWaveform(seedText: string, style: QoriStyle): number[] {
  const barCount = 48;
  const peaks: number[] = [];
  let hash = 0;
  for (let i = 0; i < seedText.length; i++) {
    hash = (hash * 31 + seedText.charCodeAt(i)) % 10000;
  }
  const freqFactor = style === "slow" ? 0.28 : style === "medium" ? 0.45 : 0.65;
  for (let i = 0; i < barCount; i++) {
    const env = Math.sin((i / barCount) * Math.PI);
    const wave =
      Math.abs(Math.sin((i + hash * 0.01) * freqFactor)) * 0.6 +
      Math.abs(Math.cos(i * 0.7 + hash * 0.02)) * 0.4;
    peaks.push(Math.max(0.12, Math.min(0.95, env * wave + 0.15)));
  }
  return peaks;
}

export function getTtsParams(style: QoriStyle): { rate: number; pitch: number } {
  switch (style) {
    case "slow":
      return { rate: 0.68, pitch: 0.92 };
    case "medium":
      return { rate: 0.86, pitch: 0.96 };
    case "fast":
      return { rate: 1.06, pitch: 1.0 };
  }
}

export function speakArabicQori(
  arabicText: string,
  style: QoriStyle,
  volume: number
): SpeechSynthesisUtterance | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return null;
  }
  window.speechSynthesis.cancel();
  if (!arabicText.trim()) return null;

  const utterance = new SpeechSynthesisUtterance(arabicText);
  const voices = window.speechSynthesis.getVoices();
  const arVoice =
    voices.find((v) => v.lang.toLowerCase().startsWith("ar-sa")) ||
    voices.find((v) => v.lang.toLowerCase().startsWith("ar"));

  if (arVoice) {
    utterance.voice = arVoice;
  }
  utterance.lang = "ar-SA";
  const params = getTtsParams(style);
  utterance.rate = params.rate;
  utterance.pitch = params.pitch;
  utterance.volume = Math.max(0, Math.min(1, volume / 100));

  window.speechSynthesis.speak(utterance);
  return utterance;
}

export function stopArabicQori() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}
