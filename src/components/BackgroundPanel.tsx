import React, { useRef, useState } from "react";
import { Upload, Trash2 } from "lucide-react";
import { BACKGROUND_PRESETS } from "@/src/lib/templates";
import {
  BackgroundMode,
  BackgroundMotion,
  BackgroundSettings,
  IslamicPatternType,
  VideoRatio,
} from "@/src/lib/types";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { Select } from "./ui/select";
import { Slider } from "./ui/slider";

interface BackgroundPanelProps {
  background: BackgroundSettings;
  ratio: VideoRatio;
  onChangeRatio: (ratio: VideoRatio) => void;
  onChange: (patch: Partial<BackgroundSettings>) => void;
}

export function BackgroundPanel({
  background,
  ratio,
  onChangeRatio,
  onChange,
}: BackgroundPanelProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    const isVideo = file.type.startsWith("video/");
    const isImage = file.type.startsWith("image/");
    if (!isVideo && !isImage) {
      setUploadError("Format harus berupa JPG, PNG, atau MP4.");
      return;
    }

    if (isVideo) {
      const objUrl = URL.createObjectURL(file);
      onChange({
        mode: "upload",
        uploadedMediaUrl: objUrl,
        uploadedMediaType: "video",
        uploadedMediaName: file.name,
      });
    } else {
      const reader = new FileReader();
      reader.onload = () => {
        onChange({
          mode: "upload",
          uploadedMediaUrl: String(reader.result),
          uploadedMediaType: "image",
          uploadedMediaName: file.name,
        });
      };
      reader.readAsDataURL(file);
    }
    e.target.value = "";
  };

  return (
    <div className="space-y-5">
      {/* Ratio Selector */}
      <div className="space-y-2">
        <Label>Rasio Video</Label>
        <div className="grid grid-cols-3 gap-1.5 bg-[#071510]/85 p-1 rounded-xl border border-[#D4AF37]/15">
          {(
            [
              { val: "9:16", label: "9:16 Reels" },
              { val: "1:1", label: "1:1 Feed" },
              { val: "16:9", label: "16:9 YouTube" },
            ] as { val: VideoRatio; label: string }[]
          ).map((r) => (
            <button
              key={r.val}
              type="button"
              onClick={() => onChangeRatio(r.val)}
              className={`py-1.5 px-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                ratio === r.val
                  ? "bg-[#143529] text-[#F6E7B4] border border-[#D4AF37]/30"
                  : "text-[#96AB9F] hover:text-[#F2EDE2]"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Background Source Type */}
      <div className="space-y-2">
        <Label>Sumber Latar Belakang</Label>
        <div className="grid grid-cols-3 gap-1.5 bg-[#071510]/85 p-1 rounded-xl border border-[#D4AF37]/15">
          {(
            [
              { val: "preset", label: "15 Template" },
              { val: "upload", label: "Upload PC" },
              { val: "solid", label: "Polos + Pola" },
            ] as { val: BackgroundMode; label: string }[]
          ).map((m) => (
            <button
              key={m.val}
              type="button"
              onClick={() => onChange({ mode: m.val })}
              className={`py-1.5 px-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                background.mode === m.val
                  ? "bg-[#143529] text-[#F6E7B4] border border-[#D4AF37]/30"
                  : "text-[#96AB9F] hover:text-[#F2EDE2]"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* 15 Premium Templates Grid */}
      {background.mode === "preset" && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <Label>Pilih Latar Premium</Label>
            <span className="text-[11px] text-[#8EA397]">15 tersedia</span>
          </div>
          <div className="grid grid-cols-3 gap-2 max-h-[260px] overflow-y-auto pr-1">
            {BACKGROUND_PRESETS.map((preset) => {
              const active = background.presetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onChange({ presetId: preset.id })}
                  title={preset.name}
                  className={`group relative aspect-[3/4] rounded-xl overflow-hidden border text-left transition-all cursor-pointer ${
                    active
                      ? "border-[#D4AF37] ring-2 ring-[#D4AF37]/40"
                      : "border-[#D4AF37]/15 hover:border-[#D4AF37]/45"
                  }`}
                >
                  {preset.kind === "image" && preset.imageUrl ? (
                    <img
                      src={preset.imageUrl}
                      alt={preset.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div
                      className="w-full h-full"
                      style={{
                        background: `linear-gradient(155deg, ${preset.gradientColors[0]}, ${preset.gradientColors[1]}, ${preset.gradientColors[2] || preset.gradientColors[0]})`,
                      }}
                    />
                  )}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent p-1.5">
                    <p className="text-[10px] font-medium text-[#F2EDE2] leading-tight line-clamp-2">
                      {preset.name}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Upload Mode */}
      {background.mode === "upload" && (
        <div className="space-y-2.5 p-3 rounded-xl bg-[#071510]/70 border border-[#D4AF37]/15">
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
            onChange={handleMediaUpload}
            className="hidden"
          />
          <Button
            variant="secondary"
            size="sm"
            onClick={() => fileRef.current?.click()}
            className="w-full"
          >
            <Upload className="w-3.5 h-3.5 text-[#D4AF37]" />
            Upload Gambar / Video MP4
          </Button>
          {background.uploadedMediaName && (
            <div className="flex items-center justify-between gap-2 text-xs text-[#E5DEC9] bg-[#0B2019] px-2.5 py-2 rounded-lg border border-[#D4AF37]/15">
              <span className="truncate">{background.uploadedMediaName}</span>
              <button
                type="button"
                aria-label="Hapus latar"
                onClick={() =>
                  onChange({
                    uploadedMediaUrl: null,
                    uploadedMediaType: null,
                    uploadedMediaName: null,
                  })
                }
                className="text-[#96AB9F] hover:text-red-400 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
          {uploadError && (
            <p className="text-xs text-amber-300">{uploadError}</p>
          )}
        </div>
      )}

      {/* Solid Color + Pattern Mode */}
      {background.mode === "solid" && (
        <div className="space-y-3 p-3 rounded-xl bg-[#071510]/70 border border-[#D4AF37]/15">
          <div className="flex items-center justify-between">
            <Label>Warna Dasar Latar</Label>
            <div className="flex items-center gap-2">
              {["#082218", "#050B09", "#121B2E", "#2A1B0E"].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => onChange({ solidColor: c })}
                  className={`w-6 h-6 rounded-md border cursor-pointer ${
                    background.solidColor === c
                      ? "border-[#D4AF37] ring-1 ring-[#D4AF37]"
                      : "border-white/20"
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
              <input
                type="color"
                aria-label="Pilih warna dasar"
                value={background.solidColor}
                onChange={(e) => onChange({ solidColor: e.target.value })}
                className="w-7 h-7 rounded bg-transparent border border-[#D4AF37]/30 cursor-pointer"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Pola Ornamen Islami</Label>
            <Select
              ariaLabel="Pola Ornamen Islami"
              value={background.patternType}
              onValueChange={(v) =>
                onChange({ patternType: v as IslamicPatternType })
              }
              options={[
                { value: "star8", label: "Bintang 8 Sudut (Rub el Hizb)" },
                { value: "arabesque", label: "Arabesque Klasik" },
                { value: "arch", label: "Lengkung Mihrab" },
                { value: "lattice", label: "Kisi Geometris" },
                { value: "none", label: "Tanpa Pola" },
              ]}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <Label>Opasitas Pola</Label>
              <span className="font-mono-tabular text-[#D4AF37]">
                {background.patternOpacity}%
              </span>
            </div>
            <Slider
              ariaLabel="Opasitas Pola"
              min={0}
              max={100}
              value={background.patternOpacity}
              onChange={(v) => onChange({ patternOpacity: v })}
            />
          </div>
        </div>
      )}

      <div className="h-px bg-[#D4AF37]/12" />

      {/* Atmosphere & Motion Controls */}
      <div className="space-y-3.5">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <Label>Blur Latar</Label>
            <span className="font-mono-tabular text-[#D4AF37]">
              {background.blur}px
            </span>
          </div>
          <Slider
            ariaLabel="Blur latar"
            min={0}
            max={20}
            value={background.blur}
            onChange={(v) => onChange({ blur: v })}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <Label>Kecerahan</Label>
            <span className="font-mono-tabular text-[#D4AF37]">
              {background.brightness}%
            </span>
          </div>
          <Slider
            ariaLabel="Kecerahan latar"
            min={40}
            max={140}
            value={background.brightness}
            onChange={(v) => onChange({ brightness: v })}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <Label>Overlay Gelap (Kontras Teks)</Label>
            <span className="font-mono-tabular text-[#D4AF37]">
              {background.darkOverlay}%
            </span>
          </div>
          <Slider
            ariaLabel="Overlay gelap"
            min={0}
            max={80}
            value={background.darkOverlay}
            onChange={(v) => onChange({ darkOverlay: v })}
          />
        </div>

        <div className="space-y-1.5">
          <Label>Efek Gerak Kamera</Label>
          <Select
            ariaLabel="Efek gerak latar"
            value={background.motion}
            onValueChange={(v) =>
              onChange({ motion: v as BackgroundMotion })
            }
            options={[
              { value: "kenburns", label: "Zoom In Perlahan (Ken Burns)" },
              { value: "parallax", label: "Parallax Halus" },
              { value: "none", label: "Statis (Tanpa Gerak)" },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
