import React, { useRef } from "react";
import { Upload, Trash2 } from "lucide-react";
import { WatermarkPosition, WatermarkSettings } from "@/src/lib/types";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select } from "./ui/select";
import { Slider } from "./ui/slider";
import { Switch } from "./ui/switch";

interface WatermarkPanelProps {
  watermark: WatermarkSettings;
  onChange: (patch: Partial<WatermarkSettings>) => void;
}

export function WatermarkPanel({ watermark, onChange }: WatermarkPanelProps) {
  const logoRef = useRef<HTMLInputElement | null>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onChange({ logoUrl: String(reader.result) });
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <Label htmlFor="wm-toggle">Tampilkan Watermark</Label>
          <p className="text-[11px] text-[#8EA397] mt-0.5">
            Branding nama akun &amp; logo channel
          </p>
        </div>
        <Switch
          id="wm-toggle"
          checked={watermark.enabled}
          onCheckedChange={(v) => onChange({ enabled: v })}
        />
      </div>

      {watermark.enabled && (
        <>
          <div className="h-px bg-[#D4AF37]/12" />

          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="wm-text">Nama Watermark / Akun</Label>
              <Input
                id="wm-text"
                value={watermark.text}
                onChange={(e) => onChange({ text: e.target.value })}
                placeholder="@wahyuaza39"
              />
            </div>

            <div className="space-y-1.5">
              <Label>Posisi Teks Watermark</Label>
              <Select
                ariaLabel="Posisi Watermark"
                value={watermark.position}
                onValueChange={(v) =>
                  onChange({ position: v as WatermarkPosition })
                }
                options={[
                  { value: "top-left", label: "Pojok Kiri Atas" },
                  { value: "top-right", label: "Pojok Kanan Atas" },
                  { value: "bottom-left", label: "Pojok Kiri Bawah" },
                  { value: "bottom-right", label: "Pojok Kanan Bawah" },
                  { value: "bottom-center", label: "Tengah Bawah" },
                ]}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <Label>Ukuran Font</Label>
                <span className="font-mono-tabular text-[#D4AF37]">
                  {watermark.fontSize}px
                </span>
              </div>
              <Slider
                ariaLabel="Ukuran font watermark"
                min={14}
                max={48}
                value={watermark.fontSize}
                onChange={(v) => onChange({ fontSize: v })}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label>Warna Watermark</Label>
              <div className="flex items-center gap-2">
                {["#F3D37A", "#FFFFFF", "#A7F3D0"].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => onChange({ color: c })}
                    className={`w-6 h-6 rounded-md border cursor-pointer ${
                      watermark.color === c
                        ? "border-[#D4AF37] ring-1 ring-[#D4AF37]"
                        : "border-white/20"
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
                <input
                  type="color"
                  aria-label="Warna watermark"
                  value={watermark.color}
                  onChange={(e) => onChange({ color: e.target.value })}
                  className="w-7 h-7 rounded bg-transparent border border-[#D4AF37]/30 cursor-pointer"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <Label>Opasitas Watermark</Label>
                <span className="font-mono-tabular text-[#D4AF37]">
                  {watermark.opacity}%
                </span>
              </div>
              <Slider
                ariaLabel="Opasitas watermark"
                min={20}
                max={100}
                value={watermark.opacity}
                onChange={(v) => onChange({ opacity: v })}
              />
            </div>
          </div>

          <div className="h-px bg-[#D4AF37]/12" />

          {/* Logo Upload */}
          <div className="space-y-3">
            <Label>Logo Brand (PNG Transparan)</Label>
            <input
              ref={logoRef}
              type="file"
              accept="image/png,image/webp,image/svg+xml,image/jpeg"
              onChange={handleLogoUpload}
              className="hidden"
            />
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => logoRef.current?.click()}
                className="flex-1"
              >
                <Upload className="w-3.5 h-3.5 text-[#D4AF37]" />
                {watermark.logoUrl ? "Ganti Logo" : "Upload Logo PNG"}
              </Button>
              {watermark.logoUrl && (
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => onChange({ logoUrl: null })}
                  aria-label="Hapus logo"
                  className="h-8 w-8 text-red-300"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              )}
            </div>

            {watermark.logoUrl && (
              <div className="space-y-2 p-2.5 rounded-xl bg-[#071510]/70 border border-[#D4AF37]/15">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#C8D4CC]">Skala Logo</span>
                  <span className="font-mono-tabular text-[#D4AF37]">
                    {Math.round(watermark.logoScale * 100)}%
                  </span>
                </div>
                <Slider
                  ariaLabel="Skala logo"
                  min={0.3}
                  max={2.0}
                  step={0.05}
                  value={watermark.logoScale}
                  onChange={(v) => onChange({ logoScale: v })}
                />
                <p className="text-[11px] text-[#8EA397]">
                  Seret logo langsung di layar preview untuk mengatur posisi.
                </p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
