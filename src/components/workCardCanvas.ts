import type { Project } from "@/data/projects";

export const CARD_CANVAS_W = 2304;
export const CARD_CANVAS_H = 1332;
const CARD_RADIUS = 45;

type CardTheme = {
  isLight: boolean;
  bgTop: string;
  bgBottom: string;
  glow: string;
  glowAlpha: number;
  trimStart: string;
  trimEnd: string;
  dotColor: string;
  ink: string;
  inkSoft: string;
  inkMuted: string;
  taglineColor: string;
  rule: string;
  pillBg: string;
  pillBorder: string;
  pillText: string;
  bentoBg: string;
  bentoBorder: string;
  accentValue: string;
  dashColor: string;
  ctaBg: string;
  ctaBorder: string;
  ctaText: string;
  outerBorder: string;
  chromeBg: string;
  chromePillBg: string;
  chromeText: string;
};

type ProjectCardMeta = {
  category: string;
  metrics: [{ value: string; label: string }, { value: string; label: string }];
  cta: string;
  theme: CardTheme;
};

const PROJECT_CARD_META: Record<string, ProjectCardMeta> = {
  basecase: {
    category: "FULL-STACK ROADMAP",
    metrics: [
      { value: "669", label: "CURATED PROBLEMS" },
      { value: "26", label: "ORDERED TOPICS" },
    ],
    cta: "VIEW PROJECT ↗",
    theme: {
      isLight: false,
      bgTop: "#09090B",
      bgBottom: "#09090B",
      glow: "#FFFFFF",
      glowAlpha: 0.06,
      trimStart: "#FAFAFA",
      trimEnd: "rgba(250, 250, 250, 0.12)",
      dotColor: "rgba(250, 250, 250, 0.055)",
      ink: "#FAFAFA",
      inkSoft: "rgba(250, 250, 250, 0.74)",
      inkMuted: "rgba(250, 250, 250, 0.52)",
      taglineColor: "#A1A1AA",
      rule: "rgba(250, 250, 250, 0.11)",
      pillBg: "rgba(255, 255, 255, 0.04)",
      pillBorder: "rgba(255, 255, 255, 0.14)",
      pillText: "#FAFAFA",
      bentoBg: "rgba(255, 255, 255, 0.032)",
      bentoBorder: "rgba(255, 255, 255, 0.12)",
      accentValue: "#E4E4E7",
      dashColor: "#FAFAFA",
      ctaBg: "#FAFAFA",
      ctaBorder: "#FAFAFA",
      ctaText: "#09090B",
      outerBorder: "rgba(255, 255, 255, 0.16)",
      chromeBg: "#111114",
      chromePillBg: "#09090B",
      chromeText: "rgba(250, 250, 250, 0.72)",
    },
  },
  resumeforge: {
    category: "AI DEVELOPER TOOL",
    metrics: [
      { value: "0 / 13", label: "FABRICATED METRICS" },
      { value: "P1 + P2", label: "5-AXIS 100PT RUBRIC" },
    ],
    cta: "VIEW PROJECT ↗",
    theme: {
      isLight: true,
      bgTop: "#F5F7FA",
      bgBottom: "#ECF1F8",
      glow: "#0071E3",
      glowAlpha: 0.09,
      trimStart: "#0071E3",
      trimEnd: "rgba(0, 113, 227, 0.16)",
      dotColor: "rgba(29, 29, 31, 0.055)",
      ink: "#1D1D1F",
      inkSoft: "#424245",
      inkMuted: "#6E6E73",
      taglineColor: "#0066CC",
      rule: "rgba(29, 29, 31, 0.11)",
      pillBg: "#FFFFFF",
      pillBorder: "rgba(29, 29, 31, 0.12)",
      pillText: "#1D1D1F",
      bentoBg: "rgba(255, 255, 255, 0.88)",
      bentoBorder: "rgba(29, 29, 31, 0.11)",
      accentValue: "#0071E3",
      dashColor: "#0071E3",
      ctaBg: "#0071E3",
      ctaBorder: "#0071E3",
      ctaText: "#FFFFFF",
      outerBorder: "rgba(29, 29, 31, 0.16)",
      chromeBg: "#FFFFFF",
      chromePillBg: "#F1F3F7",
      chromeText: "#424245",
    },
  },
  criclens: {
    category: "COMPUTER VISION",
    metrics: [
      { value: "87.8%", label: "CAL 5-SHOT (84% COV)" },
      { value: "0.125 ρ", label: "CONTRASTIVE SCORER" },
    ],
    cta: "CASE STUDY ↗",
    theme: {
      isLight: true,
      bgTop: "#FFFFFF",
      bgBottom: "#F5F5F7",
      glow: "#0071E3",
      glowAlpha: 0.11,
      trimStart: "#0071E3",
      trimEnd: "#BF5AF2",
      dotColor: "rgba(29, 29, 31, 0.05)",
      ink: "#1D1D1F",
      inkSoft: "#424245",
      inkMuted: "#6E6E73",
      taglineColor: "#0066CC",
      rule: "rgba(29, 29, 31, 0.10)",
      pillBg: "#FFFFFF",
      pillBorder: "rgba(29, 29, 31, 0.12)",
      pillText: "#1D1D1F",
      bentoBg: "rgba(255, 255, 255, 0.88)",
      bentoBorder: "rgba(29, 29, 31, 0.11)",
      accentValue: "#0071E3",
      dashColor: "#0071E3",
      ctaBg: "#0071E3",
      ctaBorder: "#0071E3",
      ctaText: "#FFFFFF",
      outerBorder: "rgba(29, 29, 31, 0.16)",
      chromeBg: "#FFFFFF",
      chromePillBg: "#F1F3F7",
      chromeText: "#424245",
    },
  },
  examen: {
    category: "MULTI-AGENT RAG",
    metrics: [
      { value: "2 AGENTS", label: "STUDY + RESEARCH" },
      { value: "RAG + MCP", label: "CHROMA RERANK" },
    ],
    cta: "CASE STUDY ↗",
    theme: {
      isLight: false,
      bgTop: "#131317",
      bgBottom: "#0E0E12",
      glow: "#7B5CE0",
      glowAlpha: 0.18,
      trimStart: "#7B5CE0",
      trimEnd: "rgba(123, 92, 224, 0.14)",
      dotColor: "rgba(244, 244, 246, 0.055)",
      ink: "#F4F4F6",
      inkSoft: "rgba(244, 244, 246, 0.78)",
      inkMuted: "rgba(244, 244, 246, 0.54)",
      taglineColor: "#B79EFF",
      rule: "rgba(244, 244, 246, 0.10)",
      pillBg: "rgba(255, 255, 255, 0.045)",
      pillBorder: "rgba(244, 244, 246, 0.13)",
      pillText: "#F4F4F6",
      bentoBg: "rgba(255, 255, 255, 0.035)",
      bentoBorder: "rgba(244, 244, 246, 0.11)",
      accentValue: "#B79EFF",
      dashColor: "#7B5CE0",
      ctaBg: "#F4F4F6",
      ctaBorder: "#F4F4F6",
      ctaText: "#111115",
      outerBorder: "rgba(244, 244, 246, 0.15)",
      chromeBg: "#18181E",
      chromePillBg: "#101015",
      chromeText: "rgba(244, 244, 246, 0.72)",
    },
  },
  vayu: {
    category: "ML PIPELINE",
    metrics: [
      { value: "5 MODELS", label: "DELHI ENSEMBLE" },
      { value: "2H SYNC", label: "MODIS + OPEN-METEO" },
    ],
    cta: "VIEW PROJECT ↗",
    theme: {
      isLight: false,
      bgTop: "#0F4D96",
      bgBottom: "#1B66B6",
      glow: "#8FD3FF",
      glowAlpha: 0.22,
      trimStart: "#7DD3FC",
      trimEnd: "rgba(125, 211, 252, 0.18)",
      dotColor: "rgba(255, 255, 255, 0.08)",
      ink: "#FFFFFF",
      inkSoft: "rgba(255, 255, 255, 0.86)",
      inkMuted: "rgba(255, 255, 255, 0.68)",
      taglineColor: "#BAE6FD",
      rule: "rgba(255, 255, 255, 0.20)",
      pillBg: "rgba(10, 26, 48, 0.42)",
      pillBorder: "rgba(255, 255, 255, 0.22)",
      pillText: "#FFFFFF",
      bentoBg: "rgba(10, 26, 48, 0.48)",
      bentoBorder: "rgba(255, 255, 255, 0.20)",
      accentValue: "#7DD3FC",
      dashColor: "#7DD3FC",
      ctaBg: "rgba(10, 26, 48, 0.72)",
      ctaBorder: "rgba(255, 255, 255, 0.36)",
      ctaText: "#FFFFFF",
      outerBorder: "rgba(255, 255, 255, 0.26)",
      chromeBg: "#0D2442",
      chromePillBg: "#081930",
      chromeText: "rgba(255, 255, 255, 0.76)",
    },
  },
};

function hexToRgb(hex: string) {
  const n = parseInt(hex.replace("#", ""), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function rgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function mixHex(hexA: string, hexB: string, weightB: number): string {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const w = Math.max(0, Math.min(1, weightB));
  const r = Math.round(a.r * (1 - w) + b.r * w);
  const g = Math.round(a.g * (1 - w) + b.g * w);
  const bl = Math.round(a.b * (1 - w) + b.b * w);
  return `rgb(${r}, ${g}, ${bl})`;
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function fillRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string | CanvasGradient,
  stroke?: string,
  lineWidth = 1.5
) {
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function drawPill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  h: number,
  label: string,
  opts: {
    font: string;
    padX?: number;
    bg: string;
    border?: string;
    text: string;
    dot?: string;
  }
): number {
  const padX = opts.padX ?? 24;
  ctx.save();
  ctx.font = opts.font;
  const textW = ctx.measureText(label).width;
  const dotSpace = opts.dot ? 22 : 0;
  const w = textW + padX * 2 + dotSpace;
  fillRoundRect(ctx, x, y, w, h, h / 2, opts.bg, opts.border, 1.5);
  if (opts.dot) {
    ctx.beginPath();
    ctx.arc(x + padX + 5, y + h / 2, 6, 0, Math.PI * 2);
    ctx.fillStyle = opts.dot;
    ctx.fill();
  }
  ctx.fillStyle = opts.text;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText(label, x + padX + dotSpace, y + h / 2 + 1);
  ctx.restore();
  return w;
}

/** Wraps text with balanced line widths on 2-line descriptions to prevent orphan words. */
function wrapBalancedLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(" ");
  if (ctx.measureText(text).width <= maxWidth) return [text];

  if (maxLines >= 2 && words.length >= 2) {
    let bestDiff = Infinity;
    let bestSplit: [string, string] | null = null;
    for (let i = 1; i < words.length; i++) {
      const first = words.slice(0, i).join(" ");
      const second = words.slice(i).join(" ");
      const w1 = ctx.measureText(first).width;
      const w2 = ctx.measureText(second).width;
      if (w1 <= maxWidth && w2 <= maxWidth) {
        const diff = Math.abs(w1 - w2);
        if (diff < bestDiff) {
          bestDiff = diff;
          bestSplit = [first, second];
        }
      }
    }
    if (bestSplit) return bestSplit;
  }

  const lines: string[] = [];
  let current = "";
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      lines.push(current || word);
      current = current ? word : "";
      if (lines.length === maxLines) {
        let last = lines[maxLines - 1];
        while (last.length > 0 && ctx.measureText(`${last}…`).width > maxWidth) {
          last = last.slice(0, -1).trimEnd();
        }
        lines[maxLines - 1] = `${last}…`;
        return lines;
      }
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

function drawDotGrid(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  step = 44,
  color = "rgba(243, 242, 237, 0.055)"
) {
  ctx.save();
  ctx.fillStyle = color;
  for (let gx = x + step / 2; gx < x + w; gx += step) {
    for (let gy = y + step / 2; gy < y + h; gy += step) {
      ctx.fillRect(gx, gy, 2.2, 2.2);
    }
  }
  ctx.restore();
}

function drawBaseCaseVisual(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  accent: string,
  displayFont: string,
  bodyFont: string
) {
  const accentSoft = mixHex(accent, "#F3F2ED", 0.45);
  fillRoundRect(ctx, 0, 0, w, h, 28, "#0D1321", "rgba(243, 242, 237, 0.14)", 2);

  // Top browser chrome
  fillRoundRect(ctx, 0, 0, w, 70, 0, "#121A2D");
  ctx.strokeStyle = "rgba(243, 242, 237, 0.08)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 70);
  ctx.lineTo(w, 70);
  ctx.stroke();

  const dotColors = ["#FF5F56", "#FFBD2E", "#27C93F"];
  dotColors.forEach((c, i) => {
    ctx.beginPath();
    ctx.arc(40 + i * 26, 35, 7, 0, Math.PI * 2);
    ctx.fillStyle = c;
    ctx.fill();
  });

  fillRoundRect(ctx, 146, 18, 410, 34, 17, "rgba(255,255,255,0.05)", "rgba(243,242,237,0.08)", 1);
  ctx.font = `500 18px ${bodyFont}`;
  ctx.fillStyle = "rgba(243, 242, 237, 0.65)";
  ctx.textBaseline = "middle";
  ctx.fillText("basecase-red.vercel.app/roadmap", 170, 36);

  drawPill(ctx, w - 266, 17, 36, "NEXT.JS + DRIZZLE", {
    font: `600 15px ${bodyFont}`,
    padX: 18,
    bg: rgba(accent, 0.2),
    border: rgba(accent, 0.55),
    text: accentSoft,
  });

  // Topic Progression Panel
  const pad = 40;
  fillRoundRect(ctx, pad, 102, w - pad * 2, 412, 22, "#121A2C", "rgba(243,242,237,0.09)", 1.5);

  ctx.font = `600 20px ${bodyFont}`;
  ctx.fillStyle = "rgba(243, 242, 237, 0.54)";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("ROADMAP MASTERY", pad + 32, 152);
  ctx.textAlign = "right";
  ctx.fillStyle = accentSoft;
  ctx.fillText("26 STRUCTURED TOPICS", w - pad - 32, 152);
  ctx.textAlign = "left";

  const rows = [
    { name: "01  Arrays & Hashing", count: "42 / 42", pct: 1.0 },
    { name: "02  Two Pointers & Sliding Window", count: "34 / 34", pct: 1.0 },
    { name: "03  Trees, Tries & Graphs", count: "52 / 64", pct: 0.81 },
    { name: "04  Dynamic Programming", count: "38 / 82", pct: 0.46 },
  ];

  rows.forEach((row, idx) => {
    const ry = 186 + idx * 78;
    const barX = pad + 32;
    const barW = w - pad * 2 - 64;
    ctx.font = `600 22px ${bodyFont}`;
    ctx.fillStyle = "#F3F2ED";
    ctx.fillText(row.name, barX, ry + 16);
    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(243, 242, 237, 0.58)";
    ctx.font = `600 20px ${bodyFont}`;
    ctx.fillText(row.count, barX + barW, ry + 16);
    ctx.textAlign = "left";

    fillRoundRect(ctx, barX, ry + 32, barW, 18, 9, "rgba(255,255,255,0.06)");
    const barGrad = ctx.createLinearGradient(barX, 0, barX + barW * row.pct, 0);
    barGrad.addColorStop(0, accent);
    barGrad.addColorStop(1, accentSoft);
    fillRoundRect(ctx, barX, ry + 32, barW * row.pct, 18, 9, barGrad);
  });

  // Bottom Left: 669 Problem Heatmap Mosaic
  const botY = 540;
  const botH = h - botY - 38;
  const leftW = 580;
  fillRoundRect(ctx, pad, botY, leftW, botH, 22, "#121A2C", "rgba(243,242,237,0.09)", 1.5);
  ctx.font = `600 19px ${bodyFont}`;
  ctx.fillStyle = "rgba(243, 242, 237, 0.56)";
  ctx.fillText("669 PROBLEMS · SOLVE MATRIX", pad + 28, botY + 46);

  const cols = 16;
  const cell = 24;
  const gap = 8;
  const gridX = pad + 28;
  const gridY = botY + 76;
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < cols; c++) {
      const v = ((r * 13 + c * 7 + (r ^ c) * 3) % 10) / 10;
      const alpha = r * cols + c < 44 ? (v > 0.3 ? 0.85 : 0.45) : v > 0.62 ? 0.48 : 0.11;
      fillRoundRect(
        ctx,
        gridX + c * (cell + gap),
        gridY + r * (cell + gap),
        cell,
        cell,
        6,
        rgba(accent, alpha)
      );
    }
  }

  // Bottom Right: Contest Tracker Widget
  const rightX = pad + leftW + 24;
  const rightW = w - rightX - pad;
  fillRoundRect(ctx, rightX, botY, rightW, botH, 22, "#15203B", rgba(accent, 0.45), 1.5);
  drawPill(ctx, rightX + 24, botY + 24, 34, "CONTEST TRACKER", {
    font: `600 16px ${bodyFont}`,
    padX: 16,
    bg: rgba(accent, 0.25),
    text: accentSoft,
    dot: "#34D399",
  });
  ctx.font = `800 38px ${displayFont}`;
  ctx.fillStyle = "#F3F2ED";
  ctx.fillText("LeetCode &", rightX + 24, botY + 126);
  ctx.fillText("CodeChef", rightX + 24, botY + 170);
  ctx.font = `500 20px ${bodyFont}`;
  ctx.fillStyle = "rgba(243, 242, 237, 0.65)";
  ctx.fillText("Live club schedule", rightX + 24, botY + 216);
  ctx.fillText("+ personal progress", rightX + 24, botY + 244);
}

function drawResumeForgeVisual(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  accent: string,
  displayFont: string,
  bodyFont: string
) {
  const accentSoft = mixHex(accent, "#F3F2ED", 0.45);
  fillRoundRect(ctx, 0, 0, w, h, 28, "#14110E", "rgba(243, 242, 237, 0.14)", 2);

  // Subtle top bar
  ctx.font = `600 20px ${bodyFont}`;
  ctx.fillStyle = "rgba(243, 242, 237, 0.56)";
  ctx.fillText("RESUME ANALYSIS STUDIO", 40, 56);
  const rfPillFont = `600 16px ${bodyFont}`;
  const rfPillText = "P1+P2 · 4-MODEL CHAIN";
  ctx.font = rfPillFont;
  const rfPillW = ctx.measureText(rfPillText).width + 36;
  drawPill(ctx, w - rfPillW - 38, 28, 40, rfPillText, {
    font: rfPillFont,
    padX: 18,
    bg: rgba(accent, 0.18),
    border: rgba(accent, 0.48),
    text: accentSoft,
  });

  // Left card: Score dial + JD keyword checklist
  const pad = 38;
  const leftW = 416;
  const cardTop = 98;
  const cardH = h - cardTop - 38;
  fillRoundRect(ctx, pad, cardTop, leftW, cardH, 24, "#1C1814", "rgba(243, 242, 237, 0.10)", 1.5);

  ctx.font = `600 19px ${bodyFont}`;
  ctx.fillStyle = "rgba(243, 242, 237, 0.52)";
  ctx.fillText("JD ALIGNMENT", pad + 30, cardTop + 48);

  const cx = pad + leftW / 2;
  const cy = cardTop + 218;
  const radius = 114;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
  ctx.lineWidth = 22;
  ctx.stroke();

  const arcGrad = ctx.createLinearGradient(cx - radius, cy, cx + radius, cy);
  arcGrad.addColorStop(0, accent);
  arcGrad.addColorStop(1, "#34D399");
  ctx.beginPath();
  ctx.arc(cx, cy, radius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * 0.88);
  ctx.strokeStyle = arcGrad;
  ctx.lineWidth = 22;
  ctx.lineCap = "round";
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.font = `800 54px ${displayFont}`;
  ctx.fillStyle = "#F3F2ED";
  ctx.fillText("FIT", cx, cy + 10);
  ctx.font = `600 19px ${bodyFont}`;
  ctx.fillStyle = "#34D399";
  ctx.fillText("REWRITTEN", cx, cy + 44);
  ctx.textAlign = "left";

  // Section breakdown rows inside score card
  const checks = [
    { label: "Impact Verbs", ok: true },
    { label: "JD Keywords", ok: true },
    { label: "Quantified Scope", ok: true },
    { label: "Role Framing", ok: true },
  ];
  checks.forEach((item, idx) => {
    const ry = cardTop + 412 + idx * 66;
    fillRoundRect(ctx, pad + 26, ry, leftW - 52, 50, 14, "rgba(255,255,255,0.04)");
    ctx.beginPath();
    ctx.arc(pad + 52, ry + 25, 9, 0, Math.PI * 2);
    ctx.fillStyle = "#34D399";
    ctx.fill();
    ctx.font = `600 20px ${bodyFont}`;
    ctx.fillStyle = "rgba(243, 242, 237, 0.86)";
    ctx.textBaseline = "middle";
    ctx.fillText(item.label, pad + 76, ry + 26);
    ctx.textBaseline = "alphabetic";
  });

  // Right card: Crisp Light Architectural Paper Sheet (Diff View)
  const rightX = pad + leftW + 26;
  const rightW = w - rightX - pad;
  fillRoundRect(ctx, rightX, cardTop, rightW, cardH, 24, "#FAF8F4", "rgba(12, 14, 18, 0.08)", 1.5);

  ctx.font = `800 24px ${displayFont}`;
  ctx.fillStyle = "#0C0E12";
  ctx.fillText("TARGETED BULLET DIFF", rightX + 36, cardTop + 56);
  ctx.font = `500 19px ${bodyFont}`;
  ctx.fillStyle = "#565C66";
  ctx.fillText("Strong bullets preserved · weak bullets tightened", rightX + 36, cardTop + 88);

  // Kept strong bullet row
  fillRoundRect(ctx, rightX + 36, cardTop + 124, rightW - 72, 108, 16, "#EFECE3");
  ctx.font = `600 17px ${bodyFont}`;
  ctx.fillStyle = "#565C66";
  ctx.fillText("KEPT UNCHANGED", rightX + 60, cardTop + 162);
  fillRoundRect(ctx, rightX + 60, cardTop + 184, rightW - 140, 14, 7, "rgba(12,14,18,0.16)");

  // Weak removed bullet box
  const weakY = cardTop + 260;
  fillRoundRect(ctx, rightX + 36, weakY, rightW - 72, 148, 16, "#FBECEB", "#E6B2AE", 1.5);
  drawPill(ctx, rightX + 58, weakY + 24, 34, "−  WEAK BULLET", {
    font: `600 16px ${bodyFont}`,
    padX: 16,
    bg: "#F3D2CF",
    text: "#8F2D27",
  });
  fillRoundRect(ctx, rightX + 58, weakY + 80, rightW - 150, 14, 7, "rgba(143, 45, 39, 0.28)");
  fillRoundRect(ctx, rightX + 58, weakY + 108, (rightW - 150) * 0.65, 14, 7, "rgba(143, 45, 39, 0.2)");

  // Rewritten sharp bullet box
  const newY = weakY + 182;
  fillRoundRect(ctx, rightX + 36, newY, rightW - 72, 224, 18, "#ECF7F1", "#2F8F62", 2);
  drawPill(ctx, rightX + 58, newY + 26, 36, "+  REWRITTEN FOR JD", {
    font: `600 16px ${bodyFont}`,
    padX: 18,
    bg: "#2F8F62",
    text: "#FAF8F4",
  });
  fillRoundRect(ctx, rightX + 58, newY + 88, rightW - 124, 16, 8, "#0C0E12");
  fillRoundRect(ctx, rightX + 58, newY + 120, (rightW - 124) * 0.84, 16, 8, "rgba(12, 14, 18, 0.72)");
  const p1W = drawPill(ctx, rightX + 58, newY + 158, 36, "ACTIVE VERB", {
    font: `600 15px ${bodyFont}`,
    padX: 14,
    bg: rgba("#D98A32", 0.16),
    text: "#9C5B12",
  });
  drawPill(ctx, rightX + 58 + p1W + 14, newY + 158, 36, "JD ALIGNED", {
    font: `600 15px ${bodyFont}`,
    padX: 14,
    bg: rgba("#2F8F62", 0.16),
    text: "#1B6342",
  });
}

function drawCricLensVisual(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  accent: string,
  displayFont: string,
  bodyFont: string
) {
  const accentSoft = mixHex(accent, "#F3F2ED", 0.45);
  fillRoundRect(ctx, 0, 0, w, h, 28, "#09100D", rgba(accent, 0.28), 2);

  // Top telemetry header
  drawPill(ctx, 36, 28, 38, "YOLO11 · STRIKER LOCK", {
    font: `600 16px ${bodyFont}`,
    padX: 16,
    bg: rgba(accent, 0.18),
    border: rgba(accent, 0.5),
    text: accentSoft,
    dot: "#34D399",
  });
  ctx.font = `600 19px ${bodyFont}`;
  ctx.fillStyle = "rgba(243, 242, 237, 0.58)";
  ctx.textAlign = "right";
  ctx.fillText("VITPOSE 17-PT  ·  T=32  ·  480P", w - 36, 54);
  ctx.textAlign = "left";

  // Left CV Pose Viewport
  const pad = 36;
  const vpW = 592;
  const vpY = 94;
  const vpH = h - vpY - 36;
  fillRoundRect(ctx, pad, vpY, vpW, vpH, 22, "#0D1713", rgba(accent, 0.32), 1.5);

  // Subtle pitch calibration perspective lines
  ctx.save();
  roundRectPath(ctx, pad, vpY, vpW, vpH, 22);
  ctx.clip();
  ctx.strokeStyle = rgba(accent, 0.14);
  ctx.lineWidth = 1.5;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(pad + vpW / 2 + i * 36, vpY + vpH * 0.44);
    ctx.lineTo(pad + vpW / 2 + i * 135, vpY + vpH);
    ctx.stroke();
  }
  // Crease line
  ctx.beginPath();
  ctx.moveTo(pad, vpY + vpH - 96);
  ctx.lineTo(pad + vpW, vpY + vpH - 96);
  ctx.stroke();

  // Dashed swing arc behind batter
  ctx.save();
  ctx.setLineDash([10, 10]);
  ctx.strokeStyle = rgba(accentSoft, 0.45);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(pad + 300, vpY + 340, 200, Math.PI * 0.15, Math.PI * 0.92);
  ctx.stroke();
  ctx.restore();

  // Corner tracking bounding box around striker
  const bx = pad + 114;
  const by = vpY + 86;
  const bw = 364;
  const bh = 556;
  const arm = 34;
  ctx.strokeStyle = "#34D399";
  ctx.lineWidth = 3.5;
  const corners = [
    [bx, by, 1, 1],
    [bx + bw, by, -1, 1],
    [bx, by + bh, 1, -1],
    [bx + bw, by + bh, -1, -1],
  ];
  corners.forEach(([cx, cy, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(cx + dx * arm, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + dy * arm);
    ctx.stroke();
  });

  drawPill(ctx, bx + 12, by - 17, 34, "STRIKER  P≥0.90", {
    font: `600 15px ${bodyFont}`,
    padX: 14,
    bg: "#2F8F62",
    text: "#F3F2ED",
  });

  // Stylized 17-joint Cricket Batter Pose Skeleton (forward cover-drive silhouette)
  const pts: Record<string, [number, number]> = {
    head: [pad + 292, vpY + 150],
    neck: [pad + 292, vpY + 206],
    lSh: [pad + 236, vpY + 230],
    rSh: [pad + 344, vpY + 224],
    lElb: [pad + 216, vpY + 308],
    rElb: [pad + 372, vpY + 298],
    hands: [pad + 286, vpY + 356],
    hipC: [pad + 298, vpY + 392],
    lHip: [pad + 266, vpY + 394],
    rHip: [pad + 332, vpY + 394],
    lKnee: [pad + 220, vpY + 498],
    rKnee: [pad + 374, vpY + 494],
    lAnk: [pad + 194, vpY + 602],
    rAnk: [pad + 396, vpY + 602],
  };

  // Bat blade angled cleanly forward-downward
  ctx.strokeStyle = "#F3F2ED";
  ctx.lineWidth = 14;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(pts.hands[0] + 10, pts.hands[1] - 18);
  ctx.lineTo(pts.hands[0] - 96, pts.hands[1] + 206);
  ctx.stroke();
  ctx.strokeStyle = accentSoft;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(pts.hands[0] + 26, pts.hands[1] - 48);
  ctx.lineTo(pts.hands[0], pts.hands[1] + 2);
  ctx.stroke();

  const bones: [string, string][] = [
    ["head", "neck"],
    ["lSh", "rSh"],
    ["neck", "hipC"],
    ["lSh", "lElb"],
    ["lElb", "hands"],
    ["rSh", "rElb"],
    ["rElb", "hands"],
    ["lHip", "rHip"],
    ["lHip", "lKnee"],
    ["lKnee", "lAnk"],
    ["rHip", "rKnee"],
    ["rKnee", "rAnk"],
  ];

  ctx.strokeStyle = "#34D399";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  bones.forEach(([a, b]) => {
    const [x1, y1] = pts[a];
    const [x2, y2] = pts[b];
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  });

  Object.entries(pts).forEach(([k, [jx, jy]]) => {
    ctx.beginPath();
    ctx.arc(jx, jy, k === "head" ? 18 : 8, 0, Math.PI * 2);
    ctx.fillStyle = k === "head" ? "rgba(52, 211, 153, 0.2)" : "#F3F2ED";
    ctx.fill();
    if (k === "head") {
      ctx.strokeStyle = "#34D399";
      ctx.lineWidth = 3.5;
      ctx.stroke();
    }
  });
  ctx.restore();

  // Right Column: Classification + Per-Body-Part Scorer
  const rightX = pad + vpW + 26;
  const rightW = w - rightX - pad;

  fillRoundRect(ctx, rightX, vpY, rightW, 214, 22, "#121E19", rgba(accent, 0.4), 1.5);
  ctx.font = `600 18px ${bodyFont}`;
  ctx.fillStyle = "rgba(243, 242, 237, 0.56)";
  ctx.fillText("LSTM SHOT CLASSIFIER", rightX + 28, vpY + 46);
  ctx.font = `800 44px ${displayFont}`;
  ctx.fillStyle = "#F3F2ED";
  ctx.fillText("Cover Drive", rightX + 28, vpY + 108);
  drawPill(ctx, rightX + 28, vpY + 138, 42, "78.5% 8-SHOT · 87.8% CAL", {
    font: `600 17px ${bodyFont}`,
    padX: 18,
    bg: rgba(accent, 0.22),
    text: accentSoft,
  });

  // 5-part Technique Bars
  const scoreY = vpY + 238;
  const scoreH = vpH - 238;
  fillRoundRect(ctx, rightX, scoreY, rightW, scoreH, 22, "#121E19", "rgba(243,242,237,0.10)", 1.5);
  ctx.font = `600 18px ${bodyFont}`;
  ctx.fillStyle = "rgba(243, 242, 237, 0.56)";
  ctx.fillText("CONTRASTIVE PART SCORING", rightX + 28, scoreY + 46);

  const parts = [
    { name: "HEAD POSITION", pct: 0.88 },
    { name: "SHOULDERS", pct: 0.84 },
    { name: "HANDS / BAT ARC", pct: 0.81 },
    { name: "HIPS ROTATION", pct: 0.76 },
    { name: "FEET / STRIDE", pct: 0.79 },
  ];
  parts.forEach((part, idx) => {
    const py = scoreY + 86 + idx * 78;
    const bwPart = rightW - 56;
    ctx.font = `600 18px ${bodyFont}`;
    ctx.fillStyle = "rgba(243, 242, 237, 0.86)";
    ctx.fillText(part.name, rightX + 28, py + 16);
    fillRoundRect(ctx, rightX + 28, py + 32, bwPart, 16, 8, "rgba(255,255,255,0.06)");
    fillRoundRect(ctx, rightX + 28, py + 32, bwPart * part.pct, 16, 8, accent);
  });
}

function drawExamenVisual(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  accent: string,
  displayFont: string,
  bodyFont: string
) {
  const accentSoft = mixHex(accent, "#F3F2ED", 0.45);
  fillRoundRect(ctx, 0, 0, w, h, 28, "#0E0D18", rgba(accent, 0.28), 2);

  // Header bar
  ctx.font = `600 19px ${bodyFont}`;
  ctx.fillStyle = "rgba(243, 242, 237, 0.56)";
  ctx.fillText("STRUCTURE-AWARE RAG PIPELINE", 40, 56);
  drawPill(ctx, w - 236, 28, 38, "LANGGRAPH + MCP", {
    font: `600 16px ${bodyFont}`,
    padX: 16,
    bg: rgba(accent, 0.2),
    border: rgba(accent, 0.52),
    text: accentSoft,
  });

  const pad = 38;
  // Row 1 Left: Parsed PDF Outline Tree
  const r1Y = 98;
  const r1H = 242;
  const leftW = 504;
  fillRoundRect(ctx, pad, r1Y, leftW, r1H, 20, "#151424", "rgba(243,242,237,0.12)", 1.5);
  ctx.font = `600 17px ${bodyFont}`;
  ctx.fillStyle = "rgba(243, 242, 237, 0.5)";
  ctx.fillText("TEXTBOOK.PDF · PARSED OUTLINE", pad + 26, r1Y + 42);

  const sections = [
    { label: "§ 2.1  Dense Vector Retrieval", active: false },
    { label: "§ 2.2  Cross-Encoder Rerank", active: true },
    { label: "§ 2.3  Cited Section Teach-Back", active: false },
  ];
  sections.forEach((sec, idx) => {
    const sy = r1Y + 66 + idx * 54;
    fillRoundRect(
      ctx,
      pad + 22,
      sy,
      leftW - 44,
      44,
      12,
      sec.active ? rgba(accent, 0.24) : "rgba(255,255,255,0.03)",
      sec.active ? accent : undefined,
      1.5
    );
    ctx.font = `${sec.active ? 600 : 500} 19px ${bodyFont}`;
    ctx.fillStyle = sec.active ? "#F3F2ED" : "rgba(243, 242, 237, 0.65)";
    ctx.textBaseline = "middle";
    ctx.fillText(sec.label, pad + 38, sy + 23);
    ctx.textBaseline = "alphabetic";
  });

  // Flow connector arrow Row 1 Left -> Right
  ctx.strokeStyle = accentSoft;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(pad + leftW + 10, r1Y + r1H / 2);
  ctx.lineTo(pad + leftW + 52, r1Y + r1H / 2);
  ctx.stroke();

  // Row 1 Right: ChromaDB + Cross-Encoder Reranking Stage
  const rightX = pad + leftW + 62;
  const rightW = w - rightX - pad;
  fillRoundRect(ctx, rightX, r1Y, rightW, r1H, 20, "#151424", "rgba(243,242,237,0.12)", 1.5);
  ctx.font = `600 17px ${bodyFont}`;
  ctx.fillStyle = "rgba(243, 242, 237, 0.5)";
  ctx.fillText("CHROMADB · TOP-K RERANK", rightX + 26, r1Y + 42);

  const chunks = [0.92, 0.84, 0.68, 0.42];
  chunks.forEach((score, idx) => {
    const cy = r1Y + 74 + idx * 38;
    fillRoundRect(ctx, rightX + 26, cy, rightW - 52, 22, 8, "rgba(255,255,255,0.05)");
    fillRoundRect(
      ctx,
      rightX + 26,
      cy,
      (rightW - 52) * score,
      22,
      8,
      idx < 2 ? accent : rgba(accent, 0.38)
    );
  });

  // Row 2: Two Split Agents side-by-side
  const r2Y = r1Y + r1H + 26;
  const r2H = 146;
  const agentW = (w - pad * 2 - 26) / 2;

  const agents = [
    { name: "STUDY AGENT", role: "Section-by-section faithful tutor", active: true },
    { name: "RESEARCH AGENT", role: "Multi-source cited synthesis", active: false },
  ];
  agents.forEach((ag, idx) => {
    const ax = pad + idx * (agentW + 26);
    fillRoundRect(
      ctx,
      ax,
      r2Y,
      agentW,
      r2H,
      20,
      ag.active ? "#1B1732" : "#151424",
      ag.active ? accent : "rgba(243,242,237,0.14)",
      ag.active ? 2 : 1.5
    );
    drawPill(ctx, ax + 24, r2Y + 24, 34, ag.name, {
      font: `600 16px ${bodyFont}`,
      padX: 16,
      bg: ag.active ? rgba(accent, 0.28) : "rgba(255,255,255,0.06)",
      text: ag.active ? accentSoft : "rgba(243,242,237,0.8)",
      dot: ag.active ? accentSoft : undefined,
    });
    ctx.font = `600 22px ${bodyFont}`;
    ctx.fillStyle = "#F3F2ED";
    ctx.fillText(ag.role, ax + 24, r2Y + 104);
  });

  // Row 3: Grounded Response Card + MCP Tools
  const r3Y = r2Y + r2H + 26;
  const r3H = h - r3Y - 38;
  fillRoundRect(ctx, pad, r3Y, w - pad * 2, r3H, 22, "#151424", rgba(accent, 0.35), 1.5);

  ctx.font = `800 28px ${displayFont}`;
  ctx.fillStyle = "#F3F2ED";
  ctx.fillText("Grounded Teach-Back Output", pad + 32, r3Y + 58);

  // Structured lines with inline citation chip
  fillRoundRect(ctx, pad + 32, r3Y + 90, w - pad * 2 - 300, 16, 8, "rgba(243,242,237,0.72)");
  fillRoundRect(ctx, pad + 32, r3Y + 124, w - pad * 2 - 380, 16, 8, "rgba(243,242,237,0.44)");
  drawPill(ctx, w - pad - 248, r3Y + 106, 38, "[§ 2.2 CITED]", {
    font: `600 16px ${bodyFont}`,
    padX: 18,
    bg: accent,
    text: "#F3F2ED",
  });

  // Bottom MCP Tool Dock inside card
  const mcpY = r3Y + r3H - 70;
  ctx.font = `600 16px ${bodyFont}`;
  ctx.fillStyle = "rgba(243, 242, 237, 0.5)";
  const mcpLabel = "MCP TOOL SERVERS";
  ctx.fillText(mcpLabel, pad + 32, mcpY + 26);

  let toolX = pad + 32 + ctx.measureText(mcpLabel).width + 26;
  ["NOTES TOOL", "QUIZ ENGINE", "LIVE SEARCH"].forEach((tool) => {
    const tw = drawPill(ctx, toolX, mcpY + 2, 42, tool, {
      font: `600 16px ${bodyFont}`,
      padX: 18,
      bg: rgba(accent, 0.16),
      border: rgba(accent, 0.42),
      text: accentSoft,
    });
    toolX += tw + 16;
  });
}

function drawVayuVisual(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  accent: string,
  displayFont: string,
  bodyFont: string
) {
  const accentSoft = mixHex(accent, "#F3F2ED", 0.45);
  fillRoundRect(ctx, 0, 0, w, h, 28, "#081217", rgba(accent, 0.28), 2);

  // Header telemetry bar
  drawPill(ctx, 36, 28, 38, "DELHI NCR  ·  5 REGIONS", {
    font: `600 16px ${bodyFont}`,
    padX: 16,
    bg: rgba(accent, 0.18),
    border: rgba(accent, 0.5),
    text: accentSoft,
    dot: "#34D399",
  });
  ctx.font = `600 18px ${bodyFont}`;
  ctx.fillStyle = "rgba(243, 242, 237, 0.58)";
  ctx.textAlign = "right";
  ctx.fillText("MODIS + SENTINEL-5P  ·  2H SYNC", w - 36, 54);
  ctx.textAlign = "left";

  // Main Forecast Graph Viewport
  const pad = 36;
  const gY = 94;
  const gW = w - pad * 2;
  const gH = 516;
  fillRoundRect(ctx, pad, gY, gW, gH, 22, "#0C181F", "rgba(243,242,237,0.10)", 1.5);

  ctx.font = `600 18px ${bodyFont}`;
  ctx.fillStyle = "rgba(243, 242, 237, 0.54)";
  ctx.fillText("PM2.5 ENSEMBLE FORECAST (EXPM1 SCALE)", pad + 32, gY + 46);
  ctx.textAlign = "right";
  ctx.fillStyle = accentSoft;
  ctx.fillText("ROBUSTSCALER [-8, 8]", pad + gW - 32, gY + 46);
  ctx.textAlign = "left";

  // Plot geometry
  const pX = pad + 88;
  const pY = gY + 92;
  const pW = gW - 126;
  const pH = gH - 156;

  // Horizontal grid lines + unit labels
  ["300", "200", "100", "0"].forEach((lbl, idx) => {
    const ly = pY + (idx * pH) / 3;
    ctx.strokeStyle = "rgba(243, 242, 237, 0.07)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pX, ly);
    ctx.lineTo(pX + pW, ly);
    ctx.stroke();
    ctx.font = `500 16px ${bodyFont}`;
    ctx.fillStyle = "rgba(243, 242, 237, 0.42)";
    ctx.textAlign = "right";
    ctx.fillText(lbl, pX - 16, ly + 5);
  });
  ctx.textAlign = "left";

  // NOW dashed divider
  const nowX = pX + pW * 0.56;
  ctx.save();
  ctx.setLineDash([8, 8]);
  ctx.strokeStyle = "rgba(243, 242, 237, 0.25)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(nowX, pY);
  ctx.lineTo(nowX, pY + pH);
  ctx.stroke();
  ctx.restore();

  ctx.font = `600 15px ${bodyFont}`;
  ctx.fillStyle = "rgba(243, 242, 237, 0.52)";
  ctx.fillText("OBSERVED", pX + 12, pY + pH + 30);
  ctx.fillStyle = accentSoft;
  ctx.fillText("FORECAST (+2H ENGINE)", nowX + 16, pY + pH + 30);

  // Plot curve points across 0..1
  const pts: [number, number][] = [
    [0.0, 0.62],
    [0.14, 0.52],
    [0.28, 0.68],
    [0.42, 0.42],
    [0.56, 0.36],
    [0.7, 0.26],
    [0.85, 0.32],
    [1.0, 0.22],
  ].map(([ux, uy]) => [pX + ux * pW, pY + uy * pH]);

  const drawSpline = () => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2;
      const my = (pts[i][1] + pts[i + 1][1]) / 2;
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last[0], last[1]);
  };

  // Shaded area fill
  drawSpline();
  ctx.lineTo(pX + pW, pY + pH);
  ctx.lineTo(pX, pY + pH);
  ctx.closePath();
  const areaGrad = ctx.createLinearGradient(0, pY, 0, pY + pH);
  areaGrad.addColorStop(0, rgba(accent, 0.36));
  areaGrad.addColorStop(1, rgba(accent, 0.02));
  ctx.fillStyle = areaGrad;
  ctx.fill();

  // Companion ensemble model traces in forecast zone
  [-26, 22, -12, 14].forEach((offsetY, i) => {
    ctx.beginPath();
    ctx.moveTo(nowX, pts[4][1]);
    ctx.quadraticCurveTo(
      pX + pW * 0.78,
      pts[5][1] + offsetY,
      pX + pW,
      pts[7][1] + offsetY * 1.15
    );
    ctx.strokeStyle = rgba(accentSoft, 0.22 + i * 0.04);
    ctx.lineWidth = 2;
    ctx.stroke();
  });

  // Primary ensemble trace
  drawSpline();
  ctx.strokeStyle = accentSoft;
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.stroke();

  // Active node marker at forecast transition
  const nodeX = pts[5][0];
  const nodeY = pts[5][1];
  ctx.beginPath();
  ctx.arc(nodeX, nodeY, 18, 0, Math.PI * 2);
  ctx.fillStyle = rgba(accent, 0.3);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(nodeX, nodeY, 8, 0, Math.PI * 2);
  ctx.fillStyle = "#F3F2ED";
  ctx.fill();

  // Bottom 5-Model Pipeline Row
  const mY = gY + gH + 26;
  const mH = h - mY - 36;
  const models = ["CATBOOST", "LIGHTGBM", "XGBOOST", "RF", "GRU"];
  const gap = 16;
  const mW = (gW - gap * (models.length - 1)) / models.length;
  models.forEach((model, idx) => {
    const mx = pad + idx * (mW + gap);
    fillRoundRect(ctx, mx, mY, mW, mH, 18, "#0C181F", rgba(accent, 0.28), 1.5);
    fillRoundRect(ctx, mx + 22, mY + 26, 48, 7, 3.5, accent);
    ctx.font = `800 22px ${displayFont}`;
    ctx.fillStyle = "#F3F2ED";
    ctx.fillText(model, mx + 22, mY + 86);
    ctx.font = `600 15px ${bodyFont}`;
    ctx.fillStyle = "rgba(243, 242, 237, 0.5)";
    ctx.fillText("ACTIVE", mx + 22, mY + 122);
  });
}

function drawProjectVisual(
  ctx: CanvasRenderingContext2D,
  id: string,
  accent: string,
  x: number,
  y: number,
  w: number,
  h: number,
  displayFont: string,
  bodyFont: string
) {
  ctx.save();
  ctx.translate(x, y);
  roundRectPath(ctx, 0, 0, w, h, 28);
  ctx.clip();

  if (id === "basecase") {
    drawBaseCaseVisual(ctx, w, h, accent, displayFont, bodyFont);
  } else if (id === "resumeforge") {
    drawResumeForgeVisual(ctx, w, h, accent, displayFont, bodyFont);
  } else if (id === "criclens") {
    drawCricLensVisual(ctx, w, h, accent, displayFont, bodyFont);
  } else if (id === "examen") {
    drawExamenVisual(ctx, w, h, accent, displayFont, bodyFont);
  } else if (id === "vayu") {
    drawVayuVisual(ctx, w, h, accent, displayFont, bodyFont);
  }

  ctx.restore();
}

function getWindowLabel(p: Project): string {
  if (p.href !== "#") {
    try {
      return new URL(p.href).host;
    } catch {
      return p.href;
    }
  }
  return p.id === "criclens" ? "criclens · localhost:8000" : "examen · study + research";
}

function drawBrowserScreenshot(
  ctx: CanvasRenderingContext2D,
  p: Project,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  bodyFont: string,
  theme: CardTheme
) {
  const chromeH = 54;
  ctx.save();
  ctx.shadowColor = theme.isLight ? "rgba(15, 23, 42, 0.14)" : "rgba(0, 0, 0, 0.5)";
  ctx.shadowBlur = theme.isLight ? 24 : 32;
  ctx.shadowOffsetY = theme.isLight ? 8 : 10;
  fillRoundRect(ctx, x, y, w, h, 26, theme.chromeBg);
  ctx.restore();

  ctx.save();
  ctx.translate(x, y);
  roundRectPath(ctx, 0, 0, w, h, 26);
  ctx.clip();

  // macOS-style browser chrome strip matched to card theme
  ctx.fillStyle = theme.chromeBg;
  ctx.fillRect(0, 0, w, chromeH);

  const dots = ["#FF5F56", "#FFBD2E", "#27C93F"];
  dots.forEach((c, i) => {
    ctx.beginPath();
    ctx.arc(30 + i * 22, chromeH / 2, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = c;
    ctx.fill();
  });

  const label = getWindowLabel(p);
  ctx.font = `500 16px ${bodyFont}`;
  const pillW = Math.min(w - 280, Math.max(280, ctx.measureText(label).width + 52));
  const pillX = (w - pillW) / 2;
  fillRoundRect(
    ctx,
    pillX,
    11,
    pillW,
    32,
    16,
    theme.chromePillBg,
    theme.rule,
    1
  );
  ctx.fillStyle = theme.chromeText;
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.fillText(label, w / 2, chromeH / 2 + 1, pillW - 24);
  ctx.textAlign = "right";
  ctx.font = `600 13px ${bodyFont}`;
  ctx.fillStyle = theme.inkMuted;
  ctx.fillText(p.status === "live" ? "LIVE UI" : "APP UI", w - 26, chromeH / 2 + 1);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  ctx.strokeStyle = theme.rule;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, chromeH);
  ctx.lineTo(w, chromeH);
  ctx.stroke();

  // Render real homepage screenshot cleanly via top-anchored cover fit
  const innerH = h - chromeH;
  const srcW = img.naturalWidth;
  const srcH =
    p.id === "resumeforge" ? Math.round(img.naturalHeight * 0.87) : img.naturalHeight;
  const srcAspect = srcW / srcH;
  const dstAspect = w / innerH;
  let sx = 0;
  const sy = 0;
  let sw = srcW;
  let sh = srcH;

  if (srcAspect > dstAspect) {
    sw = Math.round(srcH * dstAspect);
    sx = Math.round((srcW - sw) / 2);
  } else {
    sh = Math.round(srcW / dstAspect);
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, sx, sy, sw, sh, 0, chromeH, w, innerH);

  // Crisp subtle hairline frame
  ctx.strokeStyle = theme.outerBorder;
  ctx.lineWidth = 2;
  roundRectPath(ctx, 1, 1, w - 2, h - 2, 25);
  ctx.stroke();

  ctx.restore();
}

export function paintCardCanvas(
  canvas: HTMLCanvasElement,
  p: Project,
  index: number,
  totalCount: number,
  displayFont: string,
  bodyFont: string,
  screenshot?: HTMLImageElement | null
) {
  const W = CARD_CANVAS_W;
  const H = CARD_CANVAS_H;
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.clearRect(0, 0, W, H);
  ctx.save();
  roundRectPath(ctx, 0, 0, W, H, CARD_RADIUS);
  ctx.clip();

  const meta = PROJECT_CARD_META[p.id] ?? {
    category: "ENGINEERING BUILD",
    metrics: [
      { value: p.period.toUpperCase(), label: "TIMELINE" },
      { value: p.status.toUpperCase(), label: "RELEASE" },
    ],
    cta: p.href === "#" ? "DETAILS ↗" : "VIEW PROJECT ↗",
  };
  const theme = meta.theme;

  // Project-matched card backdrop gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, theme.bgTop);
  bgGrad.addColorStop(1, theme.bgBottom);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle ambient glow behind the product window
  const stageGlow = ctx.createRadialGradient(
    W * 0.76,
    H * 0.5,
    40,
    W * 0.76,
    H * 0.5,
    780
  );
  stageGlow.addColorStop(0, rgba(theme.glow, theme.glowAlpha));
  stageGlow.addColorStop(0.55, rgba(theme.glow, theme.glowAlpha * 0.3));
  stageGlow.addColorStop(1, rgba(theme.glow, 0));
  ctx.fillStyle = stageGlow;
  ctx.fillRect(0, 0, W, H);

  // Precision architectural dot matrix background
  drawDotGrid(ctx, 44, 44, W - 88, H - 88, 44, theme.dotColor);

  // Top 4px theme accent trim bar
  const topTrim = ctx.createLinearGradient(0, 0, W, 0);
  topTrim.addColorStop(0, theme.trimStart);
  topTrim.addColorStop(1, theme.trimEnd);
  ctx.fillStyle = topTrim;
  ctx.fillRect(0, 0, W, 4);

  const padX = 88;

  // ── Top Meta Bar ──
  const idxNum = String(index + 1).padStart(2, "0");
  const totNum = String(totalCount).padStart(2, "0");
  ctx.textAlign = "right";
  ctx.fillStyle = theme.inkMuted;
  ctx.fillText(`${idxNum} / ${totNum}  ·  ${meta.category}`, W - padX, 85);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  // Top hairline divider
  ctx.strokeStyle = theme.rule;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padX, 148);
  ctx.lineTo(W - padX, 148);
  ctx.stroke();

  // ── Right Column: Real App Homepage Window (fallback vector until loaded) ──
  const visualX = 1094;
  const visualY = 200;
  const visualW = W - visualX - padX;
  const visualH = 882;
  if (screenshot && screenshot.complete && screenshot.naturalWidth > 0) {
    drawBrowserScreenshot(
      ctx,
      p,
      screenshot,
      visualX,
      visualY,
      visualW,
      visualH,
      bodyFont,
      theme
    );
  } else {
    drawProjectVisual(
      ctx,
      p.id,
      p.accent,
      visualX,
      visualY,
      visualW,
      visualH,
      displayFont,
      bodyFont
    );
  }

  // ── Left Column: Structured Editorial Copy & Bento Spec Card ──
  const leftColW = visualX - padX - 66;

  ctx.fillStyle = theme.taglineColor;
  ctx.font = `600 23px ${bodyFont}`;
  ctx.fillText(p.tagline.toUpperCase(), padX, 260);

  let titleSize = 98;
  ctx.font = `800 ${titleSize}px ${displayFont}`;
  const measuredTitle = ctx.measureText(p.name).width;
  if (measuredTitle > leftColW) {
    titleSize = Math.floor((titleSize * leftColW) / measuredTitle);
    ctx.font = `800 ${titleSize}px ${displayFont}`;
  }
  ctx.fillStyle = theme.ink;
  ctx.fillText(p.name, padX, 366);

  ctx.fillStyle = theme.inkSoft;
  ctx.font = `400 37px ${bodyFont}`;
  const descLines = wrapBalancedLines(ctx, p.description, leftColW, 3);
  descLines.forEach((line, idx) => {
    ctx.fillText(line, padX, 456 + idx * 54);
  });

  // Hero-matched horizontal pill + hairline rule motif
  const ruleY = 456 + descLines.length * 54 + 44;
  fillRoundRect(ctx, padX, ruleY, 76, 7, 3.5, theme.dashColor);
  ctx.strokeStyle = theme.rule;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX + 90, ruleY + 3.5);
  ctx.lineTo(padX + 260, ruleY + 3.5);
  ctx.stroke();

  // Bento 2-Cell Metric Strip aligned to visual stage bottom
  const specH = 248;
  const specY = visualY + visualH - specH;
  fillRoundRect(
    ctx,
    padX,
    specY,
    leftColW,
    specH,
    24,
    theme.bentoBg,
    theme.bentoBorder,
    1.5
  );

  // Center vertical divider inside metric box
  const midX = padX + leftColW / 2;
  ctx.strokeStyle = theme.rule;
  ctx.beginPath();
  ctx.moveTo(midX, specY + 34);
  ctx.lineTo(midX, specY + specH - 34);
  ctx.stroke();

  meta.metrics.forEach((metric, mIdx) => {
    const mx = mIdx === 0 ? padX + 40 : midX + 40;
    const cellMaxW = leftColW / 2 - 64;
    ctx.font = `800 54px ${displayFont}`;
    ctx.fillStyle = mIdx === 0 ? theme.ink : theme.accentValue;
    ctx.fillText(metric.value, mx, specY + 124, cellMaxW);
    ctx.font = `600 20px ${bodyFont}`;
    ctx.fillStyle = theme.inkMuted;
    ctx.fillText(metric.label, mx, specY + 178, cellMaxW);
  });

  // ── Bottom Footer Row ──
  const footRuleY = 1138;
  ctx.strokeStyle = theme.rule;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padX, footRuleY);
  ctx.lineTo(W - padX, footRuleY);
  ctx.stroke();

  const tagY = 1184;
  let tagX = padX;
  for (const tag of p.tags.slice(0, 4)) {
    const tw = drawPill(ctx, tagX, tagY, 54, tag.toUpperCase(), {
      font: `600 20px ${bodyFont}`,
      padX: 24,
      bg: theme.pillBg,
      border: theme.pillBorder,
      text: theme.pillText,
    });
    tagX += tw + 14;
  }

  // Right-aligned CTA pill
  ctx.font = `600 21px ${bodyFont}`;
  const ctaW = ctx.measureText(meta.cta).width + 56;
  fillRoundRect(
    ctx,
    W - padX - ctaW,
    tagY,
    ctaW,
    54,
    27,
    theme.ctaBg,
    theme.ctaBorder,
    1.5
  );
  ctx.fillStyle = theme.ctaText;
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.fillText(meta.cta, W - padX - ctaW / 2, tagY + 28);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  // Crisp 2.5px outer edge border
  ctx.strokeStyle = theme.outerBorder;
  ctx.lineWidth = 2.5;
  roundRectPath(ctx, 1.25, 1.25, W - 2.5, H - 2.5, CARD_RADIUS - 1);
  ctx.stroke();

  ctx.restore();
}
