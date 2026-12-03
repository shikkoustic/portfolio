"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Virtual physics coordinate system (px). Scales crisply to any screen size. */
const W = 860;
const H = 250;
const FLOOR_Y = H - 20;
const BALL_R = 11.5;
const RIM_W = 44;
const RIM_TUBE_R = 4;
const BACKBOARD_H = 56;
const GRAVITY = 1160; // px/s^2
const MAX_PULL_PX = 148;
const MIN_PULL_PX = 16;
const LAUNCH_POWER = 8.2; // velocity multiplier per pull px

type LevelTier = {
  label: string;
  accent: string;
  windMax: number;
  hoopSpeed: number;
  hoopAmpY: number;
  hasDefender: boolean;
};

function getLevelTier(makes: number): LevelTier {
  if (makes < 2) {
    return {
      label: "Warmup",
      accent: "#0284C7",
      windMax: 0,
      hoopSpeed: 0,
      hoopAmpY: 0,
      hasDefender: false,
    };
  }
  if (makes < 4) {
    return {
      label: "Court Wind",
      accent: "#2563EB",
      windMax: 155,
      hoopSpeed: 0,
      hoopAmpY: 0,
      hasDefender: false,
    };
  }
  if (makes < 6) {
    return {
      label: "Moving Rim",
      accent: "#7C3AED",
      windMax: 175,
      hoopSpeed: 1.75,
      hoopAmpY: 30,
      hasDefender: false,
    };
  }
  return {
    label: "Contested",
    accent: "#DC2626",
    windMax: 215,
    hoopSpeed: 2.25,
    hoopAmpY: 34,
    hasDefender: true,
  };
}

/** Synthesizes subtle arcade court sound effects using Web Audio API. */
class CourtAudio {
  private ctx: AudioContext | null = null;
  enabled = true;

  private ensureCtx(): AudioContext | null {
    if (!this.enabled || typeof window === "undefined") return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playRelease() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.08);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  playRim(intensity = 1) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.11);
    gain.gain.setValueAtTime(Math.min(0.14, 0.09 * intensity), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  playBounce(intensity = 1) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.09);
    gain.gain.setValueAtTime(Math.min(0.14, 0.08 * intensity), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  playSwish(clean: boolean) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(clean ? 580 : 440, now);
    osc.frequency.exponentialRampToValueAtTime(clean ? 960 : 660, now + 0.16);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  }
}

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
};

type Popup = {
  text: string;
  x: number;
  y: number;
  life: number;
  color: string;
};

type GameState = {
  // Ball physics
  bx: number;
  by: number;
  vx: number;
  vy: number;
  angle: number;
  spin: number;
  spotX: number;
  spotY: number;
  inFlight: boolean;
  shotScored: boolean;
  touchedRimOrBoard: boolean;
  resetTimer: number; // seconds left before auto-resetting ball
  rimSoundCooldown: number;
  floorSoundCooldown: number;

  // Dragging state
  dragging: boolean;
  pullX: number; // pull vector from ball center (cursor - ball)
  pullY: number;

  // Dynamic challenge state
  clock: number;
  hoopBaseX: number;
  hoopBaseY: number;
  hoopX: number;
  hoopY: number;
  windAx: number; // horizontal acceleration (px/s^2)
  defenderX: number;
  defenderY: number;
  netSwing: number;
  netSwingVel: number;

  // Visuals
  particles: Particle[];
  popups: Popup[];

  // Progression
  score: number;
  makes: number;
  attempts: number;
  streak: number;
  best: number;
};

function randomSpot(makes: number): { x: number; y: number } {
  if (makes === 0) return { x: 165, y: FLOOR_Y - 46 };
  const presets = [
    { x: 115, y: FLOOR_Y - 46 }, // deep corner three
    { x: 165, y: FLOOR_Y - 52 }, // wing mid-range
    { x: 225, y: FLOOR_Y - 58 }, // free-throw elbow
    { x: 140, y: FLOOR_Y - 72 }, // elevated pull-up
    { x: 265, y: FLOOR_Y - 46 }, // close floater
  ];
  return presets[Math.floor(Math.random() * presets.length)];
}

function randomWind(makes: number): number {
  const tier = getLevelTier(makes);
  if (tier.windMax <= 0) return 0;
  const dir = Math.random() < 0.5 ? -1 : 1;
  const mag = tier.windMax * (0.45 + Math.random() * 0.55);
  return Math.round(dir * mag);
}

const BEST_KEY = "shikhar_hoops_best_v1";

export default function BasketballGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<CourtAudio | null>(null);

  const [hud, setHud] = useState({
    score: 0,
    streak: 0,
    best: 0,
    makes: 0,
    attempts: 0,
    wind: 0,
    levelLabel: "Warmup",
    levelAccent: "#0284C7",
    hint: "Drag back from the court & release to shoot",
  });
  const [muted, setMuted] = useState(false);

  const stateRef = useRef<GameState>({
    bx: 165,
    by: FLOOR_Y - 46,
    vx: 0,
    vy: 0,
    angle: 0,
    spin: 0,
    spotX: 165,
    spotY: FLOOR_Y - 46,
    inFlight: false,
    shotScored: false,
    touchedRimOrBoard: false,
    resetTimer: 0,
    rimSoundCooldown: 0,
    floorSoundCooldown: 0,
    dragging: false,
    pullX: 0,
    pullY: 0,
    clock: 0,
    hoopBaseX: 715,
    hoopBaseY: 116,
    hoopX: 715,
    hoopY: 116,
    windAx: 0,
    defenderX: 485,
    defenderY: 132,
    netSwing: 0,
    netSwingVel: 0,
    particles: [],
    popups: [],
    score: 0,
    makes: 0,
    attempts: 0,
    streak: 0,
    best: 0,
  });

  const syncHud = useCallback((customHint?: string) => {
    const s = stateRef.current;
    const tier = getLevelTier(s.makes);
    setHud((prev) => ({
      score: s.score,
      streak: s.streak,
      best: s.best,
      makes: s.makes,
      attempts: s.attempts,
      wind: s.windAx,
      levelLabel: tier.label,
      levelAccent: tier.accent,
      hint: customHint ?? prev.hint,
    }));
  }, []);

  const resetSpotAndBall = useCallback(
    (scored: boolean) => {
      const s = stateRef.current;
      if (scored) {
        const nextSpot = randomSpot(s.makes);
        s.spotX = nextSpot.x;
        s.spotY = nextSpot.y;
      }
      s.bx = s.spotX;
      s.by = s.spotY;
      s.vx = 0;
      s.vy = 0;
      s.spin = 0;
      s.inFlight = false;
      s.shotScored = false;
      s.touchedRimOrBoard = false;
      s.resetTimer = 0;
      s.windAx = randomWind(s.makes);
      syncHud(
        s.makes >= 2
          ? "Watch the drift — drag & release to shoot"
          : "Drag back from the court & release to shoot",
      );
    },
    [syncHud],
  );

  const resetGame = useCallback(() => {
    const s = stateRef.current;
    s.score = 0;
    s.makes = 0;
    s.attempts = 0;
    s.streak = 0;
    s.spotX = 165;
    s.spotY = FLOOR_Y - 46;
    s.hoopX = s.hoopBaseX;
    s.hoopY = s.hoopBaseY;
    s.windAx = 0;
    s.particles = [];
    s.popups = [];
    s.dragging = false;
    resetSpotAndBall(false);
    syncHud("Drag back from the court & release to shoot");
  }, [resetSpotAndBall, syncHud]);

  useEffect(() => {
    audioRef.current = new CourtAudio();
    try {
      const saved = Number(localStorage.getItem(BEST_KEY) || "0");
      if (saved > 0) {
        stateRef.current.best = saved;
        syncHud();
      }
    } catch {
      // Ignore storage failures
    }
  }, [syncHud]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.enabled = !muted;
  }, [muted]);

  // Main 60fps canvas simulation + render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();

    const collideCirclePoint = (
      cx: number,
      cy: number,
      cr: number,
      restitution: number,
    ): boolean => {
      const s = stateRef.current;
      const dx = s.bx - cx;
      const dy = s.by - cy;
      const dist = Math.hypot(dx, dy);
      const minD = BALL_R + cr;
      if (dist > 0 && dist < minD) {
        const nx = dx / dist;
        const ny = dy / dist;
        // Push out cleanly
        s.bx = cx + nx * minD;
        s.by = cy + ny * minD;
        const vn = s.vx * nx + s.vy * ny;
        if (vn < 0) {
          s.vx -= (1 + restitution) * vn * nx;
          s.vy -= (1 + restitution) * vn * ny;
          s.spin = (s.vx * ny - s.vy * nx) * 0.018;
          if (s.rimSoundCooldown <= 0 && Math.abs(vn) > 65) {
            audioRef.current?.playRim(Math.min(1.3, Math.abs(vn) / 380));
            s.rimSoundCooldown = 0.09;
          }
          return true;
        }
      }
      return false;
    };

    const spawnSwishParticles = (x: number, y: number, clean: boolean) => {
      const s = stateRef.current;
      const count = clean ? 18 : 10;
      const palette = clean
        ? ["#2563EB", "#0EA5E9", "#F59E0B", "#FFFFFF"]
        : ["#0284C7", "#93C5FD", "#D98A32"];
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
        const spd = 75 + Math.random() * 145;
        s.particles.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 45,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.25,
          color: palette[i % palette.length],
          size: 2.2 + Math.random() * 2.2,
        });
      }
    };

    const stepPhysics = (dt: number) => {
      const s = stateRef.current;
      const tier = getLevelTier(s.makes);
      s.clock += dt;
      if (s.rimSoundCooldown > 0) s.rimSoundCooldown -= dt;
      if (s.floorSoundCooldown > 0) s.floorSoundCooldown -= dt;

      // Update moving hoop smoothly
      if (tier.hoopSpeed > 0) {
        s.hoopY = s.hoopBaseY + Math.sin(s.clock * tier.hoopSpeed) * tier.hoopAmpY;
        s.hoopX =
          s.hoopBaseX + Math.cos(s.clock * tier.hoopSpeed * 0.65) * (tier.hasDefender ? 18 : 10);
      } else {
        s.hoopY += (s.hoopBaseY - s.hoopY) * Math.min(1, dt * 8);
        s.hoopX += (s.hoopBaseX - s.hoopX) * Math.min(1, dt * 8);
      }

      // Update animated floating blocker when in "Contested" tier
      if (tier.hasDefender) {
        s.defenderX = 485 + Math.sin(s.clock * 1.15) * 32;
        s.defenderY = 132 + Math.sin(s.clock * 2.4) * 38;
      }

      // Spring-damper net animation
      s.netSwingVel += (-36 * s.netSwing - 7 * s.netSwingVel) * dt;
      s.netSwing += s.netSwingVel * dt;

      // Ball integration
      if (s.inFlight) {
        const prevY = s.by;
        const subSteps = 2;
        const hdt = dt / subSteps;

        for (let step = 0; step < subSteps; step++) {
          const prevSubY = s.by;
          s.vx += s.windAx * hdt;
          s.vy += GRAVITY * hdt;
          s.bx += s.vx * hdt;
          s.by += s.vy * hdt;
          s.angle += s.spin * hdt;

          const rimLeftX = s.hoopX;
          const rimRightX = s.hoopX + RIM_W;
          const rimY = s.hoopY;
          const boardX = rimRightX + 9;
          const boardTop = rimY - BACKBOARD_H + 14;
          const boardBottom = rimY + 14;

          // Score sensor: downward pass between rimLeftX and rimRightX crossing rimY
          if (
            !s.shotScored &&
            s.vy > 0 &&
            prevSubY <= rimY + 2 &&
            s.by >= rimY + 2 &&
            s.bx > rimLeftX + 5 &&
            s.bx < rimRightX - 5
          ) {
            s.shotScored = true;
            s.makes += 1;
            s.streak += 1;
            const cleanSwish = !s.touchedRimOrBoard;
            const pts = (cleanSwish ? 2 : 1) + (s.streak >= 3 ? 1 : 0);
            s.score += pts;
            if (s.score > s.best) {
              s.best = s.score;
              try {
                localStorage.setItem(BEST_KEY, String(s.best));
              } catch {
                // Ignore storage errors
              }
            }
            s.netSwing = s.vx * 0.04;
            s.netSwingVel = 18;
            s.vx *= 0.45; // damp forward speed cleanly through nylon net
            s.vy *= 0.72;
            audioRef.current?.playSwish(cleanSwish);
            spawnSwishParticles(s.hoopX + RIM_W / 2, rimY + 12, cleanSwish);
            s.popups.push({
              text: cleanSwish
                ? s.streak >= 3
                  ? `SWISH ×${s.streak}! +${pts}`
                  : `CLEAN SWISH! +${pts}`
                : `BUCKET! +${pts}`,
              x: s.hoopX + RIM_W / 2,
              y: rimY - 26,
              life: 0,
              color: cleanSwish ? "#2563EB" : "#0284C7",
            });
            s.resetTimer = 1.05;
            syncHud(cleanSwish ? "Pure nylon — keep the streak alive!" : "Dropped in!");
          }

          // Rim edge collisions (left & right iron circles)
          if (collideCirclePoint(rimLeftX, rimY, RIM_TUBE_R, 0.56)) {
            s.touchedRimOrBoard = true;
          }
          if (collideCirclePoint(rimRightX, rimY, RIM_TUBE_R, 0.56)) {
            s.touchedRimOrBoard = true;
          }

          // Glass backboard collision (vertical face)
          if (
            s.by + BALL_R > boardTop &&
            s.by - BALL_R < boardBottom &&
            s.bx + BALL_R > boardX - 3 &&
            s.bx - BALL_R < boardX + 6
          ) {
            s.touchedRimOrBoard = true;
            if (s.bx < boardX) {
              s.bx = boardX - 3 - BALL_R;
              if (s.vx > 0) {
                s.vx = -s.vx * 0.62;
                s.spin = -s.vy * 0.015;
                if (s.rimSoundCooldown <= 0) {
                  audioRef.current?.playBounce(0.9);
                  s.rimSoundCooldown = 0.09;
                }
              }
            } else if (s.vx < 0) {
              s.bx = boardX + 6 + BALL_R;
              s.vx = -s.vx * 0.55;
            }
          }

          // Defender paddle collision (Contested tier)
          if (tier.hasDefender) {
            const dw = 14;
            const dh = 62;
            const closestX = Math.max(s.defenderX - dw / 2, Math.min(s.bx, s.defenderX + dw / 2));
            const closestY = Math.max(s.defenderY - dh / 2, Math.min(s.by, s.defenderY + dh / 2));
            const ddx = s.bx - closestX;
            const ddy = s.by - closestY;
            const ddist = Math.hypot(ddx, ddy);
            if (ddist > 0 && ddist < BALL_R) {
              const nx = ddx / ddist;
              const ny = ddy / ddist;
              s.bx = closestX + nx * BALL_R;
              s.by = closestY + ny * BALL_R;
              const vn = s.vx * nx + s.vy * ny;
              if (vn < 0) {
                s.vx -= 1.65 * vn * nx;
                s.vy -= 1.65 * vn * ny;
                s.touchedRimOrBoard = true;
                if (s.rimSoundCooldown <= 0) {
                  audioRef.current?.playRim(1.1);
                  s.rimSoundCooldown = 0.1;
                }
                s.popups.push({
                  text: "BLOCKED!",
                  x: s.defenderX,
                  y: s.defenderY - 40,
                  life: 0,
                  color: "#DC2626",
                });
              }
            }
          }

          // Floor bounce
          if (s.by + BALL_R >= FLOOR_Y) {
            s.by = FLOOR_Y - BALL_R;
            if (Math.abs(s.vy) > 75) {
              s.vy = -s.vy * 0.64;
              s.vx *= 0.84;
              s.spin = s.vx * 0.06;
              if (s.floorSoundCooldown <= 0) {
                audioRef.current?.playBounce(Math.min(1, Math.abs(s.vy) / 500));
                s.floorSoundCooldown = 0.08;
              }
            } else {
              s.vy = 0;
              s.vx *= 0.94;
              s.spin = s.vx * 0.05;
            }
            if (s.resetTimer <= 0) {
              if (!s.shotScored) {
                s.streak = 0;
                syncHud(
                  prevY < s.hoopY && s.bx > s.hoopX + RIM_W
                    ? "Long! Pull a bit lighter."
                    : s.bx < s.hoopX - 25
                    ? "Short — pull back a touch more."
                    : "Just missed — shoot again!",
                );
              }
              s.resetTimer = 0.95;
            }
          }

          // Side wall bounds
          if (s.bx - BALL_R < 8) {
            s.bx = 8 + BALL_R;
            s.vx = -s.vx * 0.55;
          } else if (s.bx + BALL_R > W - 8) {
            s.bx = W - 8 - BALL_R;
            s.vx = -s.vx * 0.55;
          }
        }

        if (s.resetTimer > 0) {
          s.resetTimer -= dt;
          if (s.resetTimer <= 0) {
            resetSpotAndBall(s.shotScored);
          }
        }
      }

      // Particles & popups
      s.particles = s.particles.filter((p) => {
        p.life += dt;
        p.vy += 380 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        return p.life < p.maxLife;
      });
      s.popups = s.popups.filter((pop) => {
        pop.life += dt;
        pop.y -= 28 * dt;
        return pop.life < 1.05;
      });
    };

    const drawCourt = () => {
      const s = stateRef.current;
      const tier = getLevelTier(s.makes);

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (canvas.width !== W * dpr || canvas.height !== H * dpr) {
        canvas.width = W * dpr;
        canvas.height = H * dpr;
      }
      ctx.save();
      ctx.scale(dpr, dpr);

      // Glacial Blueprint Court Background
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#F5F9FF");
      bg.addColorStop(1, "#E8F1FE");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Subtle blueprint grid dots
      ctx.fillStyle = "rgba(148, 163, 184, 0.24)";
      for (let gx = 24; gx < W; gx += 28) {
        for (let gy = 22; gy < FLOOR_Y; gy += 28) {
          ctx.beginPath();
          ctx.arc(gx, gy, 1, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Subtle spotlight glow behind hoop
      const glow = ctx.createRadialGradient(
        s.hoopX + RIM_W / 2,
        s.hoopY,
        8,
        s.hoopX + RIM_W / 2,
        s.hoopY,
        155,
      );
      glow.addColorStop(0, "rgba(37, 99, 235, 0.14)");
      glow.addColorStop(1, "rgba(37, 99, 235, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(s.hoopX - 140, 0, 320, FLOOR_Y);

      // Court surface & key markings
      ctx.fillStyle = "rgba(215, 227, 244, 0.65)";
      ctx.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);
      ctx.strokeStyle = "#94A3B8";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, FLOOR_Y);
      ctx.lineTo(W, FLOOR_Y);
      ctx.stroke();

      // Half-court / shooter spot marker on floor
      if (!s.inFlight) {
        ctx.fillStyle = "rgba(37, 99, 235, 0.14)";
        ctx.beginPath();
        ctx.ellipse(s.spotX, FLOOR_Y, 20, 4, 0, 0, Math.PI * 2);
        ctx.fill();

        // Subtle launch pedestal pulse
        ctx.strokeStyle = "rgba(37, 99, 235, 0.35)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(s.spotX, s.spotY, BALL_R + 5, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Wind air ribbons (when active)
      if (s.windAx !== 0) {
        const dir = Math.sign(s.windAx);
        ctx.strokeStyle = "rgba(37, 99, 235, 0.22)";
        ctx.lineWidth = 1.5;
        for (let i = 0; i < 4; i++) {
          const offset = ((s.clock * 140 * dir + i * 220) % W + W) % W;
          const ry = 55 + i * 48;
          ctx.beginPath();
          ctx.moveTo(offset, ry);
          ctx.lineTo(offset + 34 * dir, ry);
          ctx.stroke();
        }
      }

      // Hoop stanchion pole
      const boardX = s.hoopX + RIM_W + 9;
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(boardX + 26, FLOOR_Y);
      ctx.lineTo(boardX + 26, s.hoopY - 22);
      ctx.lineTo(boardX + 3, s.hoopY - 22);
      ctx.stroke();

      // Backboard (translucent glass sliver seen edge-on)
      const boardTop = s.hoopY - BACKBOARD_H + 14;
      const boardBottom = s.hoopY + 14;
      ctx.fillStyle = "rgba(186, 230, 253, 0.72)";
      ctx.strokeStyle = "#0284C7";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(boardX - 3, boardTop, 8, boardBottom - boardTop, 3);
      ctx.fill();
      ctx.stroke();

      // Backboard mount arm to rim
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(s.hoopX + RIM_W, s.hoopY);
      ctx.lineTo(boardX - 3, s.hoopY);
      ctx.stroke();

      // Animated Defender / Shot Blocker (Contested tier)
      if (tier.hasDefender) {
        ctx.save();
        ctx.translate(s.defenderX, s.defenderY);
        ctx.fillStyle = "rgba(220, 38, 38, 0.14)";
        ctx.strokeStyle = "#DC2626";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-7, -31, 14, 62, 7);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#DC2626";
        ctx.font = "700 8px ui-monospace, monospace";
        ctx.textAlign = "center";
        ctx.fillText("BLK", 0, 3);
        ctx.restore();
      }

      // Nylon Net (responsive swing)
      const rimLeftX = s.hoopX;
      const rimRightX = s.hoopX + RIM_W;
      const netBottomY = s.hoopY + 38;
      ctx.strokeStyle = "rgba(71, 85, 105, 0.75)";
      ctx.lineWidth = 1.4;
      const netStrands = 6;
      for (let i = 0; i < netStrands; i++) {
        const topX = rimLeftX + 4 + (i * (RIM_W - 8)) / (netStrands - 1);
        const centerTop = (rimLeftX + rimRightX) / 2;
        const botX = centerTop + (topX - centerTop) * 0.42 + s.netSwing;
        ctx.beginPath();
        ctx.moveTo(topX, s.hoopY + 2);
        ctx.lineTo(botX, netBottomY);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(100, 116, 139, 0.48)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(rimLeftX + 8 + s.netSwing * 0.45, (s.hoopY + netBottomY) / 2);
      ctx.lineTo(rimRightX - 8 + s.netSwing * 0.45, (s.hoopY + netBottomY) / 2);
      ctx.stroke();

      // Slingshot band + short dotted arc preview while aiming
      if (s.dragging && !s.inFlight) {
        const pullMag = Math.hypot(s.pullX, s.pullY);
        if (pullMag >= MIN_PULL_PX) {
          const clampRatio = Math.min(1, MAX_PULL_PX / pullMag);
          const dx = s.pullX * clampRatio;
          const dy = s.pullY * clampRatio;
          const vx0 = -dx * LAUNCH_POWER;
          const vy0 = -dy * LAUNCH_POWER;

          // Pull handle indicator
          ctx.strokeStyle = "rgba(37, 99, 235, 0.45)";
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(s.bx, s.by);
          ctx.lineTo(s.bx + dx, s.by + dy);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = "#2563EB";
          ctx.beginPath();
          ctx.arc(s.bx + dx, s.by + dy, 4.5, 0, Math.PI * 2);
          ctx.fill();

          // Short dotted partial trajectory preview (skill-based — doesn't show whole path!)
          const previewSteps = 9;
          for (let i = 1; i <= previewSteps; i++) {
            const pt = i * 0.042;
            const px = s.bx + vx0 * pt + 0.5 * s.windAx * pt * pt;
            const py = s.by + vy0 * pt + 0.5 * GRAVITY * pt * pt;
            if (py > FLOOR_Y) break;
            const alpha = (1 - i / (previewSteps + 1)) * 0.65;
            ctx.fillStyle = `rgba(37, 99, 235, ${alpha.toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(px, py, 3.2 - i * 0.16, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Ball floor shadow
      const heightRatio = Math.max(0.25, 1 - (FLOOR_Y - s.by) / 280);
      ctx.fillStyle = `rgba(10, 22, 40, ${(0.16 * heightRatio).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(s.bx, FLOOR_Y + 1, BALL_R * 1.1 * heightRatio, 3.5 * heightRatio, 0, 0, Math.PI * 2);
      ctx.fill();

      // Basketball with spinning seams
      ctx.save();
      ctx.translate(s.bx, s.by);
      ctx.rotate(s.angle);
      const ballGrad = ctx.createRadialGradient(-4, -4, 2, 0, 0, BALL_R);
      ballGrad.addColorStop(0, "#FDBA74");
      ballGrad.addColorStop(0.55, "#EA580C");
      ballGrad.addColorStop(1, "#9A3412");
      ctx.fillStyle = ballGrad;
      ctx.beginPath();
      ctx.arc(0, 0, BALL_R, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(67, 20, 7, 0.72)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-BALL_R + 1, 0);
      ctx.lineTo(BALL_R - 1, 0);
      ctx.moveTo(0, -BALL_R + 1);
      ctx.lineTo(0, BALL_R - 1);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(-BALL_R * 0.6, 0, BALL_R * 0.75, -0.8, 0.8);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(BALL_R * 0.6, 0, BALL_R * 0.75, Math.PI - 0.8, Math.PI + 0.8);
      ctx.stroke();
      ctx.restore();

      // Front iron rim drawn ON TOP of ball when inside net so swishes look layered
      ctx.strokeStyle = "#9A3412";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(rimLeftX, s.hoopY);
      ctx.lineTo(rimRightX, s.hoopY);
      ctx.stroke();

      ctx.strokeStyle = "#EA580C";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(rimLeftX, s.hoopY);
      ctx.lineTo(rimRightX, s.hoopY);
      ctx.stroke();

      // Celebration particles
      for (const p of s.particles) {
        const a = Math.max(0, 1 - p.life / p.maxLife);
        ctx.globalAlpha = a;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Floating score popups
      for (const pop of s.popups) {
        const a = Math.max(0, 1 - pop.life / 1.05);
        ctx.globalAlpha = a;
        ctx.fillStyle = pop.color;
        ctx.font = "800 13px ui-monospace, monospace";
        ctx.textAlign = "center";
        ctx.fillText(pop.text, pop.x, pop.y);
      }
      ctx.globalAlpha = 1;

      ctx.restore();
    };

    const loop = (now: number) => {
      const dt = Math.min(0.032, (now - lastTime) / 1000);
      lastTime = now;
      stepPhysics(dt);
      drawCourt();
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [resetSpotAndBall, syncHud]);

  // Global pointer drag handling so slingshot pulls stay smooth even outside canvas
  const toCourtCoords = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const r = canvas.getBoundingClientRect();
    return {
      x: ((clientX - r.left) / r.width) * W,
      y: ((clientY - r.top) / r.height) * H,
    };
  };

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const s = stateRef.current;
      if (!s.dragging || s.inFlight) return;
      const pt = toCourtCoords(e.clientX, e.clientY);
      s.pullX = pt.x - s.bx;
      s.pullY = pt.y - s.by;
    };

    const onPointerUp = () => {
      const s = stateRef.current;
      if (!s.dragging) return;
      s.dragging = false;

      if (s.inFlight) return;
      const mag = Math.hypot(s.pullX, s.pullY);
      if (mag < MIN_PULL_PX) {
        s.pullX = 0;
        s.pullY = 0;
        return;
      }

      const ratio = Math.min(1, MAX_PULL_PX / mag);
      const dx = s.pullX * ratio;
      const dy = s.pullY * ratio;

      s.vx = -dx * LAUNCH_POWER;
      s.vy = -dy * LAUNCH_POWER;
      s.spin = (s.vx >= 0 ? 1 : -1) * 7;
      s.inFlight = true;
      s.attempts += 1;
      s.pullX = 0;
      s.pullY = 0;

      audioRef.current?.playRelease();
      syncHud("Ball in the air...");
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
    };
  }, [syncHud]);

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = stateRef.current;
    // Allow quick-reset if ball is already done rolling
    if (s.inFlight) {
      if (s.resetTimer > 0) {
        resetSpotAndBall(s.shotScored);
      } else {
        return;
      }
    }
    const pt = toCourtCoords(e.clientX, e.clientY);
    s.dragging = true;
    s.pullX = pt.x - s.bx;
    s.pullY = pt.y - s.by;
  };

  const windDir = hud.wind === 0 ? "" : hud.wind > 0 ? "→" : "←";
  const windStrength = Math.round(Math.abs(hud.wind) / 10);

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-[#CBD8EC] bg-white/95 shadow-[0_20px_50px_rgba(15,23,42,0.08)]">
      {/* Compact Arcade HUD Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D7E3F4] bg-[#F8FAFD] px-4 py-2 text-xs">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <span
            className="rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white"
            style={{ backgroundColor: hud.levelAccent }}
          >
            {hud.levelLabel}
          </span>
          <span className="font-mono text-[11px] font-bold text-[#0A1628]">
            SCORE {hud.score}
          </span>
          <span className="font-mono text-[11px] text-[#475569]">
            BEST {hud.best}
          </span>
          {hud.streak >= 2 && (
            <span className="rounded-full bg-[#FEF3C7] px-2 py-0.5 font-mono text-[10px] font-bold text-[#B45309]">
              STREAK ×{hud.streak}
            </span>
          )}
          {hud.wind !== 0 && (
            <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 font-mono text-[10px] font-bold text-[#1D4ED8]">
              WIND {windDir} {windStrength}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <span className="hidden font-mono text-[10px] text-[#64748B] md:inline">
            {hud.hint}
          </span>
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="rounded-md border border-[#CBD8EC] bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-[#334155] transition hover:border-[#0A1628] hover:text-[#0A1628]"
            aria-label={muted ? "Unmute sound effects" : "Mute sound effects"}
          >
            {muted ? "SFX OFF" : "SFX ON"}
          </button>
          <button
            type="button"
            onClick={resetGame}
            className="rounded-md border border-[#CBD8EC] bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-[#334155] transition hover:border-[#0A1628] hover:text-[#0A1628]"
          >
            RESET
          </button>
        </div>
      </div>

      {/* Slingshot Physics Canvas */}
      <canvas
        ref={canvasRef}
        onPointerDown={handleCanvasPointerDown}
        className="block w-full cursor-crosshair touch-none select-none"
        style={{ aspectRatio: `${W} / ${H}` }}
      />
    </div>
  );
}
