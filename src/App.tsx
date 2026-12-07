import React, { useEffect, useRef, useState } from "react";
import {
  Type,
  Volume2,
  Image as ImageIcon,
  ShieldCheck,
  Film,
  Bookmark,
} from "lucide-react";
import { AudioPanel } from "@/src/components/AudioPanel";
import { BackgroundPanel } from "@/src/components/BackgroundPanel";
import { CalligraphyCanvas } from "@/src/components/CalligraphyCanvas";
import { ExportPanel } from "@/src/components/ExportPanel";
import { TextPanel } from "@/src/components/TextPanel";
import { TimelineBar } from "@/src/components/TimelineBar";
import { WatermarkPanel } from "@/src/components/WatermarkPanel";
import { Button } from "@/src/components/ui/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/src/components/ui/tabs";
import { speakArabicQori, stopArabicQori } from "@/src/lib/audioUtils";
import { DEFAULT_PROJECT, READY_TEMPLATES } from "@/src/lib/templates";
import {
  AudioSettings,
  BackgroundSettings,
  FreeTextItem,
  StudioProject,
  TextSettings,
  WatermarkSettings,
} from "@/src/lib/types";

const DRAFT_STORAGE_KEY = "kaligrafi_studio_draft_v1";
const TEMPLATES_STORAGE_KEY = "kaligrafi_studio_templates_v1";

export default function App() {
  const [project, setProject] = useState<StudioProject>(DEFAULT_PROJECT);
  const [savedTemplates, setSavedTemplates] = useState<StudioProject[]>([]);
  const [leftTab, setLeftTab] = useState<"text" | "audio">("text");
  const [rightTab, setRightTab] = useState<"background" | "watermark" | "export">("background");
  const [mobileTab, setMobileTab] = useState<"text" | "audio" | "background" | "watermark" | "export">("text");

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const ttsTimerRef = useRef<number | null>(null);
  const ttsTriggeredRef = useRef(false);
  const rightPanelRef = useRef<HTMLElement | null>(null);

  // Hydrate saved draft & custom templates from LocalStorage
  useEffect(() => {
    try {
      const rawDraft = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (rawDraft) {
        const parsed = JSON.parse(rawDraft) as StudioProject;
        if (parsed && parsed.text && parsed.background && parsed.watermark) {
          setProject(parsed);
        }
      }
      const rawSaved = localStorage.getItem(TEMPLATES_STORAGE_KEY);
      if (rawSaved) {
        const parsedList = JSON.parse(rawSaved) as StudioProject[];
        if (Array.isArray(parsedList)) {
          setSavedTemplates(parsedList);
        }
      }
    } catch {
      // Ignore malformed storage
    }
  }, []);

  // Persist current draft to LocalStorage (skip oversized object URLs)
  useEffect(() => {
    try {
      const serializable: StudioProject = {
        ...project,
        background: {
          ...project.background,
          uploadedMediaUrl:
            project.background.uploadedMediaUrl?.startsWith("blob:")
              ? null
              : project.background.uploadedMediaUrl,
        },
      };
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(serializable));
    } catch {
      // Storage quota exceeded on large uploaded image; ignore gracefully
    }
  }, [project]);

  // Playback timer loop
  useEffect(() => {
    if (!isPlaying) return;
    let last = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setCurrentTime((prev) => {
        const next = prev + dt;
        if (next >= project.duration) {
          setIsPlaying(false);
          stopArabicQori();
          if (audioElRef.current) {
            audioElRef.current.pause();
            audioElRef.current.currentTime = 0;
          }
          return 0;
        }
        return next;
      });
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, project.duration]);

  // Synchronize Qori Audio (Uploaded MP3/WAV or Web Speech API TTS) with preview playback
  useEffect(() => {
    if (!isPlaying) {
      if (ttsTimerRef.current !== null) {
        window.clearTimeout(ttsTimerRef.current);
        ttsTimerRef.current = null;
      }
      ttsTriggeredRef.current = false;
      stopArabicQori();
      if (audioElRef.current) {
        audioElRef.current.pause();
      }
      return;
    }

    // Uploaded Audio Playback
    if (project.audio.mode === "upload" && project.audio.uploadedAudioUrl) {
      if (!audioElRef.current) {
        audioElRef.current = new Audio();
      }
      const el = audioElRef.current;
      if (el.src !== project.audio.uploadedAudioUrl) {
        el.src = project.audio.uploadedAudioUrl;
      }
      const effectiveTime = Math.max(0, currentTime - project.audio.delay);
      if (currentTime >= project.audio.delay) {
        if (el.paused) {
          el.currentTime = effectiveTime;
          el.play().catch(() => undefined);
        }
        // Apply volume + optional fade in / out
        let vol = project.audio.volume / 100;
        if (project.audio.fadeIn && effectiveTime < 1.5) {
          vol *= Math.max(0.05, effectiveTime / 1.5);
        }
        const remaining = project.duration - currentTime;
        if (project.audio.fadeOut && remaining < 1.8) {
          vol *= Math.max(0, remaining / 1.8);
        }
        el.volume = Math.max(0, Math.min(1, vol));
      } else {
        el.pause();
      }
    } else if (
      project.audio.mode === "tts" &&
      !ttsTriggeredRef.current
    ) {
      const waitMs = Math.max(0, (project.audio.delay - currentTime) * 1000);
      ttsTriggeredRef.current = true;
      ttsTimerRef.current = window.setTimeout(() => {
        speakArabicQori(
          project.text.arabic,
          project.audio.qoriStyle,
          project.audio.volume
        );
      }, waitMs);
    }
  }, [
    isPlaying,
    currentTime,
    project.audio.mode,
    project.audio.uploadedAudioUrl,
    project.audio.delay,
    project.audio.volume,
    project.audio.fadeIn,
    project.audio.fadeOut,
    project.audio.qoriStyle,
    project.text.arabic,
    project.duration,
  ]);

  const updateText = (patch: Partial<TextSettings>) => {
    setProject((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      text: { ...prev.text, ...patch },
    }));
  };

  const updateAudio = (patch: Partial<AudioSettings>) => {
    setProject((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      audio: { ...prev.audio, ...patch },
    }));
  };

  const updateBackground = (patch: Partial<BackgroundSettings>) => {
    setProject((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      background: { ...prev.background, ...patch },
    }));
  };

  const updateWatermark = (patch: Partial<WatermarkSettings>) => {
    setProject((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      watermark: { ...prev.watermark, ...patch },
    }));
  };

  const handleUpdateFreeText = (id: string, patch: Partial<FreeTextItem>) => {
    setProject((prev) => ({
      ...prev,
      text: {
        ...prev.text,
        freeTexts: prev.text.freeTexts.map((f) =>
          f.id === id ? { ...f, ...patch } : f
        ),
      },
    }));
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      if (currentTime >= project.duration - 0.1) {
        setCurrentTime(0);
      }
      setIsPlaying(true);
    }
  };

  const handleResetPlay = () => {
    setIsPlaying(false);
    setCurrentTime(0);
    stopArabicQori();
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.currentTime = 0;
    }
  };

  const handleSeek = (time: number) => {
    setCurrentTime(time);
    if (audioElRef.current && project.audio.mode === "upload") {
      audioElRef.current.currentTime = Math.max(0, time - project.audio.delay);
    }
  };

  const handleLoadTemplate = (tpl: StudioProject) => {
    handleResetPlay();
    setProject({
      ...tpl,
      updatedAt: Date.now(),
    });
  };

  const handleSaveTemplate = (name: string) => {
    const entry: StudioProject = {
      ...project,
      id: `custom-${Date.now()}`,
      name,
      updatedAt: Date.now(),
    };
    const next = [entry, ...savedTemplates].slice(0, 12);
    setSavedTemplates(next);
    try {
      localStorage.setItem(TEMPLATES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  };

  const handleDeleteTemplate = (id: string) => {
    const next = savedTemplates.filter((t) => t.id !== id);
    setSavedTemplates(next);
    try {
      localStorage.setItem(TEMPLATES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleResetProject = () => {
    handleResetPlay();
    setProject({ ...DEFAULT_PROJECT, updatedAt: Date.now() });
  };

  const handleFocusExport = () => {
    setRightTab("export");
    setMobileTab("export");
    rightPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Studio Header (3-Zone Contract) */}
      <header className="sticky top-0 z-30 border-b border-[#D4AF37]/16 bg-[#071510]/85 backdrop-blur-xl">
        <div className="max-w-[1440px] mx-auto px-4 lg:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#top"
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none"
          >
            <svg
              viewBox="0 0 36 36"
              className="w-8 h-8 shrink-0 text-[#D4AF37]"
              fill="none"
              aria-hidden="true"
            >
              <rect
                x="7"
                y="7"
                width="22"
                height="22"
                rx="2"
                stroke="currentColor"
                strokeWidth="1.6"
              />
              <rect
                x="7"
                y="7"
                width="22"
                height="22"
                rx="2"
                transform="rotate(45 18 18)"
                stroke="currentColor"
                strokeWidth="1.6"
              />
              <circle cx="18" cy="18" r="4" fill="currentColor" />
            </svg>
            <span className="text-base sm:text-lg font-bold tracking-tight text-[#F6E7B4]">
              Kaligrafi Studio
            </span>
          </a>

          {/* Zone 2: Starter Templates & Quick Actions */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-[#B7C9BF]">
            {READY_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => handleLoadTemplate(tpl)}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#F6E7B4] cursor-pointer py-1 border-b ${
                  project.id === tpl.id
                    ? "text-[#F6E7B4] border-[#D4AF37]"
                    : "border-transparent"
                }`}
              >
                {tpl.name}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleSaveTemplate(project.name)}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 text-[#D4AF37] hover:text-[#F6E7B4] transition-colors cursor-pointer"
            >
              <Bookmark className="w-3.5 h-3.5" />
              Simpan
            </button>
          </nav>

          {/* Zone 3: Primary CTA */}
          <div className="shrink-0">
            <Button
              onClick={handleFocusExport}
              size="sm"
              className="h-9 px-4"
            >
              <Film className="w-3.5 h-3.5" />
              Export Video
            </Button>
          </div>
        </div>
      </header>

      {/* Main 3-Column Video Studio Workspace */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 lg:px-6 py-5">
        {/* Starter Template Selector on Mobile */}
        <div className="flex md:hidden items-center gap-2 overflow-x-auto pb-3 mb-2">
          {READY_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => handleLoadTemplate(tpl)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 border transition-colors ${
                project.id === tpl.id
                  ? "bg-[#143529] text-[#F6E7B4] border-[#D4AF37]/40"
                  : "bg-[#0B2019] text-[#96AB9F] border-[#D4AF37]/15"
              }`}
            >
              {tpl.name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[330px_minmax(0,1fr)_330px] xl:grid-cols-[360px_minmax(0,1fr)_360px] gap-5 items-start">
          {/* LEFT PANEL (Desktop): Text & Audio */}
          <aside className="hidden lg:block rounded-2xl bg-[#0B2019]/85 backdrop-blur-md border border-[#D4AF37]/18 p-4 shadow-xl shadow-black/25">
            <Tabs
              value={leftTab}
              onValueChange={(v) => setLeftTab(v as "text" | "audio")}
            >
              <TabsList className="grid-cols-2">
                <TabsTrigger value="text">
                  <Type className="w-3.5 h-3.5" />
                  Teks Kaligrafi
                </TabsTrigger>
                <TabsTrigger value="audio">
                  <Volume2 className="w-3.5 h-3.5" />
                  Suara Qori
                </TabsTrigger>
              </TabsList>
              <TabsContent value="text" className="max-h-[calc(100vh-210px)] overflow-y-auto pr-1">
                <TextPanel text={project.text} onChange={updateText} />
              </TabsContent>
              <TabsContent value="audio" className="max-h-[calc(100vh-210px)] overflow-y-auto pr-1">
                <AudioPanel
                  audio={project.audio}
                  arabicText={project.text.arabic}
                  videoDuration={project.duration}
                  onChange={updateAudio}
                />
              </TabsContent>
            </Tabs>
          </aside>

          {/* CENTER COLUMN: Live Preview + Timeline */}
          <section className="flex flex-col items-center gap-4 min-w-0">
            <div className="w-full flex items-center justify-between text-xs text-[#96AB9F] px-1">
              <span className="font-medium text-[#E5DEC9] truncate">
                {project.name}
              </span>
              <div className="flex items-center gap-2 shrink-0 font-mono-tabular">
                <span>{project.ratio}</span>
                <span aria-hidden="true">·</span>
                <span>{project.duration}s</span>
                <span aria-hidden="true">·</span>
                <span className="capitalize">{project.text.font}</span>
              </div>
            </div>

            <CalligraphyCanvas
              project={project}
              currentTime={currentTime}
              isPlaying={isPlaying}
              onUpdateFreeText={handleUpdateFreeText}
              onUpdateLogoPosition={(x, y) =>
                updateWatermark({ logoX: x, logoY: y })
              }
            />

            <TimelineBar
              project={project}
              currentTime={currentTime}
              isPlaying={isPlaying}
              onTogglePlay={handleTogglePlay}
              onResetPlay={handleResetPlay}
              onSeek={handleSeek}
              onChangeDuration={(d) =>
                setProject((prev) => ({ ...prev, duration: d }))
              }
            />
          </section>

          {/* RIGHT PANEL (Desktop): Background, Watermark, Export */}
          <aside
            ref={rightPanelRef}
            className="hidden lg:block rounded-2xl bg-[#0B2019]/85 backdrop-blur-md border border-[#D4AF37]/18 p-4 shadow-xl shadow-black/25"
          >
            <Tabs
              value={rightTab}
              onValueChange={(v) =>
                setRightTab(v as "background" | "watermark" | "export")
              }
            >
              <TabsList className="grid-cols-3">
                <TabsTrigger value="background">
                  <ImageIcon className="w-3.5 h-3.5" />
                  Latar
                </TabsTrigger>
                <TabsTrigger value="watermark">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Watermark
                </TabsTrigger>
                <TabsTrigger value="export">
                  <Film className="w-3.5 h-3.5" />
                  Export
                </TabsTrigger>
              </TabsList>
              <TabsContent
                value="background"
                className="max-h-[calc(100vh-210px)] overflow-y-auto pr-1"
              >
                <BackgroundPanel
                  background={project.background}
                  ratio={project.ratio}
                  onChangeRatio={(r) =>
                    setProject((prev) => ({ ...prev, ratio: r }))
                  }
                  onChange={updateBackground}
                />
              </TabsContent>
              <TabsContent
                value="watermark"
                className="max-h-[calc(100vh-210px)] overflow-y-auto pr-1"
              >
                <WatermarkPanel
                  watermark={project.watermark}
                  onChange={updateWatermark}
                />
              </TabsContent>
              <TabsContent
                value="export"
                className="max-h-[calc(100vh-210px)] overflow-y-auto pr-1"
              >
                <ExportPanel
                  project={project}
                  savedTemplates={savedTemplates}
                  onSaveTemplate={handleSaveTemplate}
                  onLoadTemplate={handleLoadTemplate}
                  onDeleteTemplate={handleDeleteTemplate}
                  onResetProject={handleResetProject}
                />
              </TabsContent>
            </Tabs>
          </aside>

          {/* MOBILE / TABLET INSPECTOR (< lg) */}
          <section className="lg:hidden rounded-2xl bg-[#0B2019]/85 backdrop-blur-md border border-[#D4AF37]/18 p-4">
            <Tabs
              value={mobileTab}
              onValueChange={(v) =>
                setMobileTab(
                  v as "text" | "audio" | "background" | "watermark" | "export"
                )
              }
            >
              <TabsList className="grid-cols-5">
                <TabsTrigger value="text">Teks</TabsTrigger>
                <TabsTrigger value="audio">Suara</TabsTrigger>
                <TabsTrigger value="background">Latar</TabsTrigger>
                <TabsTrigger value="watermark">Logo</TabsTrigger>
                <TabsTrigger value="export">Export</TabsTrigger>
              </TabsList>
              <TabsContent value="text">
                <TextPanel text={project.text} onChange={updateText} />
              </TabsContent>
              <TabsContent value="audio">
                <AudioPanel
                  audio={project.audio}
                  arabicText={project.text.arabic}
                  videoDuration={project.duration}
                  onChange={updateAudio}
                />
              </TabsContent>
              <TabsContent value="background">
                <BackgroundPanel
                  background={project.background}
                  ratio={project.ratio}
                  onChangeRatio={(r) =>
                    setProject((prev) => ({ ...prev, ratio: r }))
                  }
                  onChange={updateBackground}
                />
              </TabsContent>
              <TabsContent value="watermark">
                <WatermarkPanel
                  watermark={project.watermark}
                  onChange={updateWatermark}
                />
              </TabsContent>
              <TabsContent value="export">
                <ExportPanel
                  project={project}
                  savedTemplates={savedTemplates}
                  onSaveTemplate={handleSaveTemplate}
                  onLoadTemplate={handleLoadTemplate}
                  onDeleteTemplate={handleDeleteTemplate}
                  onResetProject={handleResetProject}
                />
              </TabsContent>
            </Tabs>
          </section>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#D4AF37]/12 py-4 mt-4">
        <div className="max-w-[1440px] mx-auto px-4 lg:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#8EA397]">
          <span>Kaligrafi Studio — Qori Video Maker</span>
          <span>Dibuat untuk Dakwah</span>
        </div>
      </footer>
    </div>
  );
}
