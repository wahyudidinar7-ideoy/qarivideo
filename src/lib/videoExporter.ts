import { BACKGROUND_PRESETS } from "./templates";
import { getDimensions, RenderAssets, renderStudioFrame } from "./canvasRenderer";
import { ExportQuality, StudioProject } from "./types";

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function loadVideo(src: string): Promise<HTMLVideoElement | null> {
  return new Promise((resolve) => {
    const video = document.createElement("video");
    video.crossOrigin = "anonymous";
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.onloadeddata = () => resolve(video);
    video.onerror = () => resolve(null);
    video.src = src;
  });
}

async function prepareAssets(project: StudioProject): Promise<RenderAssets> {
  let bgImage: HTMLImageElement | null = null;
  let bgVideo: HTMLVideoElement | null = null;
  let logoImage: HTMLImageElement | null = null;

  if (project.background.mode === "upload" && project.background.uploadedMediaUrl) {
    if (project.background.uploadedMediaType === "video") {
      bgVideo = await loadVideo(project.background.uploadedMediaUrl);
    } else {
      bgImage = await loadImage(project.background.uploadedMediaUrl);
    }
  } else if (project.background.mode === "preset") {
    const preset = BACKGROUND_PRESETS.find((p) => p.id === project.background.presetId);
    if (preset?.kind === "image" && preset.imageUrl) {
      bgImage = await loadImage(preset.imageUrl);
    }
  }

  if (project.watermark.enabled && project.watermark.logoUrl) {
    logoImage = await loadImage(project.watermark.logoUrl);
  }

  return { bgImage, bgVideo, logoImage };
}

export async function generateThumbnailJpg(
  project: StudioProject,
  quality: ExportQuality
): Promise<string> {
  if (typeof document !== "undefined" && "fonts" in document) {
    await document.fonts.ready;
  }
  const { width, height } = getDimensions(project.ratio, quality);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D tidak didukung browser ini.");

  const assets = await prepareAssets(project);
  const midTime = Math.min(project.duration * 0.65, project.duration / 2 + 1.5);
  renderStudioFrame(ctx, width, height, project, midTime, assets);

  return canvas.toDataURL("image/jpeg", 0.92);
}

export interface ExportResult {
  blobUrl: string;
  mimeType: string;
  extension: "mp4" | "webm";
  filename: string;
}

export async function exportStudioVideo(
  project: StudioProject,
  quality: ExportQuality,
  onProgress: (percent: number) => void,
  abortSignal?: AbortSignal
): Promise<ExportResult> {
  if (typeof document !== "undefined" && "fonts" in document) {
    await document.fonts.ready;
  }

  const { width, height } = getDimensions(project.ratio, quality);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D tidak didukung browser.");

  const assets = await prepareAssets(project);
  if (assets.bgVideo) {
    assets.bgVideo.currentTime = 0;
    await assets.bgVideo.play().catch(() => undefined);
  }

  const fps = 30;
  const videoStream = canvas.captureStream(fps);
  const combinedStream = new MediaStream(videoStream.getVideoTracks());

  // Optional audio mixing from uploaded audio file via Web Audio API
  let audioCtx: AudioContext | null = null;
  let audioSource: AudioBufferSourceNode | null = null;

  if (project.audio.mode === "upload" && project.audio.uploadedAudioUrl) {
    try {
      const response = await fetch(project.audio.uploadedAudioUrl);
      const arrayBuf = await response.arrayBuffer();
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioCtx = new AudioCtx();
      const audioBuffer = await audioCtx.decodeAudioData(arrayBuf);
      const dest = audioCtx.createMediaStreamDestination();
      const gainNode = audioCtx.createGain();
      const targetVol = Math.max(0.001, project.audio.volume / 100);
      const now = audioCtx.currentTime;
      const delaySec = project.audio.delay;
      const totalDur = project.duration;

      if (project.audio.fadeIn) {
        gainNode.gain.setValueAtTime(0.001, now);
        gainNode.gain.setValueAtTime(0.001, now + delaySec);
        gainNode.gain.linearRampToValueAtTime(targetVol, now + delaySec + 1.5);
      } else {
        gainNode.gain.setValueAtTime(targetVol, now);
      }

      if (project.audio.fadeOut && totalDur > 2.5) {
        gainNode.gain.setValueAtTime(targetVol, Math.max(now + delaySec, now + totalDur - 1.8));
        gainNode.gain.linearRampToValueAtTime(0.001, now + totalDur);
      }

      audioSource = audioCtx.createBufferSource();
      audioSource.buffer = audioBuffer;
      audioSource.connect(gainNode);
      gainNode.connect(dest);

      const audioTrack = dest.stream.getAudioTracks()[0];
      if (audioTrack) {
        combinedStream.addTrack(audioTrack);
      }
      audioSource.start(now + delaySec, 0, Math.max(0.1, totalDur - delaySec));
    } catch {
      // Proceed with video-only stream if audio decode fails
    }
  }

  const candidateMimeTypes = [
    "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
    "video/mp4",
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
  ];
  const selectedMime =
    candidateMimeTypes.find((m) => MediaRecorder.isTypeSupported(m)) || "video/webm";
  const isMp4 = selectedMime.startsWith("video/mp4");

  const recorder = new MediaRecorder(combinedStream, {
    mimeType: selectedMime,
    videoBitsPerSecond: quality === "1080p" ? 6_000_000 : 3_200_000,
  });

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  const resultPromise = new Promise<ExportResult>((resolve, reject) => {
    recorder.onstop = () => {
      if (assets.bgVideo) {
        assets.bgVideo.pause();
      }
      if (audioSource) {
        try {
          audioSource.stop();
        } catch {
          // ignore
        }
      }
      if (audioCtx) {
        audioCtx.close().catch(() => undefined);
      }
      if (abortSignal?.aborted) {
        reject(new Error("Export dibatalkan."));
        return;
      }
      const blob = new Blob(chunks, { type: selectedMime });
      const blobUrl = URL.createObjectURL(blob);
      const safeName = project.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      const ext = isMp4 ? "mp4" : "webm";
      resolve({
        blobUrl,
        mimeType: selectedMime,
        extension: ext,
        filename: `${safeName || "kaligrafi-studio"}-${quality}.${ext}`,
      });
    };
    recorder.onerror = () => reject(new Error("Gagal merekam video pada browser."));
  });

  recorder.start(250);

  const totalMs = project.duration * 1000;
  const startWall = performance.now();

  await new Promise<void>((resolve) => {
    const tick = () => {
      if (abortSignal?.aborted) {
        if (recorder.state !== "inactive") recorder.stop();
        resolve();
        return;
      }
      const elapsedMs = performance.now() - startWall;
      const elapsedSec = Math.min(project.duration, elapsedMs / 1000);
      renderStudioFrame(ctx, width, height, project, elapsedSec, assets);

      const pct = Math.min(99, Math.round((elapsedMs / totalMs) * 100));
      onProgress(pct);

      if (elapsedMs >= totalMs) {
        onProgress(100);
        if (recorder.state !== "inactive") {
          recorder.stop();
        }
        resolve();
        return;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  return resultPromise;
}
