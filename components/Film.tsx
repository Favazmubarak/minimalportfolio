"use client";

import { MotionValue, useMotionValueEvent } from "framer-motion";
import { useEffect, useRef } from "react";
import { day } from "@/data/content";

/*
 * "A day in the life", in pixel art: a developer's room in Dubai, seen from
 * behind the chair. Scrolling moves the time of day from dawn to past
 * midnight: the sky, the light in the room, the city lights and the clock on
 * the shelf all follow it. Life at the desk runs on its own clock: code being
 * typed, the PC fans, the lava lamp, and a coffee that arrives hot, goes cold
 * and gets drunk anyway.
 *
 * The scene is drawn into a small canvas (W x H pixels) and scaled up with
 * crisp pixels, so it reads as hand-placed pixel art at any size.
 */

const W = 224;
const H = 252;

/* ───────── time & colour helpers ───────── */

const START = hm("06:20");
const END = hm("24:40");

function hm(s: string) {
  const [h, m] = s.split(":").map(Number);
  return h * 60 + m;
}
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
type RGB = [number, number, number];
const rgb = (c: string): RGB => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) as RGB;
const css = (c: RGB, a = 1) => (a >= 1 ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a.toFixed(3)})`);
const mixRGB = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/** Colour at time t from keyframes [time, colour]. */
function track(keys: [number, string][], t: number): RGB {
  if (t <= keys[0][0]) return rgb(keys[0][1]);
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, c0] = keys[i];
    const [t1, c1] = keys[i + 1];
    if (t <= t1) return mixRGB(rgb(c0), rgb(c1), smooth((t - t0) / (t1 - t0)));
  }
  return rgb(keys[keys.length - 1][1]);
}
const bell = (t: number, at: number, width: number) => Math.exp(-(((t - at) / width) ** 2));
const fmt = (min: number) => {
  const m = ((min % 1440) + 1440) % 1440;
  return [Math.floor(m / 60), Math.floor(m % 60)].map((v) => String(v).padStart(2, "0")).join(":");
};
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* ───────── the light of the day ───────── */

const SKY_TOP: [number, string][] = [
  [hm("06:20"), "#5d6f9e"], [hm("07:30"), "#7aa4d6"], [hm("09:30"), "#6ea8de"], [hm("12:30"), "#4c90d8"],
  [hm("15:30"), "#5d97d0"], [hm("17:30"), "#5577b0"], [hm("18:30"), "#3a4880"], [hm("19:30"), "#1e2856"],
  [hm("21:00"), "#0f1838"], [END, "#0a1028"],
];
const SKY_LOW: [number, string][] = [
  [hm("06:20"), "#f2b088"], [hm("07:30"), "#f3d3b0"], [hm("09:30"), "#cfe4f1"], [hm("12:30"), "#b9dbf2"],
  [hm("15:30"), "#e6dcc0"], [hm("17:30"), "#f5b678"], [hm("18:30"), "#f0844a"], [hm("19:30"), "#7a5b8a"],
  [hm("21:00"), "#2a3460"], [END, "#1a2348"],
];
const CITY_NEAR: [number, string][] = [
  [hm("06:20"), "#3c3f5e"], [hm("10:00"), "#7d8ea8"], [hm("17:30"), "#8a7f88"], [hm("18:30"), "#4a3a4e"],
  [hm("20:00"), "#1a2140"], [END, "#141a36"],
];
const CITY_FAR: [number, string][] = [
  [hm("06:20"), "#7f84a8"], [hm("10:00"), "#a9bdd3"], [hm("17:30"), "#c9b4a2"], [hm("18:30"), "#8a6070"],
  [hm("20:00"), "#2a3156"], [END, "#202848"],
];
/** The light in the room: multiplies every surface that doesn't glow. */
const AMBIENT: [number, string][] = [
  [hm("06:20"), "#8a90c4"], [hm("07:30"), "#f2d8c0"], [hm("09:30"), "#fff6ea"], [hm("13:00"), "#ffffff"],
  [hm("16:30"), "#fff0dc"], [hm("18:00"), "#ffc28e"], [hm("18:50"), "#d4867c"], [hm("19:40"), "#6c76ae"],
  [hm("21:00"), "#4b5690"], [END, "#3d4780"],
];

/* ───────── scenery, generated once ───────── */

const WIN = { x: 6, y: 26, w: 60, h: 114 };
const BASE = WIN.y + WIN.h;
const BURJ_X = WIN.x + 20;

type Block = { x: number; w: number; h: number };
function blocks(seed: number, minW: number, maxW: number, minH: number, maxH: number, skip?: [number, number]): Block[] {
  const out: Block[] = [];
  let x = WIN.x - 3;
  let k = seed;
  while (x < WIN.x + WIN.w) {
    const w = Math.round(minW + rnd(k) * (maxW - minW));
    const h = Math.round(minH + rnd(k + 0.5) * (maxH - minH));
    if (!skip || x + w < skip[0] || x > skip[1]) out.push({ x, w, h });
    x += w + 1;
    k++;
  }
  return out;
}
const FAR = blocks(10, 5, 11, 20, 52);
const NEAR = blocks(60, 6, 13, 8, 34, [BURJ_X - 6, BURJ_X + 6]);
const LIGHTS: { x: number; y: number; k: number; warm: boolean }[] = [];
NEAR.forEach((b, bi) => {
  for (let r = 0; 2 + r * 3 < b.h - 2; r++)
    for (let c = 0; 1 + c * 2 < b.w - 1; c++) {
      const k = bi * 97 + r * 13 + c;
      if (rnd(k) > 0.42) LIGHTS.push({ x: b.x + 1 + c * 2, y: BASE - b.h + 2 + r * 3, k, warm: rnd(k + 3) > 0.25 });
    }
});
const STARS = Array.from({ length: 22 }, (_, i) => ({ x: WIN.x + Math.floor(rnd(i + 900) * WIN.w), y: WIN.y + 14 + Math.floor(rnd(i + 950) * 48) }));

/* the file on the monitor: real code, typed one key at a time */
const CODE_SRC = [
  'import { db } from "@/lib/db";',
  'import { emit } from "@/lib/socket";',
  "",
  "type Ticket = { id: string; seat: number };",
  "",
  "export async function nextTicket(cafeId) {",
  "  const queue = await db.ticket.findMany({",
  '    where: { cafeId, status: "waiting" },',
  '    orderBy: { createdAt: "asc" },',
  "    take: 1,",
  "  });",
  "",
  "  if (!queue.length) return null;",
  "",
  "  const [ticket] = queue;",
  "  await db.ticket.update({",
  "    where: { id: ticket.id },",
  '    data: { status: "serving" },',
  "  });",
  "",
  "  // tell every screen in the cafe",
  '  emit(cafeId, "queue:update", ticket);',
  "  return ticket;",
  "}",
  "",
  "export function eta(position, avg = 90) {",
  "  // seconds per order, measured last week",
  "  return Math.round((position * avg) / 60);",
  "}",
];
const KW = /^(import|from|export|async|function|const|let|await|return|if|type|new|null)$/;
/** One colour per character (null for spaces), like a syntax-highlighted line seen from across the room. */
function colours(line: string) {
  const out: (string | null)[] = [];
  const re = /(\/\/.*$)|("[^"]*")|(\b\d+\b)|([A-Za-z_$][\w$]*)|(\s+)|(.)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    const [s, com, str, n, id, sp] = m;
    let c: string | null = "#c8d3f5";
    if (sp) c = null;
    else if (com) c = "#56647d";
    else if (str) c = "#c3e88d";
    else if (n) c = "#f78c6c";
    else if (id) {
      if (KW.test(id)) c = "#c792ea";
      else if (line[re.lastIndex] === "(") c = "#82aaff";
      else if (/^[A-Z]/.test(id)) c = "#ffcb6b";
    } else c = "#89ddff";
    for (const ch of s) out.push(ch === " " ? null : c);
  }
  return out;
}
const CODE = CODE_SRC.map(colours);
const SCREEN = { x: 76, y: 92, w: 74, h: 44 };
const CODE_X = SCREEN.x + 7;
const CODE_Y = SCREEN.y + 5;
const PITCH = 2.5; // line height of the code
const ROWS = 14; // visible code rows

/* the coffee loop: a hot mug arrives, steams, goes cold, gets drunk, leaves */
const CYCLE = 16; // seconds
type Pt = { x: number; y: number };
const SHOULDER = { x: 95, y: 142 };
const REST = { x: 86, y: 158 };
const DESK = { x: 67, y: 148 }; // the hand on the handle, with the mug on the desk
const MOUTH = { x: 106, y: 131 };
const SEG = 13;
const lerp = (a: Pt, b: Pt, t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
const phase = (t: number, a: number, b: number) => smooth(clamp01((t - a) / (b - a)));
function coffeeAt(ct: number) {
  const slide = ct < 1 ? 1 - phase(ct, 0, 1) : phase(ct, 14, 15);
  const heat = ct < 1 ? 1 : 1 - phase(ct, 2, 8.5);
  let hand = REST;
  let held = false;
  if (ct >= 9 && ct < 10) hand = lerp(REST, DESK, phase(ct, 9, 10));
  else if (ct >= 10 && ct < 11) (hand = lerp(DESK, MOUTH, phase(ct, 10, 11))), (held = true);
  else if (ct >= 11 && ct < 12.2) (hand = MOUTH), (held = true);
  else if (ct >= 12.2 && ct < 13.2) (hand = lerp(MOUTH, DESK, phase(ct, 12.2, 13.2))), (held = true);
  else if (ct >= 13.2 && ct < 14) hand = lerp(DESK, REST, phase(ct, 13.2, 14));
  const drinking = ct >= 9 && ct < 14;
  const sip = phase(ct, 11, 11.4) * (1 - phase(ct, 11.8, 12.2));
  const mug = held ? hand : { x: DESK.x - slide * 18, y: DESK.y };
  return { hand, mug, held, drinking, sip, heat, gone: slide > 0.98 };
}
function elbow(h: Pt): Pt {
  const dx = h.x - SHOULDER.x;
  const dy = h.y - SHOULDER.y;
  const d = Math.max(1, Math.hypot(dx, dy));
  const b = Math.sqrt(Math.max(0, SEG * SEG - (d / 2) ** 2));
  let nx = -dy / d;
  let ny = dx / d;
  if (nx > 0) (nx = -nx), (ny = -ny); // elbow out to the left
  ny += 0.8;
  const nl = Math.hypot(nx, ny);
  return { x: SHOULDER.x + dx / 2 + (nx / nl) * b, y: SHOULDER.y + dy / 2 + (ny / nl) * b };
}

/* a 7-segment digit on a 3 x 5 grid: segments a b c d e f g */
const SEGS: Record<string, string> = {
  "0": "abcdef", "1": "bc", "2": "abdeg", "3": "abcdg", "4": "bcfg", "5": "acdfg", "6": "acdefg", "7": "abc", "8": "abcdefg", "9": "abcdfg",
};
const SEG_RECTS: Record<string, [number, number, number, number]> = {
  a: [0, 0, 3, 1], b: [2, 0, 1, 3], c: [2, 2, 1, 3], d: [0, 4, 3, 1], e: [0, 2, 1, 3], f: [0, 0, 1, 3], g: [0, 2, 3, 1],
};

const SCHEDULE = day.map((d) => ({ at: hm(d.at), text: d.text }));

/** Time of day (minutes) at film progress p, and what the day looks like then. */
export const filmTime = (p: number) => START + clamp01(p) * (END - START);
export function dayAt(p: number) {
  const t = filmTime(p);
  let i = 0;
  SCHEDULE.forEach((s, k) => {
    if (t >= s.at) i = k;
  });
  // never show a time earlier than the note it sits next to
  return { index: i, text: SCHEDULE[i].text, clock: fmt(Math.max(t, SCHEDULE[i].at)) };
}

/* ───────── the painter ───────── */

type Typing = { L: number; c: number; next: number; offset: number };

function paint(g: CanvasRenderingContext2D, p: number, now: number, st: Typing, t0: number, scale: number) {
  const t = filmTime(p);
  const amb = track(AMBIENT, t);
  const dark = clamp01(1 - (amb[0] * 0.3 + amb[1] * 0.59 + amb[2] * 0.11) / 255) * 1.35;
  const cache = new Map<string, string>();
  /** A surface colour under the room's light. */
  const L = (hex: string) => {
    let v = cache.get(hex);
    if (!v) {
      const c = rgb(hex);
      v = css([(c[0] * amb[0]) / 255, (c[1] * amb[1]) / 255, (c[2] * amb[2]) / 255]);
      cache.set(hex, v);
    }
    return v;
  };
  /* everything is drawn in scene units (W x H) on a canvas at the screen's full resolution */
  const R = (x: number, y: number, w: number, h: number, c: string) => {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  };
  const P = (x: number, y: number, c: string) => R(x, y, 1, 1, c);
  const rr = (x: number, y: number, w: number, h: number, r: number | number[], c: string | CanvasGradient) => {
    g.fillStyle = c;
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    g.fill();
  };
  const disc = (cx: number, cy: number, r: number, c: string) => {
    g.fillStyle = c;
    g.beginPath();
    g.arc(cx, cy, Math.max(0.1, r), 0, Math.PI * 2);
    g.fill();
  };
  const ring = (cx: number, cy: number, r: number, c: string, w = 0.8) => {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.stroke();
  };
  const line = (a: Pt, b: Pt, w: number, c: string) => {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(b.x, b.y);
    g.stroke();
  };
  /** Something that gives off light: drawn with a soft bloom around it. */
  const lit = (color: string, blur: number, draw: () => void) => {
    g.save();
    g.shadowColor = color;
    g.shadowBlur = blur * scale;
    draw();
    g.restore();
  };
  const MONO = "Consolas, 'SF Mono', Menlo, monospace";
  const SANS = "system-ui, sans-serif";
  const text = (s: string, x: number, y: number, size: number, c: string, family = MONO, align: CanvasTextAlign = "left") => {
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.font = `${size * scale}px ${family}`;
    g.textAlign = align;
    g.textBaseline = "middle";
    g.fillStyle = c;
    g.fillText(s, x * scale, y * scale);
    g.restore();
  };
  const charWidth = (size: number) => {
    g.save();
    g.font = `${size * scale}px ${MONO}`;
    const w = g.measureText("0").width / scale;
    g.restore();
    return w;
  };
  const glow = (x: number, y: number, r: number, c: RGB, a: number) => {
    if (a <= 0.004) return;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, css(c, a));
    gr.addColorStop(1, css(c, 0));
    g.fillStyle = gr;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  };
  const sec = now / 1000;
  /** A pointed leaf growing from (x, y), leaning by angle a (0 is straight up). */
  const leaf = (x: number, y: number, len: number, a: number, c: string) => {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(-len * 0.24, -len * 0.5, 0, -len);
    g.quadraticCurveTo(len * 0.24, -len * 0.5, 0, 0);
    g.fill();
    g.restore();
  };

  /* wall and floor */
  R(0, 0, W, H, L("#c9c2b6"));
  R(0, 0, W, 3, L("#b5aea2"));
  R(204, 0, 20, 160, L("#bab3a7")); // the corner, turning away from the light
  R(203, 0, 1, 160, L("#a9a296"));

  /* the view */
  g.save();
  g.beginPath();
  g.rect(WIN.x, WIN.y, WIN.w, WIN.h);
  g.clip();
  const top = track(SKY_TOP, t);
  const low = track(SKY_LOW, t);
  const sky = g.createLinearGradient(0, WIN.y, 0, WIN.y + WIN.h);
  sky.addColorStop(0, css(top));
  sky.addColorStop(0.55, css(mixRGB(top, low, 0.45)));
  sky.addColorStop(1, css(low));
  g.fillStyle = sky;
  g.fillRect(WIN.x, WIN.y, WIN.w, WIN.h);
  const night = smooth(clamp01((t - hm("18:30")) / 120));
  STARS.forEach((s, i) => {
    const tw = 0.5 + 0.5 * Math.sin(sec * 1.7 + i * 2.1);
    if (night * tw > 0.2) disc(s.x + 0.5, s.y + 0.5, 0.28 + 0.12 * tw, css([255, 255, 240], night * tw));
  });
  // sun from the left, setting on the right
  const f = (t - hm("06:00")) / (hm("19:00") - hm("06:00"));
  if (f > -0.05 && f < 1.05) {
    const arc = Math.sin(Math.PI * clamp01(f));
    const sx = WIN.x + clamp01(f) * WIN.w;
    const sy = BASE + 6 - arc * 92;
    glow(sx, sy, 16, [255, 230, 170], 0.45);
    disc(sx, sy, 4, css(mixRGB(rgb("#ffa860"), rgb("#fff6dc"), smooth(arc))));
  }
  // moon from 19:30
  const mg = (t - hm("19:30")) / (hm("26:00") - hm("19:30"));
  if (mg > 0) {
    const mx = WIN.x + WIN.w - 10 - clamp01(mg) * 40;
    const my = BASE - 20 - Math.sin(Math.PI * clamp01(mg)) * 78;
    glow(mx, my, 10, [220, 230, 255], 0.25 * night);
    disc(mx, my, 3, css(rgb("#efe9d6"), clamp01((t - hm("19:30")) / 30)));
    P(mx - 1, my - 1, css(rgb("#d2cbb6"), night));
  }
  const far = css(track(CITY_FAR, t));
  FAR.forEach((b) => R(b.x, BASE - b.h - 14, b.w, b.h + 14, far));
  const near = css(track(CITY_NEAR, t));
  // Burj Khalifa: stepped tiers up to the spire
  [[9, 0, 22], [7, 22, 22], [5, 44, 20], [3, 64, 16], [1, 80, 18]].forEach(([w, from, h]) =>
    R(BURJ_X - (w - 1) / 2, BASE - from - h, w, h, near),
  );
  NEAR.forEach((b) => R(b.x, BASE - b.h, b.w, b.h, near));
  // lights come on one by one at dusk, a few are still on at dawn
  const on = Math.max(smooth(clamp01((t - hm("18:20")) / 90)), 0.35 * clamp01((hm("07:00") - t) / 40));
  LIGHTS.forEach((l) => {
    const flick = rnd(l.k * 7 + Math.floor(sec / 7 + rnd(l.k) * 7)) > 0.18;
    if (rnd(l.k + 11) < on * 0.95 && flick) R(l.x, l.y, 0.8, 1.3, l.warm ? "#ffd27a" : "#9fe3ff");
    else if (on < 0.2) R(l.x, l.y, 0.8, 1.3, css(mixRGB(track(CITY_NEAR, t), [255, 255, 255], 0.12)));
  });
  for (let i = 0; i < 3; i++) R(BURJ_X - 2 + i * 2, BASE - 30 - i * 16, 1, 1, css([255, 220, 160], on));
  if (Math.floor(sec * 1.2) % 2 === 0) lit("#ff4a4a", 2, () => disc(BURJ_X + 0.5, BASE - 98, 0.6, "#ff4a4a")); // the aviation light
  // reflections in the glass
  g.fillStyle = "rgba(255,255,255,0.05)";
  [[14, 9], [27, 3], [50, 7]].forEach(([x, w]) => {
    g.beginPath();
    g.moveTo(WIN.x + x, WIN.y);
    g.lineTo(WIN.x + x + w, WIN.y);
    g.lineTo(WIN.x + x + w - 26, BASE);
    g.lineTo(WIN.x + x - 26, BASE);
    g.fill();
  });
  g.restore();

  /* window frame, blinds, sill */
  const frame = L("#2b2a30");
  R(WIN.x - 2, WIN.y - 2, WIN.w + 4, 2, frame);
  R(WIN.x - 2, WIN.y + WIN.h, WIN.w + 4, 2, frame);
  R(WIN.x - 2, WIN.y, 2, WIN.h, frame);
  R(WIN.x + WIN.w, WIN.y, 2, WIN.h, frame);
  R(WIN.x + 29, WIN.y, 2, WIN.h, frame);
  R(WIN.x, WIN.y + 52, WIN.w, 2, frame);
  for (let i = 0; i < 7; i++) {
    R(WIN.x, WIN.y + i * 2, WIN.w, 1, L("#dcd6cc"));
    R(WIN.x, WIN.y + i * 2 + 1, WIN.w, 1, L("#a8a297"));
  }
  R(WIN.x + 52, WIN.y + 14, 0.35, 22, L("#8f897f"));
  R(WIN.x - 4, BASE + 2, WIN.w + 8, 3, L("#e2dcd2"));
  R(WIN.x - 4, BASE + 5, WIN.w + 8, 1, L("#9d978c"));

  /* shelf with books and a little plant */
  const shelf = (x: number, y: number, w: number) => {
    R(x, y, w, 3, L("#4a3a30"));
    R(x, y, w, 1, L("#5e4a3c"));
    R(x + 4, y + 3, 2, 3, L("#2a221d"));
    R(x + w - 6, y + 3, 2, 3, L("#2a221d"));
    R(x, y + 3, w, 1, "rgba(0,0,0,0.12)");
  };
  shelf(76, 32, 58);
  [["#7a2e2e", 12], ["#2f4a6b", 14], ["#c9a227", 11], ["#3f5f3f", 13], ["#5b3a6e", 12]].forEach(([c, h], i) => {
    R(79 + i * 3, 32 - (h as number), 3, h as number, L(c as string));
    R(79 + i * 3, 32 - (h as number), 1, h as number, "rgba(255,255,255,0.08)");
  });
  R(96, 19, 13, 13, L("#1d1c22"));
  R(97, 20, 11, 11, L("#3d5a73"));
  R(99, 23, 7, 1, L("#c9d6e0"));
  R(99, 26, 5, 1, L("#c9d6e0"));
  R(114, 26, 9, 6, L("#a0522d"));
  R(113, 25, 11, 2, L("#b8653a"));
  [[115, 21], [118, 18], [121, 20], [117, 23], [120, 23], [116, 19], [119, 21]].forEach(([x, y], i) => leaf(118.5 + (x - 118) * 0.35, 25.5, 8.5 - Math.abs(x - 118) * 0.5, (x - 118) * 0.24, L(i % 2 ? "#3f7a4a" : "#5c9a5a")));
  disc(129, 28, 3, L("#2a2a30"));
  P(128, 27, L("#4a4a54"));

  /* shelf with the clock */
  shelf(76, 80, 50);
  R(80, 64, 36, 16, L("#141418"));
  R(80, 64, 36, 1, L("#2a2a30"));
  R(82, 66, 32, 12, "#1c0609");
  const clock = fmt(t);
  const digits = clock.replace(":", "");
  // 7-segment digits: unlit segments faintly visible, lit ones glowing
  const segment = (x: number, y: number, s: string, on: boolean) => {
    const [sx, sy, sw, sh] = SEG_RECTS[s];
    const horiz = sw > sh;
    const px = x + sx * 2 + (horiz ? 0.45 : 0.1);
    const py = y + sy * 2 + (horiz ? 0.1 : 0.45);
    rr(px, py, horiz ? sw * 2 - 0.9 : 1.6, horiz ? 1.6 : sh * 2 - 0.9, 0.7, on ? "#ff3d5a" : "#3a1118");
  };
  let dx = 84;
  for (let i = 0; i < 4; i++) {
    const segs = SEGS[digits[i]] || "";
    for (const s of "abcdefg") if (!segs.includes(s)) segment(dx, 67, s, false);
    lit("#ff2a4a", 2.4, () => {
      for (const s of "abcdefg") if (segs.includes(s)) segment(dx, 67, s, true);
    });
    dx += i === 1 ? 10 : 7;
    if (i === 1 && Math.floor(sec) % 2 === 0)
      lit("#ff2a4a", 2, () => {
        disc(98.5, 70.8, 0.75, "#ff3d5a");
        disc(98.5, 74.6, 0.75, "#ff3d5a");
      });
  }
  R(118, 72, 7, 8, L("#8a8478"));
  R(118, 68, 7, 4, L("#2f4a6b"));

  /* art on the wall */
  R(130, 60, 20, 18, L("#1d1c22"));
  R(132, 62, 16, 14, L("#1b1735"));
  [[136, 66, "#7d4fa0"], [140, 68, "#c65d9b"], [138, 70, "#5b3f8a"], [143, 65, "#e9d8ff"], [134, 72, "#e9d8ff"], [141, 71, "#7d4fa0"]].forEach(([x, y, c]) => disc((x as number) + 0.5, (y as number) + 0.5, c === "#e9d8ff" ? 0.35 : 1.5, L(c as string)));
  R(154, 62, 9, 12, L("#1d1c22"));
  R(155, 63, 7, 10, L("#5f7f6a"));
  R(155, 69, 7, 4, L("#3d5a48"));

  /* monitor */
  R(SCREEN.x - 2, SCREEN.y - 2, SCREEN.w + 4, SCREEN.h + 4, L("#111116"));
  R(108, SCREEN.y + SCREEN.h + 2, 10, 14, L("#1e1e24"));
  R(98, 150, 30, 2, L("#1e1e24"));
  // the editor (it glows, so the room's light doesn't touch it)
  R(SCREEN.x, SCREEN.y, SCREEN.w, SCREEN.h, "#0d1420");
  R(SCREEN.x, SCREEN.y, 3, SCREEN.h, "#0a0f18");
  g.save();
  g.beginPath();
  g.rect(SCREEN.x + 3, CODE_Y - 1, SCREEN.w - 3, ROWS * PITCH + 1);
  g.clip();
  // real, syntax-highlighted code, sharp enough to read up close
  const size = 2;
  const cw = charWidth(size);
  for (let i = 0; i <= st.L && i < CODE.length; i++) {
    const y = CODE_Y + i * PITCH - st.offset;
    if (y < CODE_Y - 2 || y > CODE_Y + ROWS * PITCH + 1) continue;
    const cols = CODE[i];
    const src = CODE_SRC[i];
    const n = i < st.L ? cols.length : st.c;
    if (i === st.L) R(SCREEN.x + 3, y - PITCH / 2, SCREEN.w - 3, PITCH, "#152033");
    text(String(i + 1), CODE_X - 1.2, y, 1.5, i === st.L ? "#8b97b0" : "#3a4658", MONO, "right");
    // runs of the same colour, drawn as text
    let start = 0;
    for (let x = 1; x <= n; x++) {
      if (x === n || cols[x] !== cols[start]) {
        const c = cols[start];
        if (c) text(src.slice(start, x), CODE_X + start * cw, y, size, c);
        start = x;
      }
    }
    if (i === st.L && Math.floor(sec * 2) % 2 === 0) R(CODE_X + st.c * cw, y - 0.85, 0.22, 1.7, "#e6edf3");
  }
  g.restore();
  // tab bar and status bar
  R(SCREEN.x + 3, SCREEN.y, SCREEN.w - 3, 3, "#0a0f18");
  R(SCREEN.x + 3, SCREEN.y, 15, 3, "#0d1420");
  R(SCREEN.x + 3, SCREEN.y, 15, 0.3, "#82aaff");
  text("queue.ts", SCREEN.x + 5, SCREEN.y + 1.7, 1.8, "#c8d3f5", SANS);
  text("socket.ts", SCREEN.x + 20, SCREEN.y + 1.7, 1.8, "#4b5668", SANS);
  R(SCREEN.x, SCREEN.y + SCREEN.h - 2.4, SCREEN.w, 2.4, "#1b3a6b");
  text("main", SCREEN.x + 2, SCREEN.y + SCREEN.h - 1.15, 1.5, "#c9d6f0", SANS);
  text(`Ln ${st.L + 1}, Col ${st.c + 1}   TypeScript`, SCREEN.x + SCREEN.w - 2, SCREEN.y + SCREEN.h - 1.15, 1.5, "#c9d6f0", SANS, "right");
  // activity bar icons
  for (let i = 0; i < 4; i++) rr(SCREEN.x + 0.7, SCREEN.y + 5 + i * 3.4, 1.6, 1.6, 0.4, i ? "#2a3240" : "#6b7a90");

  /* desk */
  R(18, 152, 206, 4, L("#8a6a4f"));
  R(18, 152, 206, 1, L("#a5825f"));
  R(18, 156, 206, 9, L("#5d4433"));
  R(18, 165, 206, 67, L("#1f1a18"));
  R(18, 165, 42, 67, L("#4f3b2d"));
  [182, 202, 222].forEach((y) => {
    R(18, y - 1, 42, 1, L("#3a2b21"));
    R(34, y - 8, 10, 1, L("#2a1f18"));
  });
  R(214, 165, 6, 67, L("#3e2f25"));
  R(0, 232, W, 20, L("#3b3330"));
  R(0, 232, W, 1, L("#4a413c"));

  /* lava lamp */
  R(22, 146, 11, 6, L("#3a3a42"));
  R(24, 124, 7, 4, L("#3a3a42"));
  R(23, 128, 9, 18, "#6a1a34");
  const b1 = 128 + 14 * (0.5 + 0.5 * Math.sin(sec * 0.45));
  const b2 = 128 + 14 * (0.5 + 0.5 * Math.sin(sec * 0.31 + 2));
  lit("#ff3d7a", 3, () => disc(27, b1, 2, "#ff4f86"));
  disc(26, b2, 1, "#ff7aa3");
  R(23, 143, 9, 3, "#ff4f86");
  R(23, 128, 1, 18, "rgba(255,255,255,0.15)");

  /* router, its lights busy */
  R(38, 146, 18, 6, L("#d9d6cf"));
  R(38, 146, 18, 1, L("#efece6"));
  R(38, 150, 18, 2, L("#9e9a92"));
  for (let i = 0; i < 4; i++) {
    const ledOn = rnd(i * 31 + Math.floor(sec * 6)) > 0.35;
    if (ledOn) lit("#4cff7a", 1.5, () => disc(41.5 + i * 3, 148.5, 0.5, "#7dff9e"));
    else disc(41.5 + i * 3, 148.5, 0.5, "#1f4a2c");
  }

  /* coffee */
  const ct = ((((now - t0) / 1000) % CYCLE) + CYCLE) % CYCLE;
  const cof = coffeeAt(ct);
  const mug = (hx: number, hy: number, tilt: number) => {
    const x = hx - 10;
    const y = hy - 5 - tilt;
    // a teal mug, so it reads against the wall
    const body = g.createLinearGradient(x, 0, x + 8, 0);
    body.addColorStop(0, L("#3d86a8"));
    body.addColorStop(0.45, L("#2f6f8f"));
    body.addColorStop(1, L("#1f4f68"));
    rr(x, y, 8, 9, [0.4, 0.4, 1.4, 1.4], body);
    ring(x + 8.6, y + 4, 1.9, L("#2a6584"), 1);
    g.fillStyle = L("#5aa3c4");
    g.beginPath();
    g.ellipse(x + 4, y, 4, 0.7, 0, 0, Math.PI * 2);
    g.fill();
    if (!tilt) {
      g.fillStyle = L("#3b2416");
      g.beginPath();
      g.ellipse(x + 4, y + 0.1, 3.3, 0.45, 0, 0, Math.PI * 2);
      g.fill();
    }
    R(x + 1.2, y + 2.4, 0.6, 4.6, "rgba(255,255,255,0.22)");
  };
  if (!cof.held && !cof.gone) {
    g.fillStyle = "rgba(0,0,0,0.28)";
    g.beginPath();
    g.ellipse(cof.mug.x - 6, 152.2, 5.6, 0.8, 0, 0, Math.PI * 2);
    g.fill();
    mug(cof.mug.x, cof.mug.y, 0);
  }

  /* PC tower with three fans */
  R(156, 110, 23, 42, L("#1c1d24"));
  R(156, 110, 23, 1, L("#33343f"));
  R(156, 110, 3, 42, L("#25262e"));
  R(161, 113, 16, 36, L("#0e0f16"));
  for (let i = 0; i < 3; i++) {
    const cx = 169;
    const cy = 119 + i * 12;
    disc(cx, cy, 4.3, "#1e0a14");
    lit("#ff3d7a", 2.5, () => ring(cx, cy, 4, "#ff4f86", 0.7));
    const a = sec * 9 + i;
    g.fillStyle = "rgba(255,140,180,0.55)";
    for (let k = 0; k < 5; k++) {
      const an = a + (k * Math.PI * 2) / 5;
      g.beginPath();
      g.ellipse(cx + Math.cos(an) * 1.9, cy + Math.sin(an) * 1.9, 1.7, 0.7, an + 0.6, 0, Math.PI * 2);
      g.fill();
    }
    disc(cx, cy, 0.9, "#3a1524");
    disc(cx, cy, 0.45, "#ffd0de");
  }
  R(158, 152, 3, 1, L("#0c0c10"));
  R(174, 152, 3, 1, L("#0c0c10"));

  /* the developer: hoodie, arms on the desk, headphones */
  const hood = L("#2f3a4a");
  const hoodDark = L("#253040");
  // the hoodie: one smooth shape, shaded from the window side across
  const breathe = Math.sin(sec * 1.35) * 0.25;
  const shade = g.createLinearGradient(86, 0, 138, 0);
  shade.addColorStop(0, hoodDark);
  shade.addColorStop(0.55, hood);
  shade.addColorStop(1, L("#3d4a5e"));
  g.fillStyle = shade;
  g.beginPath();
  g.moveTo(112, 136.5 - breathe);
  g.bezierCurveTo(122, 136.5 - breathe, 130, 138, 134, 145);
  g.bezierCurveTo(137, 152, 134, 172, 127, 188);
  g.lineTo(97, 188);
  g.bezierCurveTo(90, 172, 87, 152, 90, 145);
  g.bezierCurveTo(94, 138, 102, 136.5 - breathe, 112, 136.5 - breathe);
  g.closePath();
  g.fill();
  // folds and the hood bunched at the neck
  g.strokeStyle = L("#222c3a");
  g.lineWidth = 0.4;
  g.beginPath();
  g.moveTo(100, 146);
  g.quadraticCurveTo(98, 156, 99, 168);
  g.moveTo(124, 146);
  g.quadraticCurveTo(126, 156, 125, 168);
  g.stroke();
  rr(101.5, 136.6 - breathe, 21, 4.4, 2.2, L("#2a3443"));
  rr(104.5, 137.6 - breathe, 15, 2.2, 1.1, L("#1b222d"));
  const typing = Math.sin(sec * 14) * 0.45;
  // right arm, always typing
  line({ x: 129, y: 142 }, { x: 139, y: 160 }, 7, hood);
  line({ x: 139, y: 160 }, { x: 131, y: 152 + typing }, 6, hood);
  rr(128.8, 149.6 + typing, 3.4, 3, 1.2, L("#7b5038"));
  // left arm: types, or drinks
  if (!cof.drinking) {
    line(SHOULDER, { x: 85, y: 160 }, 7, L("#2b3545"));
    line({ x: 85, y: 160 }, { x: 93, y: 152 - typing }, 6, L("#2b3545"));
    rr(91.6, 149.6 - typing, 3.4, 3, 1.2, L("#7b5038"));
  }
  // neck
  const neck = g.createLinearGradient(0, 131, 0, 139);
  neck.addColorStop(0, L("#4a2e20"));
  neck.addColorStop(0.45, L("#7b5038"));
  neck.addColorStop(1, L("#6a4430"));
  rr(107.6, 131, 9.8, 8, 2, neck);

  /* office chair */
  const chairFill = g.createLinearGradient(96, 0, 129, 0);
  chairFill.addColorStop(0, L("#24242c"));
  chairFill.addColorStop(0.3, L("#17171c"));
  chairFill.addColorStop(1, L("#0f0f13"));
  rr(96, 150, 33, 48, 4.5, chairFill);
  g.save();
  g.beginPath();
  g.roundRect(97.5, 152, 30, 44, 3.5);
  g.clip();
  g.strokeStyle = L("#202027");
  g.lineWidth = 0.35;
  g.beginPath();
  for (let x = 99; x < 128; x += 1.6) {
    g.moveTo(x, 152);
    g.lineTo(x, 196);
  }
  g.stroke();
  g.restore();
  g.strokeStyle = L("#2e2e37");
  g.lineWidth = 0.5;
  g.beginPath();
  g.roundRect(96.25, 150.25, 32.5, 47.5, 4.4);
  g.stroke();
  g.lineWidth = 1.2;
  g.strokeStyle = L("#1d1d24");
  g.beginPath();
  g.moveTo(98.5, 178);
  g.quadraticCurveTo(112.5, 174, 126.5, 178);
  g.stroke();
  const pole = g.createLinearGradient(110, 0, 115, 0);
  pole.addColorStop(0, L("#2a2a32"));
  pole.addColorStop(1, L("#0d0d10"));
  rr(110, 198, 5, 24, 1, pole);
  rr(94.5, 221.6, 36, 3, 1.5, L("#141418"));
  [[96.5, 226.4], [129.5, 226.4], [112.5, 227.2]].forEach(([x, y]) => disc(x, y, 1.7, L("#0c0c0f")));

  /* the drinking arm and the mug in hand */
  if (cof.drinking) {
    const tilt = cof.sip * 2;
    if (cof.held) mug(cof.hand.x, cof.hand.y, tilt);
    const e = elbow(cof.hand);
    line(SHOULDER, e, 7, L("#2b3545"));
    line(e, cof.hand, 6, L("#2b3545"));
    rr(cof.hand.x - 1.7, cof.hand.y - 1.5, 3.4, 3, 1.2, L("#7b5038"));
  }

  /* head, from behind: short hair faded at the nape, headphones */
  const bob = -1.1 * cof.sip + 0.6 * Math.max(0, Math.sin(sec * 1.2)) ** 8;
  const hx = 112;
  const hy = 125 + bob;
  g.fillStyle = L("#7b5038");
  g.beginPath();
  g.ellipse(102.6, hy + 2.4, 1.4, 2.2, 0, 0, Math.PI * 2);
  g.ellipse(121.4, hy + 2.4, 1.4, 2.2, 0, 0, Math.PI * 2);
  g.fill();
  // hair: a fade from skin at the nape to full colour on top
  const hair = g.createLinearGradient(0, hy - 11, 0, hy + 9);
  hair.addColorStop(0, L("#211812"));
  hair.addColorStop(0.72, L("#17110d"));
  hair.addColorStop(0.86, L("#2d1f16"));
  hair.addColorStop(1, L("#5e3c29"));
  g.fillStyle = hair;
  g.beginPath();
  g.ellipse(hx, hy, 9, 9.4, 0, 0, Math.PI * 2);
  g.fill();
  // tufts and strands catching the light
  [[-6, -8.4], [-3, -9.6], [0, -9.9], [3, -9.6], [6, -8.4], [-8, -5.5], [8, -5.5], [-1.4, -10.4], [4, -10.2]].forEach(([x, y]) => disc(hx + x, hy + y, 1.25, L("#1c140f")));
  g.strokeStyle = L("#4a3628");
  g.lineWidth = 0.35;
  g.lineCap = "round";
  g.beginPath();
  [[-5, -6, -1, -8], [0, -7, 4, -6], [2, -3, 6, -1], [-6, -2, -3, -4], [-2, -2, 1, 0]].forEach(([a, b, c, d]) => {
    g.moveTo(hx + a, hy + b);
    g.quadraticCurveTo(hx + (a + c) / 2, hy + Math.min(b, d) - 1, hx + c, hy + d);
  });
  g.stroke();
  // headphones
  g.strokeStyle = L("#232329");
  g.lineWidth = 2;
  g.beginPath();
  g.arc(hx, hy - 1, 10, Math.PI * 1.08, Math.PI * 1.92);
  g.stroke();
  g.strokeStyle = L("#4a4a55");
  g.lineWidth = 0.35;
  g.beginPath();
  g.arc(hx, hy - 1, 10.6, Math.PI * 1.15, Math.PI * 1.5);
  g.stroke();
  rr(hx - 12.4, hy - 3.4, 4.4, 9.6, 2, L("#1e1e24"));
  rr(hx + 8, hy - 3.4, 4.4, 9.6, 2, L("#1e1e24"));
  rr(hx - 12, hy - 2.4, 1.1, 7.6, 0.5, L("#3a3a44"));
  rr(hx + 11, hy - 2.4, 1.1, 7.6, 0.5, L("#3a3a44"));

  /* floor plant, a little bonsai-shaped tree */
  const sway = Math.sin(sec * 0.6) * 0.8;
  R(193, 212, 26, 22, L("#4a3a34"));
  R(191, 210, 30, 4, L("#5c4a42"));
  R(193, 214, 26, 1, "rgba(0,0,0,0.2)");
  line({ x: 205, y: 210 }, { x: 199, y: 186 }, 3, L("#4a3a2c"));
  line({ x: 199, y: 186 }, { x: 207, y: 160 }, 3, L("#4a3a2c"));
  line({ x: 203, y: 172 }, { x: 215, y: 164 }, 2, L("#4a3a2c"));
  [[196, 160, 10], [211, 150, 11], [190, 142, 8], [205, 136, 9], [219, 165, 8]].forEach(([x, y, r], i) => {
    const s = i === 2 || i === 3 ? sway : 0;
    disc(x + s, y, r * 0.8, L("#183629"));
    for (let k = 0; k < 64; k++) {
      const a = rnd(i * 70 + k) * Math.PI * 2;
      const d = Math.sqrt(rnd(i * 70 + k + 0.5)) * r * 0.92;
      const lx = x + s + Math.cos(a) * d;
      const ly = y + Math.sin(a) * d * 0.85;
      const light = clamp01(0.5 - (ly - y) / (r * 2) - (lx - x - s) / (r * 5) + (rnd(k + i) - 0.5) * 0.3); // lit from the window, upper left
      leaf(lx, ly + 1.4, 3.4, a + Math.PI / 2 + Math.sin(sec * 0.9 + k) * 0.08, L(["#1f4436", "#2a5a45", "#357055", "#4b8c69"][Math.min(3, Math.floor(light * 4))]));
    }
  });

  /* steam over the hot mug */
  if (!cof.gone && !cof.held && cof.heat > 0.05) {
    for (let k = 0; k < 3; k++)
      for (let j = 0; j < 4; j++) {
        const life = ((sec * 0.9 + k * 0.33 + j * 0.25) % 1 + 1) % 1;
        const y = cof.mug.y - 7 - life * 13;
        const x = cof.mug.x - 8 + k * 2 + Math.sin(life * 6 + k) * 1.2;
        disc(x, y, 0.55 + life * 0.9, css([255, 255, 255], cof.heat * 0.38 * (1 - life)));
      }
  }

  /* light: screens, fans, lamp and clock glow into the dark room */
  g.globalCompositeOperation = "lighter";
  glow(113, 112, 74, [60, 110, 255], 0.05 + 0.2 * dark);
  glow(27, 136, 26, [255, 60, 120], 0.26 * dark);
  glow(169, 131, 30, [255, 60, 120], 0.2 * dark);
  glow(98, 72, 20, [255, 40, 70], 0.14 * dark);
  glow(36, 80, 60, [255, 210, 150], 0.12 * bell(t, hm("18:10"), 50)); // evening sun through the window
  g.globalCompositeOperation = "source-over";
  // the screen catching the edge of the head and shoulders
  if (dark > 0.25) {
    const rim = css([120, 150, 255], Math.min(0.75, (dark - 0.25) * 1.2));
    g.strokeStyle = rim;
    g.lineWidth = 0.6;
    g.lineCap = "round";
    lit("rgba(120,150,255,0.9)", 2, () => {
      g.beginPath();
      g.arc(hx, hy, 9.2, Math.PI * 1.05, Math.PI * 1.95);
      g.moveTo(101, 139.4);
      g.lineTo(123, 139.4);
      g.stroke();
    });
  }
}

/* ───────── component ───────── */

/** The scene, filling its parent. `progress` (0 to 1) is the time of day, from dawn to past midnight. */
export default function Film({ progress }: { progress: MotionValue<number> }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const redraw = useRef<() => void>(() => {});

  useEffect(() => {
    const cv = canvas.current;
    const g = cv?.getContext("2d");
    if (!cv || !g) return;
    // render at the card's real size times the screen's pixel density (sharp on 4K and retina screens)
    let scale = 4;
    const fit = () => {
      const box = cv.getBoundingClientRect();
      // a little above the screen's own density, so the small code text stays legible
      const dpr = Math.min(3.5, Math.max(2.5, (window.devicePixelRatio || 1) * 1.5));
      scale = Math.min(16, Math.max(2, Math.max(box.width / W, box.height / H) * dpr));
      cv.width = Math.round(W * scale);
      cv.height = Math.round(H * scale);
      g.setTransform(scale, 0, 0, scale, 0, 0);
      g.imageSmoothingEnabled = true;
    };
    fit();
    const st: Typing = { L: 14, c: 0, next: 0, offset: 0 }; // open on a file that is already half written
    const t0 = performance.now() - 3000;
    let raf = 0;
    let last = 0;
    let running = false;

    const typeStep = (now: number) => {
      if (now >= st.next) {
        if (st.L >= CODE_SRC.length) {
          st.L = 0;
          st.c = 0;
          st.offset = 0;
          st.next = now + 500;
        } else {
          const line = CODE_SRC[st.L];
          if (st.c === 0) st.c = line.length - line.trimStart().length; // the editor indents for you
          if (st.c < line.length) {
            st.c++;
            st.next = now + 30 + Math.random() * 60 + (Math.random() < 0.04 ? 400 : 0);
          } else {
            st.L++;
            st.c = 0;
            st.next = now + (line.length ? 160 + Math.random() * 240 : 70) + (st.L === CODE_SRC.length ? 2600 : 0);
          }
        }
      }
      const target = Math.max(0, st.L - (ROWS - 3)) * PITCH;
      st.offset += (target - st.offset) * 0.18; // a smooth, quick scroll
    };

    const draw = (now: number) => paint(g, progress.get(), now, st, t0, scale);
    redraw.current = () => draw(performance.now());
    draw(performance.now());

    const frame = (now: number) => {
      typeStep(now);
      // about 30 frames a second
      if (now - last > 32) {
        last = now;
        draw(now);
      }
      raf = running ? requestAnimationFrame(frame) : 0;
    };
    const io = new IntersectionObserver(([entry]) => {
      running = entry.isIntersecting;
      if (running && !raf) raf = requestAnimationFrame(frame);
    });
    if (root.current) io.observe(root.current);
    const ro = new ResizeObserver(() => {
      fit();
      draw(performance.now());
    });
    ro.observe(cv);
    return () => {
      ro.disconnect();
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [progress]);

  // scrolling repaints right away, between the ticks
  useMotionValueEvent(progress, "change", () => redraw.current());

  return (
    <div className="film-bg" aria-hidden="true" ref={root}>
      <canvas ref={canvas} className="film-canvas" width={W} height={H} />
      <div className="film-vignette" />
    </div>
  );
}
