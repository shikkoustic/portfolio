"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { caseStudies } from "@/data/caseStudies";
import { projects, type Project } from "@/data/projects";
import { paintCardCanvas } from "./workCardCanvas";

// Exact ring proportions matched to outpacestudios.com OrbitThree projection:
// 12 evenly spaced slots (30° step, 28.9° card arc -> tight 1.1° packing gap)
// around a 1423-unit cylinder with 2200 perspective distance and a 6° vertical
// shift-lens horizon offset so ends sweep smoothly upward while every card
// stays strictly upright vertical.
const PLACES = 12;
const COUNT = projects.length;
const BASE_W = 695;
const BASE_H = 415;
const BASE_RADIUS = 1423;
const BASE_PERSP = 2200;
const ARC = (28.9 * Math.PI) / 180;
const STEP = (30 * Math.PI) / 180;
const BOWL_ANGLE = (6 * Math.PI) / 180;
const DRIFT_SPEED = STEP / 8; // Outpace idle pace: 1 slot every 8s, right-to-left
const LOOP_PERIOD = Math.PI * 10; // LCM(12, 5) * STEP = 5 full turns
const CARD_SEGMENTS = 64;
const CLICK_THRESHOLD = 6;

const A_RATIO = BASE_RADIUS / BASE_PERSP;
const HORIZON_ANGLE = Math.acos((A_RATIO * Math.cos(BOWL_ANGLE)) / (1 + A_RATIO));
const HORIZON_DEPTH =
  (BASE_PERSP - (BASE_RADIUS * Math.cos(HORIZON_ANGLE) * Math.cos(BOWL_ANGLE) - BASE_RADIUS)) /
  BASE_PERSP;
const HALF_RING_UNITS = (BASE_RADIUS * Math.sin(HORIZON_ANGLE)) / HORIZON_DEPTH;

function wrapAngle(rad: number): number {
  return rad - Math.PI * 2 * Math.round(rad / (Math.PI * 2));
}

function projectIndexForSlot(slot: number, rotation: number): number {
  const wrappedTurns = Math.round((slot * STEP + rotation) / (Math.PI * 2));
  const logicalIndex = slot - PLACES * wrappedTurns;
  return ((logicalIndex % COUNT) + COUNT) % COUNT;
}

function getFontFamilies() {
  if (typeof document === "undefined") {
    return { display: "Arial, sans-serif", body: "Arial, sans-serif" };
  }
  const headingEl = document.querySelector(".font-display");
  const display = headingEl
    ? getComputedStyle(headingEl).fontFamily
    : getComputedStyle(document.body).fontFamily;
  const body = getComputedStyle(document.body).fontFamily;
  return { display, body };
}

function updateCurvedSlotGeometry(
  geo: THREE.PlaneGeometry,
  phi: number,
  radius: number,
  cardH: number
) {
  const pos = geo.attributes.position;
  const halfH = cardH / 2;
  const sinTilt = Math.sin(BOWL_ANGLE);
  const cosTilt = Math.cos(BOWL_ANGLE);
  const cols = CARD_SEGMENTS + 1;

  // Match Outpace Studios OrbitThree exact 3D vertex mapping:
  // every vertical column stays plumb vertical (Z_top === Z_bottom) while
  // sitting at Y_center = -R * cos(theta) * sin(tilt) below the optical axis.
  for (let c = 0; c < cols; c++) {
    const u = c / CARD_SEGMENTS - 0.5;
    const theta = phi + u * ARC;
    const cosT = Math.cos(theta);
    const x = radius * Math.sin(theta);
    const z = radius * cosT * cosTilt;
    const yCenter = -radius * cosT * sinTilt;

    pos.setXYZ(c, x, yCenter + halfH, z);
    pos.setXYZ(cols + c, x, yCenter - halfH, z);
  }
  pos.needsUpdate = true;
}

function Rig({
  targetRotationRef,
  driftPausedRef,
  lastWheelAtRef,
  cardH,
  padTop,
  radius,
  perspective,
  onPick,
  onHoverCard,
  wasDraggedRef,
}: {
  targetRotationRef: React.MutableRefObject<number>;
  driftPausedRef: React.MutableRefObject<boolean>;
  lastWheelAtRef: React.MutableRefObject<number>;
  cardH: number;
  padTop: number;
  radius: number;
  perspective: number;
  onPick: (p: Project) => void;
  onHoverCard: (hovered: boolean) => void;
  wasDraggedRef: React.MutableRefObject<boolean>;
}) {
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const materialRefs = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const slotProjectRef = useRef<number[]>(
    Array.from({ length: PLACES }, (_, i) => i % COUNT)
  );
  const rotationRef = useRef(0);
  const driftRateRef = useRef(0);
  const hasSnappedRef = useRef(false);
  const hoveredSlotsRef = useRef<Set<number>>(new Set());
  const downPointRef = useRef<{ x: number; y: number; slot: number } | null>(null);
  const lastProjKeyRef = useRef("");
  const lastRenderRotRef = useRef(NaN);
  const lastHoverKeyRef = useRef("");

  const { gl } = useThree();

  const cardCanvases = useMemo(() => {
    const { display, body } = getFontFamilies();
    return projects.map((p, idx) => {
      const canvas = document.createElement("canvas");
      paintCardCanvas(canvas, p, idx, COUNT, display, body);
      return canvas;
    });
  }, []);

  const textures = useMemo(() => {
    const maxAniso = Math.min(16, gl.capabilities?.getMaxAnisotropy?.() ?? 8);
    return cardCanvases.map((canvas) => {
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      return tex;
    });
  }, [gl, cardCanvases]);

  const screenshotsRef = useRef<(HTMLImageElement | null)[]>(
    projects.map(() => null)
  );

  // Repaint cards once Google webfonts and project homepage screenshots load
  useEffect(() => {
    let alive = true;
    const repaint = (idx: number) => {
      if (!alive) return;
      const { display, body } = getFontFamilies();
      paintCardCanvas(
        cardCanvases[idx],
        projects[idx],
        idx,
        COUNT,
        display,
        body,
        screenshotsRef.current[idx]
      );
      textures[idx].needsUpdate = true;
    };

    document.fonts?.ready.then(() => {
      if (!alive) return;
      projects.forEach((_, idx) => repaint(idx));
    });

    projects.forEach((p, idx) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (!alive) return;
        screenshotsRef.current[idx] = img;
        repaint(idx);
      };
      img.src = `/projects/${p.id}.png`;
    });

    return () => {
      alive = false;
    };
  }, [cardCanvases, textures]);

  const slotGeometries = useMemo(() => {
    return Array.from({ length: PLACES }, () => {
      const geo = new THREE.PlaneGeometry(1, cardH, CARD_SEGMENTS, 1);
      // Generous static bounding sphere so CPU raycaster always tests curved vertices
      geo.boundingSphere = new THREE.Sphere(
        new THREE.Vector3(0, 0, 0),
        radius * 2 + cardH
      );
      return geo;
    });
  }, [radius, cardH]);

  useEffect(() => {
    return () => {
      textures.forEach((t) => t.dispose());
    };
  }, [textures]);

  useEffect(() => {
    return () => {
      slotGeometries.forEach((g) => g.dispose());
    };
  }, [slotGeometries]);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);

    // Outpace-style continuous slow right-to-left rotation when idle,
    // easing smoothly to a halt (~400ms) while hovering any card, dragging, or swiping.
    const wheelPaused = performance.now() - lastWheelAtRef.current < 350;
    const targetDrift = driftPausedRef.current || wheelPaused ? 0 : 1;
    driftRateRef.current +=
      (targetDrift - driftRateRef.current) * (1 - Math.exp(-dt / 0.4));
    if (driftRateRef.current > 0.001) {
      targetRotationRef.current -= DRIFT_SPEED * driftRateRef.current * dt;
    }

    if (!hasSnappedRef.current) {
      rotationRef.current = targetRotationRef.current;
      hasSnappedRef.current = true;
    } else {
      const blend = 1 - Math.exp(-dt / 0.045);
      rotationRef.current += (targetRotationRef.current - rotationRef.current) * blend;
    }

    if (
      Math.abs(rotationRef.current) > LOOP_PERIOD * 4 &&
      Math.abs(targetRotationRef.current - rotationRef.current) < 0.01
    ) {
      const shift = Math.round(rotationRef.current / LOOP_PERIOD) * LOOP_PERIOD;
      rotationRef.current -= shift;
      targetRotationRef.current -= shift;
    }

    // Match Outpace OrbitThree shift-lens projection: camera sits horizontally
    // level at the cylinder axis (R * sin(tilt) above the front card center),
    // shifted in viewOffset so the front card remains centered inside the stage
    // while both left/right ends curve smoothly upward.
    const perspCamera = state.camera as THREE.PerspectiveCamera;
    const { width, height } = state.size;
    const projKey = `${width}|${height}|${radius}|${perspective}|${cardH}|${padTop}`;
    if (lastProjKeyRef.current !== projKey) {
      lastProjKeyRef.current = projKey;
      const shiftPx = radius * Math.sin(BOWL_ANGLE);
      const desiredCenterY = padTop + cardH / 2;
      const viewOffsetY = shiftPx + (height / 2 - desiredCenterY);
      perspCamera.position.set(0, 0, perspective + radius * Math.cos(BOWL_ANGLE));
      perspCamera.near = Math.max(1, perspective * 0.08);
      perspCamera.far = perspective + radius * 4;
      const vFov = 2 * Math.atan(height / 2 / perspective);
      perspCamera.fov = THREE.MathUtils.radToDeg(vFov);
      perspCamera.aspect = width / height;
      perspCamera.setViewOffset(width, height, 0, viewOffsetY, width, height);
      perspCamera.updateProjectionMatrix();
    }

    const hoverKey = Array.from(hoveredSlotsRef.current).sort().join(",");
    if (
      Math.abs(rotationRef.current - lastRenderRotRef.current) < 1e-5 &&
      hoverKey === lastHoverKeyRef.current
    ) {
      return;
    }
    lastRenderRotRef.current = rotationRef.current;
    lastHoverKeyRef.current = hoverKey;

    const visibleLimit = HORIZON_ANGLE + ARC * 0.65;

    for (let slot = 0; slot < PLACES; slot++) {
      const mesh = meshRefs.current[slot];
      const mat = materialRefs.current[slot];
      if (!mesh || !mat) continue;

      const phi = wrapAngle(slot * STEP + rotationRef.current);
      const isVisible = Math.abs(phi) < visibleLimit;
      mesh.visible = isVisible;

      const projectIdx = projectIndexForSlot(slot, rotationRef.current);
      slotProjectRef.current[slot] = projectIdx;

      if (mat.map !== textures[projectIdx]) {
        mat.map = textures[projectIdx];
        mat.needsUpdate = true;
      }

      if (isVisible) {
        updateCurvedSlotGeometry(slotGeometries[slot], phi, radius, cardH);
        mesh.renderOrder = Math.round(Math.cos(phi) * 1000);
        // Clean cylindrical illumination across the ring with subtle tactile hover lift
        const cosPhi = Math.max(0, Math.cos(phi));
        const hoverLift = hoveredSlotsRef.current.has(slot) ? 1.06 : 1;
        const shade = Math.min(1.06, (0.8 + 0.2 * Math.pow(cosPhi, 0.68)) * hoverLift);
        mat.color.setScalar(shade);
        mat.opacity = 1;
      }
    }
  });

  const handleOver = (slot: number) => {
    hoveredSlotsRef.current.add(slot);
    onHoverCard(true);
  };

  const handleOut = (slot: number) => {
    hoveredSlotsRef.current.delete(slot);
    onHoverCard(hoveredSlotsRef.current.size > 0);
  };

  return (
    <group>
      {Array.from({ length: PLACES }, (_, slot) => (
        <mesh
          key={slot}
          ref={(el) => {
            meshRefs.current[slot] = el;
          }}
          geometry={slotGeometries[slot]}
          frustumCulled={false}
          onPointerOver={(e: ThreeEvent<PointerEvent>) => {
            e.stopPropagation();
            handleOver(slot);
          }}
          onPointerOut={() => handleOut(slot)}
          onPointerDown={(e: ThreeEvent<PointerEvent>) => {
            downPointRef.current = {
              x: e.nativeEvent.clientX,
              y: e.nativeEvent.clientY,
              slot,
            };
          }}
          onPointerUp={(e: ThreeEvent<PointerEvent>) => {
            const start = downPointRef.current;
            downPointRef.current = null;
            if (!start || wasDraggedRef.current) return;
            const moved = Math.hypot(
              e.nativeEvent.clientX - start.x,
              e.nativeEvent.clientY - start.y
            );
            if (moved <= CLICK_THRESHOLD) {
              const idx = slotProjectRef.current[start.slot];
              onPick(projects[idx]);
            }
          }}
        >
          <meshBasicMaterial
            ref={(el) => {
              materialRefs.current[slot] = el;
            }}
            map={textures[slot % COUNT]}
            transparent
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

export default function WorkCarousel() {
  const targetRotationRef = useRef(0);
  const sectionRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const radiusRef = useRef(BASE_RADIUS * 0.75);
  const wasDraggedRef = useRef(false);
  const driftPausedRef = useRef(false);
  const lastWheelAtRef = useRef(-Infinity);

  const [active, setActive] = useState<Project | null>(null);
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [inView, setInView] = useState(true);
  const [vp, setVp] = useState({ w: 1280, h: 800 });

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "240px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReducedMotion(mq.matches);
    syncMotion();
    mq.addEventListener("change", syncMotion);
    return () => mq.removeEventListener("change", syncMotion);
  }, []);

  useEffect(() => {
    if (!active) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active]);

  useEffect(() => {
    const updateSize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      setVp((prev) => {
        if (prev.w === w && Math.abs(prev.h - h) < 120) return prev;
        return { w, h };
      });
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  const edgeScale = (vp.w / 2 + 6) / HALF_RING_UNITS;
  const mobileMinScale = vp.w < 768 ? Math.min(vp.w * 0.72, 340) / BASE_W : 0;
  const scale = Math.max(edgeScale, mobileMinScale);

  const cardH = Math.round(BASE_H * scale);
  const radius = Math.round(BASE_RADIUS * scale);
  const perspective = Math.round(BASE_PERSP * scale);
  const padTop = Math.round(cardH * 0.28);
  const padBot = Math.round(cardH * 0.14);

  useEffect(() => {
    radiusRef.current = radius;
    driftPausedRef.current = hovered || dragging || active !== null || reducedMotion;
  }, [radius, hovered, dragging, active, reducedMotion]);

  const dragStateRef = useRef<{
    id: number;
    startX: number;
    startY: number;
    lastX: number;
    active: boolean;
    moves: { x: number; t: number }[];
  } | null>(null);
  const inertiaRafRef = useRef(0);

  const stopInertia = () => {
    if (inertiaRafRef.current) {
      cancelAnimationFrame(inertiaRafRef.current);
      inertiaRafRef.current = 0;
    }
  };

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    // Horizontal trackpad/wheel gestures directly over the ring turn the loop;
    // vertical page scroll passes through untouched to normal document scroll.
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      stopInertia();
      lastWheelAtRef.current = performance.now();
      let dx = e.deltaX;
      if (e.deltaMode === 1) dx *= 32;
      else if (e.deltaMode === 2) dx *= window.innerWidth;
      targetRotationRef.current -= dx / Math.max(200, radiusRef.current);
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  useEffect(() => {
    const cancel = () => stopInertia();
    const events = ["touchstart", "keydown"] as const;
    events.forEach((ev) => addEventListener(ev, cancel, { capture: true, passive: true }));
    return () => {
      events.forEach((ev) => removeEventListener(ev, cancel, true));
      stopInertia();
    };
  }, []);

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "touch" && e.button !== 0) return;
    stopInertia();
    wasDraggedRef.current = false;
    dragStateRef.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      active: false,
      moves: [{ x: e.clientX, t: e.timeStamp }],
    };
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragStateRef.current;
    if (!d || d.id !== e.pointerId) return;
    if (e.pointerType !== "touch" && (e.buttons & 1) === 0) {
      dragStateRef.current = null;
      setDragging(false);
      return;
    }

    const totalX = e.clientX - d.startX;
    const totalY = e.clientY - d.startY;
    if (!d.active && Math.abs(totalY) > 6 && Math.abs(totalY) >= Math.abs(totalX)) {
      dragStateRef.current = null;
      return;
    }

    if (!d.active && Math.abs(totalX) > CLICK_THRESHOLD) {
      d.active = true;
      wasDraggedRef.current = true;
      setDragging(true);
      e.currentTarget.setPointerCapture(e.pointerId);
      window.getSelection()?.removeAllRanges();
    }

    if (d.active) {
      const dx = e.clientX - d.lastX;
      d.lastX = e.clientX;
      d.moves.push({ x: e.clientX, t: e.timeStamp });
      while (d.moves.length > 2 && e.timeStamp - d.moves[0].t > 80) {
        d.moves.shift();
      }
      targetRotationRef.current += dx / Math.max(200, radiusRef.current);
    }
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
    const d = dragStateRef.current;
    dragStateRef.current = null;
    setDragging(false);
    if (!d || !d.active) return;

    const recent = d.moves.filter((m) => e.timeStamp - m.t <= 80);
    const first = recent[0];
    const last = recent[recent.length - 1];
    let vel = !cancelled && first && last && last.t > first.t ? (last.x - first.x) / (last.t - first.t) : 0;

    if (Math.abs(vel) > 0.1) {
      let prevTime = performance.now();
      const step = (now: number) => {
        const dt = Math.min(50, now - prevTime);
        prevTime = now;
        const decay = Math.pow(0.996, dt);
        const movePx = (vel * (1 - decay)) / Math.log(0.996);
        targetRotationRef.current += movePx / Math.max(200, radiusRef.current);
        vel *= decay;
        if (Math.abs(vel) < 0.02) {
          inertiaRafRef.current = 0;
          return;
        }
        inertiaRafRef.current = requestAnimationFrame(step);
      };
      inertiaRafRef.current = requestAnimationFrame(step);
    }
  };

  const activeStudy = active ? caseStudies.find((c) => c.id === active.id) : undefined;

  return (
    <>
      <div
        ref={sectionRef}
        className="relative flex min-h-screen flex-col justify-center overflow-x-clip pb-10 pt-14 sm:pb-12 sm:pt-16"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-14 h-[380px]"
          style={{
            background:
              "radial-gradient(55% 65% at 50% 45%, rgba(37, 99, 235, 0.065) 0%, transparent 72%)",
          }}
        />
        <div className="relative mb-10 px-5 text-center sm:mb-12 sm:px-10">
          <span className="text-xs uppercase tracking-[0.2em] text-ink-soft">
            ( Selected work ) · {String(COUNT).padStart(2, "0")} builds
          </span>
          <h2 className="font-display mt-2 text-3xl font-black uppercase tracking-tight text-ink sm:text-5xl">
            Projects
          </h2>
        </div>

        <div
          ref={stageRef}
          data-work-orbit
          className="relative mt-12 w-full select-none sm:mt-20"
          style={{
            height: cardH,
            touchAction: "pan-y",
            overscrollBehaviorX: "contain",
            cursor: dragging ? "grabbing" : hovered ? "pointer" : "grab",
          }}
          onPointerDown={handleStagePointerDown}
          onPointerMove={handleStagePointerMove}
          onPointerUp={(e) => handleStagePointerUp(e, false)}
          onPointerCancel={(e) => handleStagePointerUp(e, true)}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-[10%] -bottom-7 h-11 rounded-full opacity-70 blur-xl"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(12, 14, 18, 0.20) 0%, rgba(12, 14, 18, 0.06) 56%, transparent 78%)",
            }}
          />
          <div
            className="absolute inset-x-0"
            style={{ top: -padTop, height: cardH + padTop + padBot }}
          >
            <Canvas
              flat
              frameloop={inView ? "always" : "never"}
              dpr={[1, 2]}
              gl={{ antialias: true, powerPreference: "high-performance" }}
              camera={{ position: [0, 0, perspective + radius], fov: 40, near: 1, far: 12000 }}
            >
              <Rig
                targetRotationRef={targetRotationRef}
                driftPausedRef={driftPausedRef}
                lastWheelAtRef={lastWheelAtRef}
                cardH={cardH}
                padTop={padTop}
                radius={radius}
                perspective={perspective}
                onPick={setActive}
                onHoverCard={setHovered}
                wasDraggedRef={wasDraggedRef}
              />
            </Canvas>
          </div>
        </div>
      </div>

      {active && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0A1628]/45 p-5 backdrop-blur-md"
          onClick={() => setActive(null)}
        >
          <div
            className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-white/85 bg-white/90 shadow-[0_28px_72px_rgba(10,22,40,0.24)] backdrop-blur-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-1.5 w-full" style={{ background: active.accent }} />
            <div className="relative p-7 sm:p-8">
              <button
                type="button"
                onClick={() => setActive(null)}
                aria-label="Close"
                className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-full border border-ink/10 text-ink-soft transition hover:bg-ink/5 hover:text-ink"
              >
                ✕
              </button>
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-soft">
                {activeStudy && (
                  <>
                    <span>{activeStudy.kind}</span>
                    <span aria-hidden className="opacity-45">
                      ·
                    </span>
                  </>
                )}
                <span>{active.period}</span>
              </div>
              <h3
                id="project-modal-title"
                className="font-display mt-2.5 text-3xl font-extrabold tracking-tight text-ink"
              >
                {active.name}
              </h3>
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
                {active.tagline}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-ink-soft">
                {active.longDescription}
              </p>
              <div className="mt-5 flex flex-wrap gap-1.5">
                {active.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-line bg-cream-2/60 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-ink-soft"
                  >
                    {t}
                  </span>
                ))}
              </div>
              {activeStudy && (
                <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-line pt-5">
                  <Link
                    href={`/work/${active.id}`}
                    onClick={() => setActive(null)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-ink px-5 py-2.5 text-xs font-bold uppercase tracking-wide text-cream transition hover:opacity-90"
                  >
                    Read case study →
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
