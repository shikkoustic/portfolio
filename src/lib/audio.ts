// Real track playback (the user's own licensed audio), analyzed live so the
// hero's vinyl is driven by actual playback position — not a decorative loop.
"use client";

import * as Tone from "tone";

export const TRACK_SRC = "/audio/hero-track.mp3";
export const TRACK_LABEL = "Hip-Hop Beat 1";

let built = false;
let building: Promise<void> | null = null;
let active = false;
let offset = 0; // seconds — authoritative position whenever not active
let startedAt = 0; // Tone.now() timestamp when the current segment started
let player: Tone.Player | null = null;
let analyser: Tone.Analyser | null = null;
const listeners = new Set<(playing: boolean) => void>();

function notifyListeners() {
  for (const cb of listeners) cb(active);
}

export function subscribePlayback(cb: (playing: boolean) => void): () => void {
  listeners.add(cb);
  cb(active);
  return () => {
    listeners.delete(cb);
  };
}

async function ensureBuilt() {
  if (built) return;
  if (building) return building;
  building = (async () => {
    analyser = new Tone.Analyser("fft", 64);
    player = new Tone.Player({ url: TRACK_SRC, loop: true }).toDestination();
    player.connect(analyser);
    await Tone.loaded();
    built = true;
  })();
  return building;
}

function duration() {
  return player?.buffer.duration ?? 0;
}

function wrap(t: number) {
  const d = duration();
  if (!d) return 0;
  return ((t % d) + d) % d;
}

export async function play() {
  await Tone.start();
  await ensureBuilt();
  if (!player) return;
  const at = wrap(offset);
  player.start(Tone.now(), at);
  startedAt = Tone.now();
  offset = at;
  active = true;
  notifyListeners();
}

export function pause() {
  if (!player || !active) return;
  offset = getOffset();
  player.stop();
  active = false;
  notifyListeners();
}

export async function togglePlay() {
  if (active) {
    pause();
  } else {
    await play();
  }
}

// Scrub to an arbitrary position (seconds). Retriggers playback in place
// when already playing, so dragging the disc behaves like a turntable.
export function seek(newOffsetSeconds: number) {
  const at = wrap(newOffsetSeconds);
  offset = at;
  if (active && player) {
    player.stop();
    player.start(Tone.now(), at);
    startedAt = Tone.now();
  }
}

export function getOffset() {
  if (active) return wrap(offset + (Tone.now() - startedAt));
  return offset;
}

export function getDuration() {
  return duration();
}

export function isPlaying() {
  return active;
}

export function getFftLevels(): Float32Array | null {
  if (!analyser) return null;
  return analyser.getValue() as Float32Array;
}
