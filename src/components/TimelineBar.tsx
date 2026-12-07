import React from "react";
import { Play, Pause, RotateCcw } from "lucide-react";
import { StudioProject } from "@/src/lib/types";
import { Button } from "./ui/button";
import { Slider } from "./ui/slider";

interface TimelineBarProps {
  project: StudioProject;
  currentTime: number;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onResetPlay: () => void;
  onSeek: (time: number) => void;
  onChangeDuration: (duration: number) => void;
}

function formatSec(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

export function TimelineBar({
  project,
  currentTime,
  isPlaying,
  onTogglePlay,
  onResetPlay,
  onSeek,
  onChangeDuration,
}: TimelineBarProps) {
  const dur = Math.max(15, project.duration);
  const playheadPct = Math.max(0, Math.min(100, (currentTime / dur) * 100));

  const textStartPct = Math.min(95, (project.text.textStartTime / dur) * 100);
  const audioDelayPct =
    project.audio.mode === "none"
      ? 0
      : Math.min(95, (project.audio.delay / dur) * 100);

  const audioEndSec =
    project.audio.mode === "upload" && project.audio.audioDuration > 0
      ? Math.min(dur, project.audio.delay + project.audio.audioDuration)
      : project.audio.mode === "tts"
      ? Math.min(dur, project.audio.delay + Math.max(6, dur * 0.65))
      : 0;
  const audioWidthPct =
    project.audio.mode === "none"
      ? 0
      : Math.max(4, ((audioEndSec - project.audio.delay) / dur) * 100);

  return (
    <div className="w-full rounded-2xl bg-[#0B2019]/85 backdrop-blur-md border border-[#D4AF37]/18 p-4 space-y-3.5 shadow-lg shadow-black/30">
      {/* Transport Controls & Duration Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            onClick={onTogglePlay}
            className="h-9 px-3.5"
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                Jeda
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                Putar
              </>
            )}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onResetPlay}
            className="h-9 px-3"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Ulang
          </Button>
          <span className="ml-1.5 text-xs font-mono-tabular text-[#E5DEC9]">
            {formatSec(currentTime)} <span className="text-[#7E9488]">/</span>{" "}
            {formatSec(dur)}
          </span>
        </div>

        {/* Quick Duration Buttons */}
        <div className="flex items-center gap-1 bg-[#071510]/85 p-1 rounded-xl border border-[#D4AF37]/15">
          {[15, 30, 45, 60].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => onChangeDuration(d)}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono-tabular font-medium transition-colors cursor-pointer ${
                project.duration === d
                  ? "bg-[#143529] text-[#F6E7B4] border border-[#D4AF37]/30"
                  : "text-[#96AB9F] hover:text-[#F2EDE2]"
              }`}
            >
              {d}s
            </button>
          ))}
        </div>
      </div>

      {/* Scrub Slider + Duration Slider */}
      <div className="space-y-1">
        <Slider
          ariaLabel="Posisi waktu preview"
          min={0}
          max={dur}
          step={0.1}
          value={currentTime}
          onChange={onSeek}
        />
      </div>

      {/* 3-Layer Visual Timeline */}
      <div className="relative space-y-1.5 pt-1">
        {/* Playhead vertical line */}
        <div
          className="pointer-events-none absolute top-0 bottom-0 w-px bg-[#F6E7B4]/80 z-10"
          style={{ left: `${playheadPct}%` }}
        />

        {/* Track 1: Background */}
        <div className="flex items-center gap-2 text-[11px]">
          <span className="w-20 shrink-0 text-[#8EA397] truncate">Latar</span>
          <div className="flex-1 h-4 rounded-md bg-[#071510] relative overflow-hidden border border-[#D4AF37]/10">
            <div className="absolute inset-y-0 left-0 right-0 bg-[#153D2F]/80 rounded-md flex items-center px-2">
              <span className="text-[10px] text-[#B7C9BF] truncate">
                {project.background.motion === "kenburns"
                  ? "Ken Burns Zoom"
                  : project.background.motion === "parallax"
                  ? "Parallax Halus"
                  : "Latar Statis"}
              </span>
            </div>
          </div>
        </div>

        {/* Track 2: Calligraphy Text */}
        <div className="flex items-center gap-2 text-[11px]">
          <span className="w-20 shrink-0 text-[#8EA397] truncate">Kaligrafi</span>
          <div className="flex-1 h-4 rounded-md bg-[#071510] relative overflow-hidden border border-[#D4AF37]/10">
            <div
              className="absolute inset-y-0 right-0 bg-[#D4AF37]/25 border border-[#D4AF37]/40 rounded-md flex items-center px-2"
              style={{ left: `${textStartPct}%` }}
            >
              <span className="text-[10px] text-[#F6E7B4] truncate">
                Teks Arab &amp; Arti
              </span>
            </div>
          </div>
        </div>

        {/* Track 3: Qori Audio */}
        <div className="flex items-center gap-2 text-[11px]">
          <span className="w-20 shrink-0 text-[#8EA397] truncate">Suara Qori</span>
          <div className="flex-1 h-4 rounded-md bg-[#071510] relative overflow-hidden border border-[#D4AF37]/10">
            {project.audio.mode !== "none" ? (
              <div
                className="absolute inset-y-0 bg-emerald-500/25 border border-emerald-400/40 rounded-md flex items-center px-2"
                style={{
                  left: `${audioDelayPct}%`,
                  width: `${Math.min(100 - audioDelayPct, audioWidthPct)}%`,
                }}
              >
                <span className="text-[10px] text-emerald-200 truncate">
                  {project.audio.mode === "upload"
                    ? project.audio.uploadedAudioName || "Audio Qori"
                    : "TTS Arab (ar-SA)"}
                </span>
              </div>
            ) : (
              <div className="h-full flex items-center px-2 text-[10px] text-[#698074]">
                Tanpa audio
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Fine Duration Slider (15-60s) */}
      <div className="flex items-center gap-3 pt-1 border-t border-[#D4AF37]/10">
        <span className="text-[11px] text-[#96AB9F] whitespace-nowrap">
          Durasi Total
        </span>
        <Slider
          ariaLabel="Durasi total video"
          min={15}
          max={60}
          step={1}
          value={project.duration}
          onChange={onChangeDuration}
        />
        <span className="text-xs font-mono-tabular text-[#D4AF37] w-9 text-right">
          {project.duration}s
        </span>
      </div>
    </div>
  );
}
