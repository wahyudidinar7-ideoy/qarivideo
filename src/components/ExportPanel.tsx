import React, { useRef, useState } from "react";
import {
  Download,
  Film,
  ImageDown,
  BookmarkPlus,
  RotateCcw,
  Trash2,
  CheckCircle2,
  FolderOpen,
  X,
} from "lucide-react";
import {
  exportStudioVideo,
  ExportResult,
  generateThumbnailJpg,
} from "@/src/lib/videoExporter";
import { ExportQuality, StudioProject } from "@/src/lib/types";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Progress } from "./ui/progress";

interface ExportPanelProps {
  project: StudioProject;
  savedTemplates: StudioProject[];
  onSaveTemplate: (name: string) => void;
  onLoadTemplate: (tpl: StudioProject) => void;
  onDeleteTemplate: (id: string) => void;
  onResetProject: () => void;
}

export function ExportPanel({
  project,
  savedTemplates,
  onSaveTemplate,
  onLoadTemplate,
  onDeleteTemplate,
  onResetProject,
}: ExportPanelProps) {
  const [quality, setQuality] = useState<ExportQuality>("720p");
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [exportResult, setExportResult] = useState<ExportResult | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [saveName, setSaveName] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const triggerDownload = (url: string, filename: string) => {
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handleExportVideo = async () => {
    setExportError(null);
    setExportResult(null);
    setProgress(0);
    setIsExporting(true);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const result = await exportStudioVideo(
        project,
        quality,
        (pct) => setProgress(pct),
        controller.signal
      );
      setExportResult(result);
      triggerDownload(result.blobUrl, result.filename);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Terjadi kesalahan saat merender video.";
      setExportError(msg);
    } finally {
      setIsExporting(false);
      abortRef.current = null;
    }
  };

  const handleCancelExport = () => {
    abortRef.current?.abort();
    setIsExporting(false);
  };

  const handleDownloadThumbnail = async () => {
    setExportError(null);
    try {
      const dataUrl = await generateThumbnailJpg(project, quality);
      const safeName = project.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      triggerDownload(dataUrl, `${safeName || "kaligrafi"}-thumbnail.jpg`);
    } catch {
      setExportError("Gagal membuat thumbnail JPG.");
    }
  };

  const handleSave = () => {
    const targetName = saveName.trim() || project.name || "Desain Kaligrafi";
    onSaveTemplate(targetName);
    setSaveName("");
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-5">
      {/* Quality Selection */}
      <div className="space-y-2">
        <Label>Kualitas Video Export</Label>
        <div className="grid grid-cols-2 gap-1.5 bg-[#071510]/85 p-1 rounded-xl border border-[#D4AF37]/15">
          {(
            [
              { val: "720p", label: "720p HD (Cepat)" },
              { val: "1080p", label: "1080p Full HD" },
            ] as { val: ExportQuality; label: string }[]
          ).map((q) => (
            <button
              key={q.val}
              type="button"
              disabled={isExporting}
              onClick={() => setQuality(q.val)}
              className={`py-1.5 px-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                quality === q.val
                  ? "bg-[#143529] text-[#F6E7B4] border border-[#D4AF37]/30"
                  : "text-[#96AB9F] hover:text-[#F2EDE2]"
              }`}
            >
              {q.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Export Actions */}
      <div className="space-y-2.5">
        {!isExporting ? (
          <Button
            onClick={handleExportVideo}
            className="w-full h-11 text-sm"
          >
            <Film className="w-4 h-4" />
            Export Video MP4 ({project.duration}s)
          </Button>
        ) : (
          <div className="p-3 rounded-xl bg-[#071510]/85 border border-[#D4AF37]/30 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#E5DEC9]">Merender kanvas &amp; audio...</span>
              <span className="font-mono-tabular text-[#D4AF37] font-semibold">
                {progress}%
              </span>
            </div>
            <Progress value={progress} />
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-[#8EA397]">
                Jangan tutup tab saat proses berlangsung
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCancelExport}
                className="h-7 px-2 text-xs text-red-300 hover:text-red-200"
              >
                <X className="w-3.5 h-3.5" />
                Batal
              </Button>
            </div>
          </div>
        )}

        <Button
          variant="secondary"
          onClick={handleDownloadThumbnail}
          disabled={isExporting}
          className="w-full"
        >
          <ImageDown className="w-4 h-4 text-[#D4AF37]" />
          Download Thumbnail JPG
        </Button>
      </div>

      {/* Export Result Notification */}
      {exportResult && (
        <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/35 space-y-2.5">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div className="text-xs space-y-0.5">
              <p className="font-semibold text-emerald-200">
                Video berhasil dirender!
              </p>
              <p className="text-emerald-300/80">
                Format: {exportResult.extension.toUpperCase()} · {quality} ·{" "}
                {project.ratio}
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              triggerDownload(exportResult.blobUrl, exportResult.filename)
            }
            className="w-full border-emerald-400/35 text-emerald-100 hover:bg-emerald-900/50"
          >
            <Download className="w-3.5 h-3.5" />
            Download Ulang Video
          </Button>
        </div>
      )}

      {exportError && (
        <p className="text-xs text-amber-300 bg-amber-950/40 border border-amber-500/30 rounded-xl px-3 py-2">
          {exportError}
        </p>
      )}

      <div className="h-px bg-[#D4AF37]/12" />

      {/* Save & Manage LocalStorage Templates */}
      <div className="space-y-3">
        <Label>Simpan ke Peramban (LocalStorage)</Label>
        <div className="flex items-center gap-2">
          <Input
            value={saveName}
            onChange={(e) => setSaveName(e.target.value)}
            placeholder="Nama desain baru..."
            className="h-9 text-xs"
          />
          <Button
            variant="secondary"
            size="sm"
            onClick={handleSave}
            className="h-9 px-3 shrink-0"
          >
            <BookmarkPlus className="w-3.5 h-3.5 text-[#D4AF37]" />
            Simpan
          </Button>
        </div>

        {savedNotice && (
          <p className="text-xs text-emerald-300">
            Template berhasil disimpan di LocalStorage browser.
          </p>
        )}

        {savedTemplates.length > 0 && (
          <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
            {savedTemplates.map((tpl) => (
              <div
                key={tpl.id}
                className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-[#071510]/70 border border-[#D4AF37]/15"
              >
                <button
                  type="button"
                  onClick={() => onLoadTemplate(tpl)}
                  className="flex items-center gap-2 text-left min-w-0 flex-1 cursor-pointer group"
                >
                  <FolderOpen className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#F2EDE2] group-hover:text-[#F6E7B4] truncate">
                      {tpl.name}
                    </p>
                    <p className="text-[10px] text-[#8EA397]">
                      {tpl.ratio} · {tpl.duration}s
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  aria-label="Hapus template tersimpan"
                  onClick={() => onDeleteTemplate(tpl.id)}
                  className="p-1 text-[#96AB9F] hover:text-red-400 shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="h-px bg-[#D4AF37]/12" />

      <Button
        variant="outline"
        size="sm"
        onClick={onResetProject}
        className="w-full text-[#C8D4CC]"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        Reset ke Template Awal
      </Button>
    </div>
  );
}
