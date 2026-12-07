import React from "react";
import { Shuffle, Plus, Trash2, Move } from "lucide-react";
import { AYAT_POPULER } from "@/src/lib/ayat";
import {
  ArabicFontKey,
  FreeTextItem,
  TextAnimation,
  TextEffect,
  TextPosition,
  TextSettings,
} from "@/src/lib/types";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select } from "./ui/select";
import { Slider } from "./ui/slider";
import { Switch } from "./ui/switch";
import { Textarea } from "./ui/textarea";

interface TextPanelProps {
  text: TextSettings;
  onChange: (patch: Partial<TextSettings>) => void;
}

const COLOR_PRESETS = [
  { label: "Emas", value: "#F3D37A" },
  { label: "Putih", value: "#FFFFFF" },
  { label: "Zamrud", value: "#34D399" },
  { label: "Hitam", value: "#111815" },
];

const FONT_OPTIONS: { value: ArabicFontKey; label: string }[] = [
  { value: "amiri", label: "Amiri (Klasik)" },
  { value: "scheherazade", label: "Scheherazade (Mushaf)" },
  { value: "diwani", label: "Diwani (Aref Ruqaa)" },
  { value: "kufi", label: "Kufi (Geometris)" },
  { value: "naskh", label: "Naskh (Modern)" },
  { value: "thuluth", label: "Thuluth (Tebal)" },
];

export function TextPanel({ text, onChange }: TextPanelProps) {
  const handleRandomAyat = () => {
    const candidates = AYAT_POPULER.filter((a) => a.arabic !== text.arabic);
    const pool = candidates.length > 0 ? candidates : AYAT_POPULER;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    onChange({
      arabic: picked.arabic,
      latin: picked.latin,
      translation: picked.translation,
      reference: picked.reference,
    });
  };

  const handleSelectAyat = (id: string) => {
    const found = AYAT_POPULER.find((a) => a.id === id);
    if (!found) return;
    onChange({
      arabic: found.arabic,
      latin: found.latin,
      translation: found.translation,
      reference: found.reference,
    });
  };

  const handleAddFreeText = () => {
    const newItem: FreeTextItem = {
      id: `ft-${Date.now()}`,
      text: "@nama_akun",
      x: 0.5,
      y: 0.82,
      fontSize: 24,
      color: "#F3D37A",
    };
    onChange({ freeTexts: [...text.freeTexts, newItem] });
  };

  const handleUpdateFreeText = (id: string, patch: Partial<FreeTextItem>) => {
    onChange({
      freeTexts: text.freeTexts.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    });
  };

  const handleRemoveFreeText = (id: string) => {
    onChange({
      freeTexts: text.freeTexts.filter((item) => item.id !== id),
    });
  };

  return (
    <div className="space-y-5">
      {/* Ayat Populer Quick Actions */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <Label>Pustaka Ayat &amp; Doa</Label>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleRandomAyat}
            className="h-8 px-2.5 text-xs"
          >
            <Shuffle className="w-3.5 h-3.5 text-[#D4AF37]" />
            Acak Ayat Populer
          </Button>
        </div>
        <Select
          ariaLabel="Pilih Ayat atau Hadis Populer"
          value={
            AYAT_POPULER.find((a) => a.arabic === text.arabic)?.id || ""
          }
          onValueChange={handleSelectAyat}
          options={[
            { value: "", label: "Pilih dari 20 ayat, hadis & doa..." },
            ...AYAT_POPULER.map((a) => ({
              value: a.id,
              label: `${a.title} (${a.reference})`,
            })),
          ]}
        />
      </div>

      <div className="h-px bg-[#D4AF37]/12" />

      {/* Arabic / Latin / Translation Inputs */}
      <div className="space-y-3">
        <div className="space-y-1.5">
          <Label htmlFor="arabic-input">Teks Arab</Label>
          <Textarea
            id="arabic-input"
            dir="rtl"
            rows={2}
            value={text.arabic}
            onChange={(e) => onChange({ arabic: e.target.value })}
            placeholder="بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ"
            className="font-arabic-amiri text-lg leading-relaxed text-right"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="latin-input">Teks Latin</Label>
            <Switch
              checked={text.showLatin}
              onCheckedChange={(v) => onChange({ showLatin: v })}
              ariaLabel="Tampilkan teks Latin"
            />
          </div>
          {text.showLatin && (
            <Input
              id="latin-input"
              value={text.latin}
              onChange={(e) => onChange({ latin: e.target.value })}
              placeholder="Bismillahirrahmanirrahim"
            />
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="trans-input">Arti / Terjemahan</Label>
            <Switch
              checked={text.showTranslation}
              onCheckedChange={(v) => onChange({ showTranslation: v })}
              ariaLabel="Tampilkan terjemahan"
            />
          </div>
          {text.showTranslation && (
            <Textarea
              id="trans-input"
              rows={2}
              value={text.translation}
              onChange={(e) => onChange({ translation: e.target.value })}
              placeholder="Dengan menyebut nama Allah..."
            />
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="ref-input">Sumber Ayat / Hadis</Label>
          <Input
            id="ref-input"
            value={text.reference}
            onChange={(e) => onChange({ reference: e.target.value })}
            placeholder="QS. Al-Fatihah: 1"
          />
        </div>
      </div>

      <div className="h-px bg-[#D4AF37]/12" />

      {/* Font & Typography Controls */}
      <div className="space-y-3.5">
        <div className="space-y-1.5">
          <Label>Font Kaligrafi</Label>
          <Select
            ariaLabel="Font Kaligrafi"
            value={text.font}
            onValueChange={(val) =>
              onChange({ font: val as ArabicFontKey })
            }
            options={FONT_OPTIONS}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <Label>Ukuran Kaligrafi</Label>
            <span className="font-mono-tabular text-[#D4AF37]">
              {text.fontSize}px
            </span>
          </div>
          <Slider
            ariaLabel="Ukuran font kaligrafi"
            min={20}
            max={120}
            value={text.fontSize}
            onChange={(v) => onChange({ fontSize: v })}
          />
        </div>

        <div className="space-y-2">
          <Label>Warna Teks Arab</Label>
          <div className="flex items-center gap-2">
            {COLOR_PRESETS.map((preset) => (
              <button
                key={preset.value}
                type="button"
                title={preset.label}
                onClick={() => onChange({ color: preset.value })}
                className={`w-7 h-7 rounded-lg border transition-transform cursor-pointer ${
                  text.color.toLowerCase() === preset.value.toLowerCase()
                    ? "border-[#D4AF37] scale-110 ring-2 ring-[#D4AF37]/40"
                    : "border-white/20 hover:scale-105"
                }`}
                style={{ backgroundColor: preset.value }}
              />
            ))}
            <label className="ml-auto flex items-center gap-2 text-xs text-[#96AB9F] cursor-pointer">
              <span>Kustom</span>
              <input
                type="color"
                value={text.color}
                onChange={(e) => onChange({ color: e.target.value })}
                className="w-7 h-7 rounded-md bg-transparent border border-[#D4AF37]/30 cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* Position */}
        <div className="space-y-1.5">
          <Label>Posisi Teks</Label>
          <div className="grid grid-cols-3 gap-1.5 bg-[#071510]/85 p-1 rounded-xl border border-[#D4AF37]/15">
            {(
              [
                { val: "top", label: "Atas" },
                { val: "center", label: "Tengah" },
                { val: "bottom", label: "Bawah" },
              ] as { val: TextPosition; label: string }[]
            ).map((opt) => (
              <button
                key={opt.val}
                type="button"
                onClick={() => onChange({ position: opt.val })}
                className={`py-1.5 px-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  text.position === opt.val
                    ? "bg-[#143529] text-[#F6E7B4] border border-[#D4AF37]/30"
                    : "text-[#96AB9F] hover:text-[#F2EDE2]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Effect & Animation */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="space-y-1.5">
            <Label>Efek Teks</Label>
            <Select
              ariaLabel="Efek Teks"
              value={text.effect}
              onValueChange={(val) => onChange({ effect: val as TextEffect })}
              options={[
                { value: "glow", label: "Glow Emas" },
                { value: "shadow", label: "Bayangan" },
                { value: "outline", label: "Outline" },
                { value: "none", label: "Tanpa Efek" },
              ]}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Animasi Muncul</Label>
            <Select
              ariaLabel="Animasi Muncul"
              value={text.animation}
              onValueChange={(val) =>
                onChange({ animation: val as TextAnimation })
              }
              options={[
                { value: "word", label: "Per Kata" },
                { value: "letter", label: "Per Huruf" },
                { value: "fade", label: "Fade In" },
                { value: "none", label: "Statis" },
              ]}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <Label>Teks Muncul Pada Detik</Label>
            <span className="font-mono-tabular text-[#D4AF37]">
              {text.textStartTime.toFixed(1)}s
            </span>
          </div>
          <Slider
            ariaLabel="Waktu mulai teks"
            min={0}
            max={5}
            step={0.5}
            value={text.textStartTime}
            onChange={(v) => onChange({ textStartTime: v })}
          />
        </div>
      </div>

      <div className="h-px bg-[#D4AF37]/12" />

      {/* Free Draggable Texts */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <div>
            <Label>Teks Tambahan Bebas</Label>
            <p className="text-[11px] text-[#8EA397] mt-0.5">
              Geser teks langsung di layar preview
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleAddFreeText}
            className="h-8 px-2.5 text-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            Tambah
          </Button>
        </div>

        {text.freeTexts.map((item) => (
          <div
            key={item.id}
            className="p-2.5 rounded-xl bg-[#071510]/70 border border-[#D4AF37]/15 space-y-2"
          >
            <div className="flex items-center gap-2">
              <Move className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
              <Input
                value={item.text}
                onChange={(e) =>
                  handleUpdateFreeText(item.id, { text: e.target.value })
                }
                className="h-8 text-xs"
                placeholder="@nama_akun"
              />
              <input
                type="color"
                aria-label="Warna teks bebas"
                value={item.color}
                onChange={(e) =>
                  handleUpdateFreeText(item.id, { color: e.target.value })
                }
                className="w-7 h-7 rounded bg-transparent border border-[#D4AF37]/30 shrink-0 cursor-pointer"
              />
              <button
                type="button"
                aria-label="Hapus teks bebas"
                onClick={() => handleRemoveFreeText(item.id)}
                className="p-1.5 text-[#96AB9F] hover:text-red-400 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-[#96AB9F] w-12">Ukuran</span>
              <Slider
                ariaLabel="Ukuran teks tambahan"
                min={14}
                max={54}
                value={item.fontSize}
                onChange={(v) =>
                  handleUpdateFreeText(item.id, { fontSize: v })
                }
              />
              <span className="font-mono-tabular text-[11px] text-[#D4AF37] w-8 text-right">
                {item.fontSize}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
