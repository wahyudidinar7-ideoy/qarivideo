import React, { useMemo, useRef, useState } from "react";
import { Upload, Volume2, Square, Trash2, Mic } from "lucide-react";
import {
  analyzeAudioFile,
  generateSimulatedWaveform,
  speakArabicQori,
  stopArabicQori,
} from "@/src/lib/audioUtils";
import { AudioSettings, QoriStyle } from "@/src/lib/types";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { Slider } from "./ui/slider";
import { Switch } from "./ui/switch";

interface AudioPanelProps {
  audio: AudioSettings;
  arabicText: string;
  videoDuration: number;
  onChange: (patch: Partial<AudioSettings>) => void;
}

export function AudioPanel({
  audio,
  arabicText,
  videoDuration,
  onChange,
}: AudioPanelProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [testingTts, setTestingTts] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const peaks = useMemo(() => {
    if (audio.mode === "upload" && audio.waveformPeaks.length > 0) {
      return audio.waveformPeaks;
    }
    if (audio.mode === "tts") {
      return generateSimulatedWaveform(arabicText, audio.qoriStyle);
    }
    return [];
  }, [audio.mode, audio.waveformPeaks, audio.qoriStyle, arabicText]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    try {
      const result = await analyzeAudioFile(file);
      onChange({
        mode: "upload",
        uploadedAudioUrl: result.dataUrl,
        uploadedAudioName: file.name,
        audioDuration: result.duration,
        waveformPeaks: result.peaks,
      });
    } catch {
      setUploadError("File audio tidak dapat diproses. Gunakan MP3 atau WAV.");
    } finally {
      e.target.value = "";
    }
  };

  const handleTestTts = () => {
    if (testingTts) {
      stopArabicQori();
      setTestingTts(false);
      return;
    }
    const utt = speakArabicQori(arabicText, audio.qoriStyle, audio.volume);
    if (!utt) {
      setUploadError("Browser ini belum mendukung Web Speech API Arab (ar-SA).");
      return;
    }
    setUploadError(null);
    setTestingTts(true);
    utt.onend = () => setTestingTts(false);
    utt.onerror = () => setTestingTts(false);
  };

  const effectiveDuration =
    audio.mode === "upload" && audio.audioDuration > 0
      ? Math.min(videoDuration, audio.audioDuration + audio.delay)
      : audio.mode === "tts"
      ? Math.min(videoDuration, Math.max(4, arabicText.length * (audio.qoriStyle === "slow" ? 0.22 : audio.qoriStyle === "medium" ? 0.16 : 0.12)))
      : 0;

  return (
    <div className="space-y-5">
      {/* Mode Selector */}
      <div className="space-y-2">
        <Label>Sumber Suara Qori</Label>
        <div className="grid grid-cols-3 gap-1.5 bg-[#071510]/85 p-1 rounded-xl border border-[#D4AF37]/15">
          {(
            [
              { val: "tts", label: "TTS Arab" },
              { val: "upload", label: "Upload MP3" },
              { val: "none", label: "Hening" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.val}
              type="button"
              onClick={() => onChange({ mode: opt.val })}
              className={`py-1.5 px-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                audio.mode === opt.val
                  ? "bg-[#143529] text-[#F6E7B4] border border-[#D4AF37]/30"
                  : "text-[#96AB9F] hover:text-[#F2EDE2]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* TTS Mode */}
      {audio.mode === "tts" && (
        <div className="space-y-3 p-3 rounded-xl bg-[#071510]/70 border border-[#D4AF37]/15">
          <div className="space-y-1.5">
            <Label>Gaya Qori (Tempo Pembacaan)</Label>
            <div className="grid grid-cols-1 gap-1.5">
              {(
                [
                  {
                    val: "slow",
                    title: "Murottal Lambat",
                    desc: "Khidmat & syahdu · cocok untuk 45–60 detik",
                  },
                  {
                    val: "medium",
                    title: "Murottal Sedang",
                    desc: "Tempo tartil seimbang · cocok untuk 30 detik",
                  },
                  {
                    val: "fast",
                    title: "Tilawah Cepat",
                    desc: "Ringkas & lugas · cocok untuk 15 detik",
                  },
                ] as { val: QoriStyle; title: string; desc: string }[]
              ).map((item) => (
                <button
                  key={item.val}
                  type="button"
                  onClick={() => onChange({ qoriStyle: item.val })}
                  className={`flex flex-col items-start text-left px-3 py-2 rounded-xl border transition-colors cursor-pointer ${
                    audio.qoriStyle === item.val
                      ? "bg-[#143529]/90 border-[#D4AF37]/45 text-[#F6E7B4]"
                      : "bg-[#0B2019]/50 border-transparent hover:border-[#D4AF37]/20 text-[#D6CFC0]"
                  }`}
                >
                  <span className="text-xs font-semibold">{item.title}</span>
                  <span className="text-[11px] text-[#8EA397]">{item.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={handleTestTts}
            className="w-full"
          >
            {testingTts ? (
              <>
                <Square className="w-3.5 h-3.5 text-[#D4AF37]" />
                Hentikan Suara Qori
              </>
            ) : (
              <>
                <Mic className="w-3.5 h-3.5 text-[#D4AF37]" />
                Uji Bacaan Qori (ar-SA)
              </>
            )}
          </Button>
          <p className="text-[11px] text-[#8EA397] leading-relaxed">
            Catatan: Suara TTS diputar saat preview. Untuk menyertakan rekaman qori di dalam file video MP4, gunakan opsi Upload MP3/WAV.
          </p>
        </div>
      )}

      {/* Upload Mode */}
      {audio.mode === "upload" && (
        <div className="space-y-3 p-3 rounded-xl bg-[#071510]/70 border border-[#D4AF37]/15">
          <input
            ref={fileRef}
            type="file"
            accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/m4a"
            onChange={handleFileUpload}
            className="hidden"
          />
          <Button
            variant="secondary"
            size="sm"
            onClick={() => fileRef.current?.click()}
            className="w-full"
          >
            <Upload className="w-3.5 h-3.5 text-[#D4AF37]" />
            {audio.uploadedAudioName ? "Ganti File Audio" : "Upload MP3 / WAV dari PC"}
          </Button>

          {audio.uploadedAudioName && (
            <div className="flex items-center justify-between gap-2 text-xs text-[#E5DEC9] bg-[#0B2019] px-2.5 py-2 rounded-lg border border-[#D4AF37]/15">
              <span className="truncate">{audio.uploadedAudioName}</span>
              <button
                type="button"
                aria-label="Hapus audio"
                onClick={() =>
                  onChange({
                    uploadedAudioUrl: null,
                    uploadedAudioName: null,
                    audioDuration: 0,
                    waveformPeaks: [],
                  })
                }
                className="text-[#96AB9F] hover:text-red-400 shrink-0 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {uploadError && (
        <p className="text-xs text-amber-300 bg-amber-950/40 border border-amber-500/30 rounded-lg px-2.5 py-2">
          {uploadError}
        </p>
      )}

      {/* Waveform Visualization */}
      {audio.mode !== "none" && (
        <div className="space-y-2 p-3 rounded-xl bg-[#071510]/70 border border-[#D4AF37]/15">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#C8D4CC] flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5 text-[#D4AF37]" />
              Waveform Audio
            </span>
            <span className="font-mono-tabular text-[#D4AF37]">
              {audio.mode === "upload" && audio.audioDuration > 0
                ? `${audio.audioDuration.toFixed(1)}s`
                : `~${effectiveDuration.toFixed(1)}s`}
              {" · "}Video {videoDuration}s
            </span>
          </div>

          <div className="h-12 flex items-end gap-[2px] px-1 pt-2 pb-1 rounded-lg bg-[#050E0B]">
            {peaks.length > 0 ? (
              peaks.map((p, idx) => (
                <div
                  key={idx}
                  className="flex-1 rounded-full bg-gradient-to-t from-[#9F7E22] to-[#F3D37A] transition-all"
                  style={{ height: `${Math.round(p * 100)}%` }}
                />
              ))
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[11px] text-[#7E9488]">
                Belum ada file audio terunggah
              </div>
            )}
          </div>

          {audio.mode === "upload" && audio.audioDuration > videoDuration && (
            <p className="text-[11px] text-[#D4AF37]">
              Audio lebih panjang dari {videoDuration}s — otomatis terpotong rapi saat render.
            </p>
          )}
          {audio.mode === "upload" &&
            audio.audioDuration > 0 &&
            audio.audioDuration < videoDuration && (
              <p className="text-[11px] text-[#8EA397]">
                Audio selesai di {audio.audioDuration.toFixed(1)}s; video tetap berjalan sampai {videoDuration}s.
              </p>
            )}
        </div>
      )}

      {/* Volume, Delay, Fade In/Out */}
      {audio.mode !== "none" && (
        <div className="space-y-3.5">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <Label>Volume Audio</Label>
              <span className="font-mono-tabular text-[#D4AF37]">
                {audio.volume}%
              </span>
            </div>
            <Slider
              ariaLabel="Volume Audio"
              min={0}
              max={100}
              value={audio.volume}
              onChange={(v) => onChange({ volume: v })}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <Label>Delay Mulai Audio</Label>
              <span className="font-mono-tabular text-[#D4AF37]">
                {audio.delay.toFixed(1)}s
              </span>
            </div>
            <Slider
              ariaLabel="Delay Mulai Audio"
              min={0}
              max={5}
              step={0.5}
              value={audio.delay}
              onChange={(v) => onChange({ delay: v })}
            />
          </div>

          <div className="flex items-center justify-between py-1">
            <Label htmlFor="fade-in-sw">Fade In Halus</Label>
            <Switch
              id="fade-in-sw"
              checked={audio.fadeIn}
              onCheckedChange={(v) => onChange({ fadeIn: v })}
            />
          </div>

          <div className="flex items-center justify-between py-1">
            <Label htmlFor="fade-out-sw">Fade Out Halus</Label>
            <Switch
              id="fade-out-sw"
              checked={audio.fadeOut}
              onCheckedChange={(v) => onChange({ fadeOut: v })}
            />
          </div>
        </div>
      )}
    </div>
  );
}
