import React, { useEffect, useRef, useState } from "react";
import { getDimensions, RenderAssets, renderStudioFrame } from "@/src/lib/canvasRenderer";
import { BACKGROUND_PRESETS } from "@/src/lib/templates";
import { FreeTextItem, StudioProject } from "@/src/lib/types";

interface CalligraphyCanvasProps {
  project: StudioProject;
  currentTime: number;
  isPlaying: boolean;
  onUpdateFreeText: (id: string, patch: Partial<FreeTextItem>) => void;
  onUpdateLogoPosition: (x: number, y: number) => void;
}

type DragTarget =
  | { type: "freeText"; id: string }
  | { type: "logo" }
  | null;

export function CalligraphyCanvas({
  project,
  currentTime,
  isPlaying,
  onUpdateFreeText,
  onUpdateLogoPosition,
}: CalligraphyCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const assetsRef = useRef<RenderAssets>({
    bgImage: null,
    bgVideo: null,
    logoImage: null,
  });
  const [assetsTick, setAssetsTick] = useState(0);
  const [dragTarget, setDragTarget] = useState<DragTarget>(null);

  const dims = getDimensions(project.ratio, "720p");

  // Load background image / video asset when background settings change
  useEffect(() => {
    let cancelled = false;
    let src: string | null = null;
    let isVideo = false;

    if (project.background.mode === "upload" && project.background.uploadedMediaUrl) {
      src = project.background.uploadedMediaUrl;
      isVideo = project.background.uploadedMediaType === "video";
    } else if (project.background.mode === "preset") {
      const preset = BACKGROUND_PRESETS.find((p) => p.id === project.background.presetId);
      if (preset?.kind === "image" && preset.imageUrl) {
        src = preset.imageUrl;
      }
    }

    if (!src) {
      assetsRef.current.bgImage = null;
      if (assetsRef.current.bgVideo) {
        assetsRef.current.bgVideo.pause();
        assetsRef.current.bgVideo = null;
      }
      setAssetsTick((t) => t + 1);
      return;
    }

    if (isVideo) {
      const video = document.createElement("video");
      video.crossOrigin = "anonymous";
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.onloadeddata = () => {
        if (!cancelled) {
          assetsRef.current.bgVideo = video;
          assetsRef.current.bgImage = null;
          setAssetsTick((t) => t + 1);
        }
      };
      video.src = src;
    } else {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        if (!cancelled) {
          assetsRef.current.bgImage = img;
          assetsRef.current.bgVideo = null;
          setAssetsTick((t) => t + 1);
        }
      };
      img.src = src;
    }

    return () => {
      cancelled = true;
    };
  }, [
    project.background.mode,
    project.background.presetId,
    project.background.uploadedMediaUrl,
    project.background.uploadedMediaType,
  ]);

  // Load logo asset
  useEffect(() => {
    let cancelled = false;
    if (!project.watermark.logoUrl) {
      assetsRef.current.logoImage = null;
      setAssetsTick((t) => t + 1);
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (!cancelled) {
        assetsRef.current.logoImage = img;
        setAssetsTick((t) => t + 1);
      }
    };
    img.src = project.watermark.logoUrl;
    return () => {
      cancelled = true;
    };
  }, [project.watermark.logoUrl]);

  // Sync background video playback with studio play state
  useEffect(() => {
    const vid = assetsRef.current.bgVideo;
    if (!vid) return;
    if (isPlaying) {
      vid.play().catch(() => undefined);
    } else {
      vid.pause();
      if (vid.duration && isFinite(vid.duration)) {
        vid.currentTime = currentTime % vid.duration;
      }
    }
  }, [isPlaying, currentTime]);

  // Render live canvas frame
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const renderNow = () => {
      renderStudioFrame(
        ctx,
        dims.width,
        dims.height,
        project,
        currentTime,
        assetsRef.current
      );
    };

    renderNow();
    if (typeof document !== "undefined" && "fonts" in document) {
      document.fonts.ready.then(renderNow).catch(() => undefined);
    }
  }, [project, currentTime, dims.width, dims.height, assetsTick]);

  // Interactive drag handlers for Free Texts and Uploaded Logo
  const getNormalizedCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0.05, Math.min(0.95, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0.05, Math.min(0.95, (e.clientY - rect.top) / rect.height));
    return { x, y };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { x, y } = getNormalizedCoords(e);

    // Check logo hit first if enabled
    if (project.watermark.enabled && project.watermark.logoUrl) {
      const dx = Math.abs(x - project.watermark.logoX);
      const dy = Math.abs(y - project.watermark.logoY);
      if (dx < 0.12 && dy < 0.12) {
        setDragTarget({ type: "logo" });
        e.currentTarget.setPointerCapture(e.pointerId);
        return;
      }
    }

    // Check free texts
    for (let i = project.text.freeTexts.length - 1; i >= 0; i--) {
      const item = project.text.freeTexts[i];
      const dx = Math.abs(x - item.x);
      const dy = Math.abs(y - item.y);
      if (dx < 0.2 && dy < 0.08) {
        setDragTarget({ type: "freeText", id: item.id });
        e.currentTarget.setPointerCapture(e.pointerId);
        return;
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragTarget) return;
    const { x, y } = getNormalizedCoords(e);
    if (dragTarget.type === "logo") {
      onUpdateLogoPosition(x, y);
    } else if (dragTarget.type === "freeText") {
      onUpdateFreeText(dragTarget.id, { x, y });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragTarget) {
      setDragTarget(null);
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
  };

  const aspectClass =
    project.ratio === "9:16"
      ? "aspect-[9/16] max-h-[540px] w-auto"
      : project.ratio === "1:1"
      ? "aspect-square max-h-[480px] w-auto"
      : "aspect-video w-full max-w-[600px]";

  return (
    <div className="relative flex items-center justify-center w-full">
      <div
        className={`relative rounded-2xl overflow-hidden border border-[#D4AF37]/30 bg-[#050E0B] shadow-2xl shadow-black/60 ${aspectClass}`}
      >
        <canvas
          ref={canvasRef}
          width={dims.width}
          height={dims.height}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`w-full h-full block touch-none ${
            dragTarget ? "cursor-grabbing" : "cursor-grab"
          }`}
        />
      </div>
    </div>
  );
}
