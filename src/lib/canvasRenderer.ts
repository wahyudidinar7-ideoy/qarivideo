import { BACKGROUND_PRESETS } from "./templates";
import {
  ArabicFontKey,
  ExportQuality,
  IslamicPatternType,
  StudioProject,
  VideoRatio,
} from "./types";

export function getDimensions(ratio: VideoRatio, quality: ExportQuality): {
  width: number;
  height: number;
} {
  const high = quality === "1080p";
  switch (ratio) {
    case "9:16":
      return high ? { width: 1080, height: 1920 } : { width: 720, height: 1280 };
    case "1:1":
      return high ? { width: 1080, height: 1080 } : { width: 720, height: 720 };
    case "16:9":
      return high ? { width: 1920, height: 1080 } : { width: 1280, height: 720 };
  }
}

export function getArabicFontFamily(key: ArabicFontKey): string {
  switch (key) {
    case "amiri":
      return '"Amiri", serif';
    case "scheherazade":
      return '"Scheherazade New", serif';
    case "diwani":
      return '"Aref Ruqaa", serif';
    case "kufi":
      return '"Reem Kufi", sans-serif';
    case "naskh":
      return '"Noto Naskh Arabic", serif';
    case "thuluth":
      return '"Rakkas", "Amiri", serif';
  }
}

function drawIslamicPattern(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  pattern: IslamicPatternType,
  color: string,
  opacity: number
) {
  if (pattern === "none" || opacity <= 0) return;

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, opacity));
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(1, width * 0.0016);

  if (pattern === "star8") {
    const cell = Math.max(90, Math.min(width, height) * 0.16);
    const cols = Math.ceil(width / cell) + 2;
    const rows = Math.ceil(height / cell) + 2;
    for (let r = -1; r < rows; r++) {
      for (let c = -1; c < cols; c++) {
        const cx = c * cell + (r % 2 === 0 ? 0 : cell * 0.5);
        const cy = r * cell * 0.85;
        const rad = cell * 0.36;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.strokeRect(-rad * 0.7, -rad * 0.7, rad * 1.4, rad * 1.4);
        ctx.rotate(Math.PI / 4);
        ctx.strokeRect(-rad * 0.7, -rad * 0.7, rad * 1.4, rad * 1.4);
        ctx.beginPath();
        ctx.arc(0, 0, rad * 0.25, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
  } else if (pattern === "arabesque") {
    const step = Math.max(85, Math.min(width, height) * 0.15);
    const cols = Math.ceil(width / step) + 2;
    const rows = Math.ceil(height / step) + 2;
    for (let r = -1; r < rows; r++) {
      for (let c = -1; c < cols; c++) {
        const cx = c * step;
        const cy = r * step;
        ctx.beginPath();
        ctx.arc(cx, cy, step * 0.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx + step * 0.5, cy + step * 0.5, step * 0.32, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  } else if (pattern === "lattice") {
    const step = Math.max(56, Math.min(width, height) * 0.1);
    ctx.beginPath();
    for (let x = -height; x < width + height; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x + height, height);
      ctx.moveTo(x, height);
      ctx.lineTo(x + height, 0);
    }
    ctx.stroke();
  } else if (pattern === "arch") {
    const archW = width * 0.78;
    const archH = height * 0.78;
    const cx = width / 2;
    const bottom = height * 0.9;
    const top = bottom - archH;

    ctx.lineWidth = Math.max(2, width * 0.003);
    ctx.beginPath();
    ctx.moveTo(cx - archW / 2, bottom);
    ctx.lineTo(cx - archW / 2, top + archW * 0.45);
    ctx.quadraticCurveTo(cx - archW / 2, top, cx, top - archH * 0.06);
    ctx.quadraticCurveTo(cx + archW / 2, top, cx + archW / 2, top + archW * 0.45);
    ctx.lineTo(cx + archW / 2, bottom);
    ctx.closePath();
    ctx.stroke();

    const innerScale = 0.92;
    const iw = archW * innerScale;
    const ih = archH * innerScale;
    const itop = bottom - ih - archH * 0.03;
    ctx.lineWidth = Math.max(1, width * 0.0015);
    ctx.beginPath();
    ctx.moveTo(cx - iw / 2, bottom - archH * 0.03);
    ctx.lineTo(cx - iw / 2, itop + iw * 0.45);
    ctx.quadraticCurveTo(cx - iw / 2, itop, cx, itop - ih * 0.06);
    ctx.quadraticCurveTo(cx + iw / 2, itop, cx + iw / 2, itop + iw * 0.45);
    ctx.lineTo(cx + iw / 2, bottom - archH * 0.03);
    ctx.closePath();
    ctx.stroke();
  }

  ctx.restore();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split("\n");
  const lines: string[] = [];

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      lines.push("");
      continue;
    }
    const words = trimmed.split(/\s+/);
    let current = "";
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

export interface RenderAssets {
  bgImage: HTMLImageElement | null;
  bgVideo: HTMLVideoElement | null;
  logoImage: HTMLImageElement | null;
}

export function renderStudioFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  project: StudioProject,
  currentTime: number,
  assets: RenderAssets
) {
  ctx.clearRect(0, 0, width, height);
  const duration = Math.max(1, project.duration);
  const progress = Math.max(0, Math.min(1, currentTime / duration));

  // 1. Draw Background with blur, brightness, and Ken Burns / Parallax
  ctx.save();
  const filterParts: string[] = [];
  if (project.background.blur > 0) {
    filterParts.push(`blur(${(project.background.blur * width) / 720}px)`);
  }
  if (project.background.brightness !== 100) {
    filterParts.push(`brightness(${project.background.brightness}%)`);
  }
  ctx.filter = filterParts.length > 0 ? filterParts.join(" ") : "none";

  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;
  if (project.background.motion === "kenburns") {
    scale = 1 + progress * 0.12;
  } else if (project.background.motion === "parallax") {
    scale = 1.08;
    offsetX = Math.sin(progress * Math.PI * 2) * width * 0.025;
    offsetY = (progress - 0.5) * height * 0.04;
  }

  ctx.translate(width / 2 + offsetX, height / 2 + offsetY);
  ctx.scale(scale, scale);
  ctx.translate(-width / 2, -height / 2);

  const preset =
    BACKGROUND_PRESETS.find((p) => p.id === project.background.presetId) ||
    BACKGROUND_PRESETS[0];

  const drawCoverMedia = (media: HTMLImageElement | HTMLVideoElement, mw: number, mh: number) => {
    const bleed = project.background.blur > 0 ? 1.06 : 1.0;
    const targetW = width * bleed;
    const targetH = height * bleed;
    const mediaRatio = mw / mh;
    const canvasRatio = targetW / targetH;
    let dw = targetW;
    let dh = targetH;
    if (mediaRatio > canvasRatio) {
      dh = targetH;
      dw = targetH * mediaRatio;
    } else {
      dw = targetW;
      dh = targetW / mediaRatio;
    }
    ctx.drawImage(media, (width - dw) / 2, (height - dh) / 2, dw, dh);
  };

  if (project.background.mode === "upload" && project.background.uploadedMediaUrl) {
    if (
      project.background.uploadedMediaType === "video" &&
      assets.bgVideo &&
      assets.bgVideo.readyState >= 2
    ) {
      drawCoverMedia(
        assets.bgVideo,
        assets.bgVideo.videoWidth || width,
        assets.bgVideo.videoHeight || height
      );
    } else if (assets.bgImage && assets.bgImage.complete && assets.bgImage.naturalWidth > 0) {
      drawCoverMedia(assets.bgImage, assets.bgImage.naturalWidth, assets.bgImage.naturalHeight);
    } else {
      ctx.fillStyle = "#071510";
      ctx.fillRect(0, 0, width, height);
    }
  } else if (project.background.mode === "solid") {
    ctx.fillStyle = project.background.solidColor;
    ctx.fillRect(-width * 0.1, -height * 0.1, width * 1.2, height * 1.2);
    drawIslamicPattern(
      ctx,
      width,
      height,
      project.background.patternType,
      "#D4AF37",
      project.background.patternOpacity / 100
    );
  } else {
    // Preset
    if (
      preset.kind === "image" &&
      assets.bgImage &&
      assets.bgImage.complete &&
      assets.bgImage.naturalWidth > 0
    ) {
      drawCoverMedia(assets.bgImage, assets.bgImage.naturalWidth, assets.bgImage.naturalHeight);
    } else {
      const grad = ctx.createLinearGradient(0, 0, width * 0.4, height);
      grad.addColorStop(0, preset.gradientColors[0]);
      grad.addColorStop(0.55, preset.gradientColors[1]);
      grad.addColorStop(1, preset.gradientColors[2] || preset.gradientColors[0]);
      ctx.fillStyle = grad;
      ctx.fillRect(-width * 0.1, -height * 0.1, width * 1.2, height * 1.2);

      // Subtle golden ambient aura
      const radial = ctx.createRadialGradient(
        width * 0.5,
        height * 0.42,
        width * 0.04,
        width * 0.5,
        height * 0.42,
        width * 0.72
      );
      radial.addColorStop(0, "rgba(212, 175, 55, 0.12)");
      radial.addColorStop(1, "rgba(212, 175, 55, 0)");
      ctx.fillStyle = radial;
      ctx.fillRect(0, 0, width, height);

      drawIslamicPattern(ctx, width, height, preset.pattern, preset.accentColor, 0.24);
    }
  }
  ctx.restore();

  // 2. Dark Overlay Scrim for legibility
  if (project.background.darkOverlay > 0) {
    ctx.save();
    ctx.fillStyle = `rgba(4, 10, 8, ${project.background.darkOverlay / 100})`;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // Subtle decorative inner frame border
  ctx.save();
  const inset = Math.round(Math.min(width, height) * 0.042);
  ctx.strokeStyle = "rgba(212, 175, 55, 0.25)";
  ctx.lineWidth = Math.max(1, width * 0.002);
  ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);
  ctx.restore();

  // 3. Calligraphy Text Block (Arabic + Latin + Translation + Reference)
  const textStart = project.text.textStartTime;
  const elapsedText = Math.max(0, currentTime - textStart);
  const isBeforeText = currentTime < textStart;

  if (!isBeforeText) {
    const scaleFactor = width / 720;
    const paddingX = width * 0.1;
    const maxTextWidth = width - paddingX * 2;

    // Compute visible Arabic text based on animation
    let arabicDisplay = project.text.arabic;
    let blockAlpha = 1;
    if (project.text.animation === "fade") {
      blockAlpha = Math.min(1, elapsedText / 1.4);
    } else if (project.text.animation === "word") {
      const words = project.text.arabic.trim().split(/\s+/).filter(Boolean);
      const revealDur = Math.min(duration * 0.55, Math.max(2.5, words.length * 0.55));
      const count = Math.max(
        1,
        Math.min(words.length, Math.ceil((elapsedText / revealDur) * words.length))
      );
      arabicDisplay = words.slice(0, count).join(" ");
      blockAlpha = Math.min(1, elapsedText / 0.45);
    } else if (project.text.animation === "letter") {
      const chars = Array.from(project.text.arabic);
      const revealDur = Math.min(duration * 0.55, Math.max(2.5, chars.length * 0.09));
      const count = Math.max(
        1,
        Math.min(chars.length, Math.ceil((elapsedText / revealDur) * chars.length))
      );
      arabicDisplay = chars.slice(0, count).join("");
      blockAlpha = Math.min(1, elapsedText / 0.35);
    }

    const measureBlock = (fit: number) => {
      const aSize = Math.max(18, Math.round(project.text.fontSize * scaleFactor * fit));
      const lSize = Math.max(12, Math.round(aSize * 0.36));
      const tSize = Math.max(12, Math.round(aSize * 0.34));
      const rSize = Math.max(11, Math.round(aSize * 0.28));

      ctx.font = `700 ${aSize}px ${getArabicFontFamily(project.text.font)}`;
      const fullALines = wrapLines(ctx, project.text.arabic, maxTextWidth);
      const visALines = wrapLines(ctx, arabicDisplay, maxTextWidth);
      const aLineH = aSize * 1.55;
      const aHeight = fullALines.length * aLineH;

      ctx.font = `italic 500 ${lSize}px "Plus Jakarta Sans", sans-serif`;
      const lLines =
        project.text.showLatin && project.text.latin.trim()
          ? wrapLines(ctx, project.text.latin, maxTextWidth)
          : [];
      const lHeight = lLines.length * (lSize * 1.45);

      ctx.font = `400 ${tSize}px "Plus Jakarta Sans", sans-serif`;
      const tLines =
        project.text.showTranslation && project.text.translation.trim()
          ? wrapLines(ctx, `"${project.text.translation}"`, maxTextWidth)
          : [];
      const tHeight = tLines.length * (tSize * 1.5);

      const rHeight = project.text.reference.trim() ? rSize * 1.8 : 0;
      const totH =
        aHeight +
        (lHeight > 0 ? lHeight + 18 * scaleFactor * fit : 0) +
        (tHeight > 0 ? tHeight + 14 * scaleFactor * fit : 0) +
        (rHeight > 0 ? rHeight + 10 * scaleFactor * fit : 0);

      return {
        arabicFontSize: aSize,
        latinFontSize: lSize,
        transFontSize: tSize,
        refFontSize: rSize,
        visibleArabicLines: visALines,
        arabicLineHeight: aLineH,
        arabicHeight: aHeight,
        latinLines: lLines,
        transLines: tLines,
        totalHeight: totH,
      };
    };

    ctx.save();
    let metrics = measureBlock(1);
    const maxAllowedHeight = height * 0.76;
    if (metrics.totalHeight > maxAllowedHeight && metrics.totalHeight > 0) {
      const fitScale = Math.max(0.42, Math.sqrt(maxAllowedHeight / metrics.totalHeight));
      metrics = measureBlock(fitScale);
      if (metrics.totalHeight > maxAllowedHeight) {
        const secondFit = Math.max(
          0.35,
          fitScale * (maxAllowedHeight / metrics.totalHeight)
        );
        metrics = measureBlock(secondFit);
      }
    }

    const {
      arabicFontSize,
      latinFontSize,
      transFontSize,
      refFontSize,
      visibleArabicLines,
      arabicLineHeight,
      arabicHeight,
      latinLines,
      transLines,
      totalHeight,
    } = metrics;

    let startY = height * 0.5 - totalHeight / 2;
    if (project.text.position === "top") {
      startY = height * 0.14;
    } else if (project.text.position === "bottom") {
      startY = Math.max(height * 0.14, height * 0.86 - totalHeight);
    }

    ctx.globalAlpha = blockAlpha;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    // Draw Arabic Calligraphy
    ctx.direction = "rtl";
    ctx.font = `700 ${arabicFontSize}px ${getArabicFontFamily(project.text.font)}`;
    ctx.fillStyle = project.text.color;

    if (project.text.effect === "glow") {
      ctx.shadowColor = project.text.color;
      ctx.shadowBlur = 22 * scaleFactor;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
    } else if (project.text.effect === "shadow") {
      ctx.shadowColor = "rgba(0, 0, 0, 0.85)";
      ctx.shadowBlur = 14 * scaleFactor;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 5 * scaleFactor;
    } else {
      ctx.shadowBlur = 0;
    }

    let cursorY = startY;
    for (const line of visibleArabicLines) {
      if (project.text.effect === "outline") {
        ctx.lineWidth = Math.max(2, arabicFontSize * 0.06);
        ctx.strokeStyle = "#040B08";
        ctx.strokeText(line, width / 2, cursorY);
      }
      ctx.fillText(line, width / 2, cursorY);
      cursorY += arabicLineHeight;
    }

    // Reset shadow & direction for Latin / Translation
    ctx.direction = "ltr";
    ctx.shadowColor = "rgba(0, 0, 0, 0.65)";
    ctx.shadowBlur = 8 * scaleFactor;
    ctx.shadowOffsetY = 2 * scaleFactor;

    // Subtle divider line
    if (latinLines.length > 0 || transLines.length > 0) {
      cursorY = startY + arabicHeight + 6 * scaleFactor;
      ctx.save();
      ctx.strokeStyle = "rgba(212, 175, 55, 0.45)";
      ctx.lineWidth = Math.max(1, 1.5 * scaleFactor);
      ctx.beginPath();
      ctx.moveTo(width / 2 - 48 * scaleFactor, cursorY);
      ctx.lineTo(width / 2 + 48 * scaleFactor, cursorY);
      ctx.stroke();
      ctx.restore();
      cursorY += 14 * scaleFactor;
    }

    if (latinLines.length > 0) {
      const latinAlpha =
        project.text.animation === "none"
          ? 1
          : Math.min(1, Math.max(0, (elapsedText - 0.5) / 1.0));
      ctx.globalAlpha = blockAlpha * latinAlpha;
      ctx.font = `italic 500 ${latinFontSize}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillStyle = project.text.latinColor;
      for (const line of latinLines) {
        ctx.fillText(line, width / 2, cursorY);
        cursorY += latinFontSize * 1.45;
      }
      cursorY += 12 * scaleFactor;
    }

    if (transLines.length > 0) {
      const transAlpha =
        project.text.animation === "none"
          ? 1
          : Math.min(1, Math.max(0, (elapsedText - 0.9) / 1.1));
      ctx.globalAlpha = blockAlpha * transAlpha;
      ctx.font = `400 ${transFontSize}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillStyle = "rgba(242, 237, 226, 0.92)";
      for (const line of transLines) {
        ctx.fillText(line, width / 2, cursorY);
        cursorY += transFontSize * 1.5;
      }
      cursorY += 10 * scaleFactor;
    }

    if (project.text.reference.trim()) {
      ctx.globalAlpha = blockAlpha * 0.85;
      ctx.font = `600 ${refFontSize}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillStyle = "#D4AF37";
      ctx.fillText(project.text.reference, width / 2, cursorY);
    }

    ctx.restore();
  }

  // 4. Draggable Free Texts
  const scaleFactor = width / 720;
  for (const item of project.text.freeTexts) {
    if (!item.text.trim()) continue;
    ctx.save();
    ctx.font = `600 ${Math.round(item.fontSize * scaleFactor)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = item.color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(0,0,0,0.75)";
    ctx.shadowBlur = 8 * scaleFactor;
    ctx.fillText(item.text, item.x * width, item.y * height);
    ctx.restore();
  }

  // 5. Watermark (Logo + Text)
  if (project.watermark.enabled) {
    ctx.save();
    ctx.globalAlpha = Math.max(0.1, Math.min(1, project.watermark.opacity / 100));

    if (
      project.watermark.logoUrl &&
      assets.logoImage &&
      assets.logoImage.complete &&
      assets.logoImage.naturalWidth > 0
    ) {
      const baseLogoSize = width * 0.14 * project.watermark.logoScale;
      const ratioImg = assets.logoImage.naturalWidth / assets.logoImage.naturalHeight;
      const lw = ratioImg >= 1 ? baseLogoSize : baseLogoSize * ratioImg;
      const lh = ratioImg >= 1 ? baseLogoSize / ratioImg : baseLogoSize;
      const lx = project.watermark.logoX * width - lw / 2;
      const ly = project.watermark.logoY * height - lh / 2;
      ctx.drawImage(assets.logoImage, lx, ly, lw, lh);
    }

    if (project.watermark.text.trim()) {
      const wmSize = Math.round(project.watermark.fontSize * scaleFactor);
      ctx.font = `600 ${wmSize}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillStyle = project.watermark.color;
      ctx.shadowColor = "rgba(0,0,0,0.75)";
      ctx.shadowBlur = 6 * scaleFactor;

      const pad = Math.round(width * 0.065);
      let wx = width / 2;
      let wy = height - pad;
      ctx.textBaseline = "middle";

      switch (project.watermark.position) {
        case "top-left":
          ctx.textAlign = "left";
          wx = pad;
          wy = pad;
          break;
        case "top-right":
          ctx.textAlign = "right";
          wx = width - pad;
          wy = pad;
          break;
        case "bottom-left":
          ctx.textAlign = "left";
          wx = pad;
          wy = height - pad;
          break;
        case "bottom-right":
          ctx.textAlign = "right";
          wx = width - pad;
          wy = height - pad;
          break;
        case "bottom-center":
          ctx.textAlign = "center";
          wx = width / 2;
          wy = height - pad;
          break;
      }
      ctx.fillText(project.watermark.text, wx, wy);
    }
    ctx.restore();
  }
}
