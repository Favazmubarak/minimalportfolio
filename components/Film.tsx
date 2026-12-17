"use client";

import { MotionValue, useMotionValueEvent } from "framer-motion";
import { useEffect, useRef } from "react";
import { day } from "@/data/content";

/*
 * "A day in the life": a short film at the top of the About section.
 * An over-the-shoulder shot of a developer at a desk by a big window in Dubai.
 * Scrolling scrubs the film from dawn to past midnight: the sky, the light in
 * the room, the sun and moon, the city lights and the desk lamp all follow the
 * time. Small things (code scrolling, steam, clouds) play on their own.
 *
 * Everything is one SVG scene (viewBox 1600 x 900) updated through refs, so
 * scrolling never re-renders React.
 */

/* ───────── time & colour helpers ───────── */

const START = hm("06:20");
const END = hm("24:40");

function hm(s: string) {
  const [h, m] = s.split(":").map(Number);
  return h * 60 + m;
}
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const rgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
function mix(a: string, b: string, t: number) {
  const A = rgb(a);
  const B = rgb(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",")})`;
}
/** Colour at time t from keyframes [time, colour]. */
function track(keys: [number, string][], t: number) {
  if (t <= keys[0][0]) return mix(keys[0][1], keys[0][1], 0);
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, c0] = keys[i];
    const [t1, c1] = keys[i + 1];
    if (t <= t1) return mix(c0, c1, smooth((t - t0) / (t1 - t0)));
  }
  const last = keys[keys.length - 1][1];
  return mix(last, last, 0);
}
function num(keys: [number, number][], t: number) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i];
    const [t1, v1] = keys[i + 1];
    if (t <= t1) return v0 + (v1 - v0) * smooth((t - t0) / (t1 - t0));
  }
  return keys[keys.length - 1][1];
}
const bell = (t: number, at: number, width: number) => Math.exp(-(((t - at) / width) ** 2));
const fmt = (min: number) => {
  const m = ((min % 1440) + 1440) % 1440;
  const s = Math.floor((m % 1) * 60);
  return [Math.floor(m / 60), Math.floor(m % 60), s].map((v) => String(v).padStart(2, "0")).join(":");
};

/* ───────── the light of the day ───────── */

const SKY_TOP: [number, string][] = [
  [hm("06:20"), "#5d6f9e"], [hm("07:30"), "#7aa4d6"], [hm("09:30"), "#6ea8de"], [hm("12:30"), "#4c90d8"],
  [hm("15:30"), "#5d97d0"], [hm("17:30"), "#5577b0"], [hm("18:30"), "#3a4880"], [hm("19:30"), "#1e2856"],
  [hm("21:00"), "#0d1534"], [END, "#060a1c"],
];
const SKY_LOW: [number, string][] = [
  [hm("06:20"), "#f2b088"], [hm("07:30"), "#f3d3b0"], [hm("09:30"), "#cfe4f1"], [hm("12:30"), "#b9dbf2"],
  [hm("15:30"), "#e6dcc0"], [hm("17:30"), "#f5b678"], [hm("18:30"), "#f0844a"], [hm("19:30"), "#7a5b8a"],
  [hm("21:00"), "#27305a"], [END, "#121a38"],
];
const WALL: [number, string][] = [
  [hm("06:20"), "#9a8d86"], [hm("07:30"), "#d9cdbd"], [hm("12:30"), "#e8dfd2"], [hm("17:30"), "#e2c9a8"],
  [hm("18:30"), "#d89a6c"], [hm("20:00"), "#8a7f86"], [END, "#8a7f86"],
];
const TINT: [number, string][] = [
  [hm("06:20"), "#7c8fd0"], [hm("08:00"), "#a9c6ff"], [hm("12:30"), "#ffffff"], [hm("17:30"), "#ffb36b"],
  [hm("18:30"), "#ff7a32"], [hm("20:00"), "#5a4a8a"], [END, "#1b2550"],
];
const TINT_A: [number, number][] = [
  [hm("06:20"), 0.14], [hm("08:00"), 0.05], [hm("12:30"), 0], [hm("17:30"), 0.08], [hm("18:30"), 0.16],
  [hm("20:00"), 0.1], [END, 0.12],
];
const CLOUD: [number, string][] = [
  [hm("06:20"), "#f0b9a0"], [hm("08:00"), "#ffffff"], [hm("17:30"), "#ffe7c9"], [hm("18:30"), "#f39a6a"],
  [hm("20:00"), "#4a4a72"], [END, "#1f2647"],
];
const CITY_NEAR: [number, string][] = [
  [hm("06:20"), "#3c3f5e"], [hm("10:00"), "#7d8ea8"], [hm("17:30"), "#8a7f88"], [hm("18:30"), "#4a3a4e"],
  [hm("20:00"), "#141a30"], [END, "#0c1124"],
];
const CITY_FAR: [number, string][] = [
  [hm("06:20"), "#7f84a8"], [hm("10:00"), "#a9bdd3"], [hm("17:30"), "#c9b4a2"], [hm("18:30"), "#8a6070"],
  [hm("20:00"), "#262c4c"], [END, "#151b36"],
];

function nightAt(t: number) {
  if (t < hm("07:00")) return 0.35 * clamp01((hm("07:00") - t) / 40);
  return smooth(clamp01((t - hm("18:00")) / 150));
}

/* ───────── scenery, generated once ───────── */

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const WIN = { x: 150, y: 70, w: 1300, h: 490 };
const BASE = WIN.y + WIN.h; // skyline baseline (window sill)

type Tower = { x: number; w: number; h: number };
function towers(seed: number, minH: number, maxH: number): Tower[] {
  const out: Tower[] = [];
  let x = WIN.x - 10;
  let k = seed;
  while (x < WIN.x + WIN.w) {
    const w = 38 + rnd(k) * 64;
    const h = minH + rnd(k + 0.5) * (maxH - minH);
    out.push({ x, w, h });
    x += w + 4 + rnd(k + 0.25) * 10;
    k++;
  }
  return out;
}
const NEAR = towers(1, 60, 200).filter((t) => t.x + t.w < 455 || t.x > 545); // leave room for the Burj
const FAR = towers(50, 40, 130);
const LIGHTS: { x: number; y: number; k: number }[] = [];
NEAR.forEach((t, ti) => {
  const cols = Math.floor((t.w - 10) / 12);
  const rows = Math.floor((t.h - 16) / 16);
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const k = ti * 100 + r * 10 + c;
      if (rnd(k) > 0.58) LIGHTS.push({ x: t.x + 6 + c * 12, y: BASE - t.h + 10 + r * 16, k });
    }
});
const STARS = Array.from({ length: 46 }, (_, i) => ({
  x: WIN.x + rnd(i + 900) * WIN.w,
  y: WIN.y + 10 + rnd(i + 950) * 300,
  r: 0.6 + rnd(i + 990) * 1.3,
}));
/* the file on the monitor: real code, typed one key at a time */
const CODE_SRC = [
  'import { db } from "@/lib/db";',
  'import { emit } from "@/lib/socket";',
  "",
  "type Ticket = { id: string; seat: number };",
  "",
  "export async function nextTicket(cafeId: string) {",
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
  "  // tell every screen in the café",
  '  emit(cafeId, "queue:update", ticket);',
  "  return ticket;",
  "}",
  "",
  "export function eta(position: number, avg = 90) {",
  "  // seconds per order, measured last week",
  "  return Math.round((position * avg) / 60);",
  "}",
];
const KW = /^(import|from|export|async|function|const|let|await|return|if|type|new|null)$/;
function tokens(line: string) {
  const out: { t: string; c: string }[] = [];
  const re = /(\/\/.*$)|("[^"]*")|(\b\d+\b)|([A-Za-z_$][\w$]*)|(\s+)|(.)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    const [s, com, str, n, id] = m;
    let c = "#c8d3f5";
    if (com) c = "#5f6f8a";
    else if (str) c = "#c3e88d";
    else if (n) c = "#f78c6c";
    else if (id) {
      if (KW.test(id)) c = "#c792ea";
      else if (line[re.lastIndex] === "(") c = "#82aaff";
      else if (/^[A-Z]/.test(id)) c = "#ffcb6b";
    } else if (/[{}()[\];,.:=<>?!/*]/.test(s)) c = "#89ddff";
    out.push({ t: s, c });
  }
  return out;
}
const CODE = CODE_SRC.map(tokens);
const LINE_H = 14;
const CODE_TOP = 314; // top of the first line on the screen
const CODE_X = 866; // where code starts (after the gutter)
const VISIBLE_ROWS = 12; // the line being typed settles around here, then the file scrolls

/* the coffee loop: a hot mug arrives, steams, goes cold, gets drunk, leaves */
const CYCLE = 16; // seconds
const SHOULDER = { x: 792, y: 668 };
const REST = { x: 836, y: 800 }; // on the keyboard: the same pose as the typing sleeve
const DESK = { x: 950, y: 617 }; // where the hand holds the handle with the mug on the desk
const MOUTH = { x: 786, y: 548 };
const ARM = 108;
type Pt = { x: number; y: number };
const lerp = (a: Pt, b: Pt, t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
const phase = (t: number, a: number, b: number) => smooth(clamp01((t - a) / (b - a)));
function coffeeAt(ct: number) {
  const slide = ct < 1.2 ? 1 - phase(ct, 0, 1.2) : phase(ct, 14, 15);
  const heat = ct < 1.2 ? 1 : 1 - phase(ct, 2, 8.5);
  let hand = REST;
  let held = false;
  if (ct >= 9 && ct < 10) hand = lerp(REST, DESK, phase(ct, 9, 10));
  else if (ct >= 10 && ct < 11) (hand = lerp(DESK, MOUTH, phase(ct, 10, 11))), (held = true);
  else if (ct >= 11 && ct < 12.2) (hand = MOUTH), (held = true);
  else if (ct >= 12.2 && ct < 13.2) (hand = lerp(MOUTH, DESK, phase(ct, 12.2, 13.2))), (held = true);
  else if (ct >= 13.2 && ct < 14) hand = lerp(DESK, REST, phase(ct, 13.2, 14));
  const sip = phase(ct, 11, 11.4) * (1 - phase(ct, 11.8, 12.2));
  const arm = phase(ct, 9, 9.15) * (1 - phase(ct, 13.85, 14));
  const mug = held ? hand : { x: DESK.x + slide * 120, y: DESK.y };
  return { hand, mug, held, sip, arm, heat, slide };
}
/** Upper arm and forearm from the shoulder to the hand, the elbow dropping down and out. */
function armPath(h: Pt) {
  const dx = h.x - SHOULDER.x;
  const dy = h.y - SHOULDER.y;
  const d = Math.max(1, Math.hypot(dx, dy));
  const b = Math.sqrt(Math.max(0, ARM * ARM - (d / 2) ** 2));
  let nx = -dy / d;
  let ny = dx / d;
  if (nx < 0) (nx = -nx), (ny = -ny);
  ny += 0.8;
  const nl = Math.hypot(nx, ny);
  const ex = SHOULDER.x + dx / 2 + (nx / nl) * b;
  const ey = SHOULDER.y + dy / 2 + (ny / nl) * b;
  return {
    upper: `M${SHOULDER.x} ${SHOULDER.y} L${ex.toFixed(1)} ${ey.toFixed(1)}`,
    fore: `M${ex.toFixed(1)} ${ey.toFixed(1)} L${h.x.toFixed(1)} ${h.y.toFixed(1)}`,
  };
}
const TERM = Array.from({ length: 22 }, (_, i) => ({ w: 30 + rnd(i + 500) * 140, ok: rnd(i + 540) > 0.25 }));

const SCHEDULE = day.map((d) => ({ at: hm(d.at), text: d.text }));

/** Time of day (minutes) at film progress p, and what the day looks like then. */
export const filmTime = (p: number) => START + Math.min(1, Math.max(0, p)) * (END - START);
export function dayAt(p: number) {
  const t = filmTime(p);
  let i = 0;
  SCHEDULE.forEach((s, k) => {
    if (t >= s.at) i = k;
  });
  // never show a time earlier than the note it sits next to
  return { index: i, text: SCHEDULE[i].text, clock: fmt(Math.max(t, SCHEDULE[i].at)).slice(0, 5) };
}

/* ───────── component ───────── */

/** The scene, filling its parent. `progress` (0 to 1) is the time of day, from dawn to past midnight. */
export default function Film({ progress }: { progress: MotionValue<number> }) {
  const el = useRef<Record<string, HTMLElement | SVGElement | null>>({});
  const set = (k: string) => (node: HTMLElement | SVGElement | null) => {
    el.current[k] = node;
  };


  const render = (p: number) => {
    const e = el.current;
    const t = START + p * (END - START);
    const night = nightAt(t);
    const lamp = smooth(clamp01((t - hm("18:40")) / 40));
    const golden = Math.max(bell(t, hm("18:20"), 55), 0.6 * bell(t, hm("06:50"), 35));
    const attr = (k: string, name: string, v: string | number) => e[k]?.setAttribute(name, String(v));
    const op = (k: string, v: number) => attr(k, "opacity", v.toFixed(3));

    const low = track(SKY_LOW, t);
    attr("skyTop", "stop-color", track(SKY_TOP, t));
    attr("skyLow", "stop-color", low);
    attr("deskSheen", "fill", low);
    attr("hazeColor", "fill", low);
    attr("wall", "fill", track(WALL, t));
    attr("tint", "fill", track(TINT, t));
    op("tint", num(TINT_A, t));
    attr("near", "fill", track(CITY_NEAR, t));
    attr("far", "fill", track(CITY_FAR, t));
    attr("clouds", "fill", track(CLOUD, t));
    op("clouds", 0.85 - night * 0.55);

    // sun: rises on the left of the window, sets on the right
    const f = (t - hm("06:00")) / (hm("19:00") - hm("06:00"));
    const arc = Math.sin(Math.PI * clamp01(f));
    attr("sun", "transform", `translate(${WIN.x + clamp01(f) * WIN.w} ${BASE + 40 - arc * 470})`);
    attr("sunCore", "fill", mix("#ffb070", "#fffbe8", smooth(arc)));
    op("sun", f > 0 && f < 1.05 ? 1 : 0);

    // moon from 19:30
    const g = (t - hm("19:30")) / (hm("26:00") - hm("19:30"));
    attr("moon", "transform", `translate(${WIN.x + WIN.w - 150 - clamp01(g) * 800} ${BASE - Math.sin(Math.PI * clamp01(g)) * 400})`);
    op("moon", smooth(clamp01((t - hm("19:30")) / 40)));

    op("stars", night ** 2);
    op("cityLights", smooth(clamp01((t - hm("18:30")) / 70)));
    op("birds", bell(t, hm("08:00"), 60));
    op("shade", night * 0.78);
    op("monGlow", 0.12 + night * 0.8);
    op("lapGlow", 0.08 + night * 0.5);
    op("lampCone", lamp * 0.9);
    op("lampPool", lamp);
    op("bulb", lamp);
    op("rimCool", night * 0.6);
    op("rimWarm", golden * 0.55);
    op("deskSheen", 0.18 + golden * 0.2 - night * 0.12);

    // camera: a slow push-in across the whole day
    const cam = e.camera as HTMLElement | undefined;
    if (cam) cam.style.transform = `scale(${(1.03 + p * 0.09).toFixed(4)})`;

  };

  useMotionValueEvent(progress, "change", render);
  useEffect(() => render(progress.get()));

  /* life at the desk, on its own clock: the code being typed and the coffee loop */
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const e = el.current;
    const attr = (k: string, name: string, v: string | number) => e[k]?.setAttribute(name, String(v));
    // measure one character of the editor font, so the typing reveal lines up
    const probe = e.probe as SVGTextElement | undefined;
    const cw = probe && probe.getComputedTextLength() > 0 ? probe.getComputedTextLength() / 10 : 6;
    const st = { L: 14, c: 0, next: 0 }; // open on a file that is already half written
    const t0 = performance.now() - 3000;
    let raf = 0;
    let running = false;

    const typeStep = (now: number) => {
      if (now < st.next) return;
      if (st.L >= CODE_SRC.length) {
        // file done: a breath, then start a fresh one
        st.L = 0;
        st.c = 0;
        st.next = now + 500;
      } else {
        const line = CODE_SRC[st.L];
        if (st.c === 0) st.c = line.length - line.trimStart().length; // the editor indents for you
        if (st.c < line.length) {
          st.c++;
          st.next = now + 28 + Math.random() * 55 + (Math.random() < 0.04 ? 380 : 0);
        } else {
          st.L++;
          st.c = 0;
          st.next = now + (line.length ? 160 + Math.random() * 240 : 70) + (st.L === CODE_SRC.length ? 2600 : 0);
        }
      }
      const top = CODE_TOP + st.L * LINE_H;
      attr("typedDone", "height", st.L * LINE_H);
      attr("typedLine", "y", top);
      attr("typedLine", "width", CODE_X - 812 + st.c * cw);
      attr("curLine", "y", top);
      attr("caret", "x", (CODE_X + st.c * cw).toFixed(1));
      attr("caret", "y", top + 2);
      const scroll = e.codeScroll as SVGGElement | undefined;
      if (scroll) scroll.style.transform = `translateY(${-Math.max(0, st.L - VISIBLE_ROWS) * LINE_H}px)`;
      if (e.lnCol) e.lnCol.textContent = `Ln ${st.L + 1}, Col ${st.c + 1}`;
    };

    const coffee = (now: number) => {
      const ct = (((now - t0) / 1000) % CYCLE + CYCLE) % CYCLE;
      const c = coffeeAt(ct);
      const tilt = -24 * c.sip;
      attr("mug", "transform", `translate(${c.mug.x.toFixed(1)} ${c.mug.y.toFixed(1)}) rotate(${tilt.toFixed(1)})`);
      const visible = 1 - c.slide;
      attr("mug", "opacity", visible.toFixed(3));
      attr("mugShadow", "transform", `translate(${(c.held ? DESK.x : c.mug.x).toFixed(1)} 0)`);
      attr("mugShadow", "opacity", (c.held ? 0 : visible).toFixed(3));
      attr("steam", "transform", `translate(${(c.mug.x - 36).toFixed(1)} ${(c.mug.y - 25).toFixed(1)})`);
      attr("steam", "opacity", (c.heat * visible * (c.held ? 0.4 : 1)).toFixed(3));
      const a = armPath(c.hand);
      attr("armUpper", "d", a.upper);
      attr("armFore", "d", a.fore);
      attr("drinkArm", "opacity", c.arm.toFixed(3));
      attr("armR", "opacity", (1 - c.arm).toFixed(3));
      attr("hand", "transform", `translate(${c.hand.x.toFixed(1)} ${c.hand.y.toFixed(1)})`);
      attr("headTilt", "transform", `rotate(${(3 * c.sip).toFixed(2)} 700 590) translate(0 ${(-3 * c.sip).toFixed(2)})`);
    };

    const frame = (now: number) => {
      typeStep(now);
      coffee(now);
      raf = running ? requestAnimationFrame(frame) : 0;
    };
    const io = new IntersectionObserver(([entry]) => {
      running = entry.isIntersecting;
      if (running && !raf) raf = requestAnimationFrame(frame);
    });
    if (root.current) io.observe(root.current);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  return (
    <div className="film-bg" aria-hidden="true" ref={root}>
        <div className="film-camera" ref={set("camera")}>
          <svg className="film-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
              <linearGradient id="fSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#6ea8de" ref={set("skyTop")} />
                <stop offset="1" stopColor="#cfe4f1" ref={set("skyLow")} />
              </linearGradient>
              <radialGradient id="fSunGlow">
                <stop offset="0" stopColor="#fff3d0" stopOpacity="0.9" />
                <stop offset="0.35" stopColor="#ffd9a0" stopOpacity="0.35" />
                <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="fMon" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0" stopColor="#8fb8ff" stopOpacity="0.55" />
                <stop offset="0.5" stopColor="#6d8fd6" stopOpacity="0.18" />
                <stop offset="1" stopColor="#6d8fd6" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="fWarm" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0" stopColor="#ffc777" stopOpacity="0.75" />
                <stop offset="1" stopColor="#ffb25e" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="fCone" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#ffd58a" stopOpacity="0.55" />
                <stop offset="1" stopColor="#ffb25e" stopOpacity="0.05" />
              </linearGradient>
              <linearGradient id="fWood" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#7a573c" />
                <stop offset="1" stopColor="#5a3e2b" />
              </linearGradient>
              <linearGradient id="fHood" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#2c3644" />
                <stop offset="0.55" stopColor="#3b4859" />
                <stop offset="1" stopColor="#2a3340" />
              </linearGradient>
              <linearGradient id="fHair" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#1a130e" />
                <stop offset="0.78" stopColor="#120d0a" />
                <stop offset="0.93" stopColor="#120d0a" stopOpacity="0.55" />
                <stop offset="1" stopColor="#120d0a" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="fSkin" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#5e3a27" />
                <stop offset="0.45" stopColor="#87573c" />
                <stop offset="1" stopColor="#5a3826" />
              </linearGradient>
              <linearGradient id="fNeckShade" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#000" stopOpacity="0.55" />
                <stop offset="1" stopColor="#000" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="fChair" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#0f0f12" />
                <stop offset="0.5" stopColor="#1b1b20" />
                <stop offset="1" stopColor="#0f0f12" />
              </linearGradient>
              <linearGradient id="fMug" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#cfc6b8" />
                <stop offset="0.4" stopColor="#f3ede3" />
                <stop offset="1" stopColor="#bdb3a4" />
              </linearGradient>
              <linearGradient id="fLeaf" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0" stopColor="#24432e" />
                <stop offset="0.6" stopColor="#3f6e47" />
                <stop offset="1" stopColor="#6f9a5e" />
              </linearGradient>
              <linearGradient id="fPot" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#8f4a2e" />
                <stop offset="0.45" stopColor="#c0714a" />
                <stop offset="1" stopColor="#7f4029" />
              </linearGradient>
              <linearGradient id="fHaze" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#fff" stopOpacity="0" />
                <stop offset="1" stopColor="#fff" stopOpacity="1" />
              </linearGradient>
              <radialGradient id="fFalloff" cx="0.5" cy="0.45" r="0.75">
                <stop offset="0.45" stopColor="#000" stopOpacity="0" />
                <stop offset="1" stopColor="#000" stopOpacity="0.38" />
              </radialGradient>
              <radialGradient id="fShadow">
                <stop offset="0" stopColor="#000" stopOpacity="0.45" />
                <stop offset="1" stopColor="#000" stopOpacity="0" />
              </radialGradient>
              <filter id="fFocus" x="-5%" y="-5%" width="110%" height="110%">
                <feGaussianBlur stdDeviation="1.6" />
              </filter>
              <filter id="fSoft" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="2.2" />
              </filter>
              <clipPath id="fWin">
                <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} />
              </clipPath>
              <clipPath id="fScreen">
                <rect x="812" y="292" width="436" height="276" rx="3" />
              </clipPath>
              <clipPath id="fLapScreen">
                <rect x="238" y="478" width="214" height="142" rx="3" />
              </clipPath>

              {/* everything in the room that the night should darken */}
              <g id="fRoom">
                {/* window frame and sill */}
                <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} fill="none" stroke="#2b2622" strokeWidth="16" />
                <rect x={WIN.x + WIN.w / 3 - 5} y={WIN.y} width="10" height={WIN.h} fill="#2b2622" />
                <rect x={WIN.x + (2 * WIN.w) / 3 - 5} y={WIN.y} width="10" height={WIN.h} fill="#2b2622" />
                <rect x={WIN.x - 30} y={BASE + 6} width={WIN.w + 60} height="16" fill="#3a332d" />

                {/* desk */}
                <rect x="0" y="640" width="1600" height="52" fill="url(#fWood)" />
                <rect x="0" y="692" width="1600" height="20" fill="#3f2b1e" />
                <rect x="0" y="712" width="1600" height="188" fill="#1d1916" />
                {/* contact shadows on the desk */}
                <ellipse cx="145" cy="644" rx="170" ry="10" fill="url(#fShadow)" />
                <ellipse cx="1030" cy="646" rx="120" ry="12" fill="url(#fShadow)" />
                <ellipse cx="1330" cy="645" rx="46" ry="7" fill="url(#fShadow)" />
                <ellipse cx="1480" cy="646" rx="70" ry="9" fill="url(#fShadow)" />
                
                {/* laptop (sits just outside the card framing; seen on very wide screens) */}
                <g transform="translate(-200 0)">
                  <path d="M222 628 L468 628 L486 642 L204 642 Z" fill="#a7abb2" />
                  <rect x="230" y="470" width="230" height="158" rx="8" fill="#1c1d21" />
                </g>

                {/* monitor */}
                <rect x="1012" y="578" width="36" height="58" fill="#26262a" />
                <ellipse cx="1030" cy="640" rx="78" ry="8" fill="#1f1f23" />
                <rect x="800" y="280" width="460" height="300" rx="10" fill="#111214" />

                {/* snake plant, left of the desk */}
                <g transform="translate(78 0)">
                <ellipse cx="418" cy="644" rx="52" ry="7" fill="url(#fShadow)" />
                <g className="film-sway">
                  {[
                    "M408 600 C396 540 392 480 402 404 C414 466 420 540 418 600 Z",
                    "M414 600 C420 530 436 470 462 430 C452 492 440 548 424 600 Z",
                    "M404 600 C386 548 366 500 344 470 C372 492 398 540 412 600 Z",
                    "M420 600 C430 552 452 520 480 500 C462 536 442 566 428 600 Z",
                    "M398 600 C392 560 380 530 366 512 C386 526 400 556 406 600 Z",
                    "M412 600 C410 556 416 500 428 450 C432 506 428 556 420 600 Z",
                  ].map((d, i) => (
                    <path key={i} d={d} fill="url(#fLeaf)" stroke="#c7c27a" strokeOpacity="0.45" strokeWidth="1.6" />
                  ))}
                  <path d="M405 560 C404 520 404 470 403 430" stroke="#9cbf7e" strokeOpacity="0.25" strokeWidth="2" fill="none" />
                </g>
                <path d="M384 604 h68 l-7 40 h-54 z" fill="url(#fPot)" />
                <rect x="380" y="596" width="76" height="11" rx="3" fill="#c97c55" />
                <rect x="380" y="605" width="76" height="3" fill="#000" opacity="0.18" />

                </g>

                {/* pothos in a little ceramic pot, right of the monitor stand */}
                <g transform="translate(-62 0)">
                <ellipse cx="1210" cy="644" rx="30" ry="5" fill="url(#fShadow)" />
                <path d="M1190 612 h40 l-4 30 h-32 z" fill="#e3ddd2" />
                <path d="M1190 612 h40 l-1 6 h-38 z" fill="#000" opacity="0.08" />
                <g className="film-sway" style={{ animationDelay: "-2.4s" }} fill="#4b8a4e">
                  <path d="M1228 614 C1238 626 1240 646 1236 668" fill="none" stroke="#3d6e40" strokeWidth="2" />
                  {[
                    [1198, 602, -30], [1210, 596, 5], [1222, 602, 32], [1204, 608, -60], [1218, 606, 60],
                    [1234, 628, 80], [1238, 650, 95], [1235, 668, 100],
                  ].map(([x, y, r], i) => (
                    <path key={i} d="M0 0 C-8 -6 -9 -15 0 -18 C9 -15 8 -6 0 0 Z" transform={`translate(${x} ${y}) rotate(${r}) scale(0.9)`} fill={i % 3 ? "#4b8a4e" : "#6aa35f"} />
                  ))}
                </g>
                </g>

                {/* desk lamp */}
                <ellipse cx="1480" cy="640" rx="50" ry="9" fill="#202022" />
                <path d="M1480 636 L1522 500 L1432 432" fill="none" stroke="#2a2a2d" strokeWidth="8" strokeLinejoin="round" />
                <path d="M1398 420 L1462 408 L1472 450 L1394 466 Z" fill="#2a2a2d" />

                {/* the developer, seen from behind */}
                {/* coffee: moved by the coffee loop (handle point at the origin) */}
                <g ref={set("mugShadow")}>
                  <ellipse cx="-36" cy="642" rx="34" ry="6" fill="url(#fShadow)" />
                </g>

                <g className="film-dev">
                  {/* body in a hoodie, breathing slowly */}
                  <g className="film-breathe">
                    <path d="M470 900 C470 770 540 652 700 634 C860 652 930 770 930 900 Z" fill="url(#fHood)" />
                    <path d="M520 770 C538 705 580 672 626 662 L644 704 C604 722 574 760 566 806 Z" fill="#2f3a48" className="film-arm-l" />
                    <path d="M880 770 C862 705 820 672 774 662 L756 704 C796 722 826 760 834 806 Z" fill="#2f3a48" className="film-arm-r" ref={set("armR")} />
                    {/* seams and folds */}
                    <g fill="none" stroke="#1f2833" strokeWidth="3" strokeLinecap="round" opacity="0.7">
                      <path d="M600 668 C590 700 584 740 586 790" />
                      <path d="M800 668 C810 700 816 740 814 790" />
                      <path d="M640 720 C660 740 690 748 720 744" opacity="0.6" />
                    </g>
                    <path d="M560 690 C600 664 650 652 700 652" fill="none" stroke="#4a5a6e" strokeWidth="3" strokeLinecap="round" opacity="0.45" />
                    {/* the hood, bunched behind the neck */}
                    <path d="M598 654 C606 616 652 600 700 602 C748 600 794 616 802 654 C770 676 630 676 598 654 Z" fill="#2a3442" />
                    <path d="M622 650 C640 628 672 620 700 620 C728 620 760 628 778 650 C750 662 650 662 622 650 Z" fill="#1d2530" />
                  </g>
                  {/* neck */}
                  <path d="M676 548 h48 v72 q-24 14 -48 0 z" fill="url(#fSkin)" />
                  <rect x="676" y="548" width="48" height="40" fill="url(#fNeckShade)" />

                  {/* office chair */}
                  <rect x="572" y="694" width="256" height="230" rx="38" fill="url(#fChair)" />
                  <rect x="572" y="694" width="256" height="230" rx="38" fill="none" stroke="#2c2c33" strokeWidth="2" />
                  <g stroke="#ffffff" strokeOpacity="0.035" strokeWidth="2">
                    {Array.from({ length: 11 }, (_, i) => (
                      <path key={i} d={`M${596 + i * 21} 704 V900`} />
                    ))}
                  </g>
                  <path d="M596 812 C650 794 750 794 804 812" fill="none" stroke="#26262c" strokeWidth="6" strokeLinecap="round" />
                </g>

                {/* the mug, the arm that drinks from it, the hand */}
                <g ref={set("mug")}>
                  <path d="M-60 -23 h48 l-3 42 a6 6 0 0 1 -6 5 h-30 a6 6 0 0 1 -6 -5 z" fill="url(#fMug)" />
                  <ellipse cx="-36" cy="-23" rx="24" ry="4" fill="#f6f1e8" />
                  <ellipse cx="-36" cy="-22.4" rx="20" ry="2.8" fill="#3a2215" />
                  <path d="M-13 -14 c16 0 16 24 0 24" fill="none" stroke="#e5ddd0" strokeWidth="6" />
                  <path d="M-52 -14 v28" stroke="#fff" strokeOpacity="0.5" strokeWidth="3" strokeLinecap="round" />
                </g>
                <g ref={set("drinkArm")} opacity="0" strokeLinecap="round" fill="none">
                  <path ref={set("armUpper")} d="M792 668 L846 742" stroke="#34404f" strokeWidth="44" />
                  <path ref={set("armFore")} d="M846 742 L846 742" stroke="#303b49" strokeWidth="36" />
                  <g ref={set("hand")}>
                    <ellipse cx="-4" cy="2" rx="15" ry="12" fill="#7b5038" />
                    <path d="M-8 -6 q10 -4 14 4" stroke="#5c3a28" strokeWidth="2" />
                  </g>
                </g>

                {/* head, seen from behind; it tips back a little to drink */}
                <g ref={set("headTilt")}>
                  <g className="film-head">
                    {/* ears, mostly under the headphones */}
                    <ellipse cx="641" cy="522" rx="10" ry="18" fill="#7b5038" />
                    <ellipse cx="759" cy="522" rx="10" ry="18" fill="#7b5038" />
                    {/* hair: short, faded at the nape */}
                    <path d="M641 492 C638 448 664 428 700 428 C738 428 764 450 760 494 C758 540 746 572 724 586 C708 594 692 594 676 586 C654 572 643 540 641 492 Z" fill="url(#fHair)" />
                    <g fill="none" stroke="#2e231b" strokeWidth="2" strokeLinecap="round" opacity="0.8">
                      <path d="M662 452 C674 440 690 436 704 437" />
                      <path d="M680 446 C700 440 724 444 740 456" />
                      <path d="M656 480 C664 462 680 452 696 450" />
                      <path d="M712 452 C728 458 744 470 750 486" />
                      <path d="M690 470 C702 464 716 466 726 474" opacity="0.6" />
                    </g>
                    <path d="M648 470 C652 446 676 432 700 431" fill="none" stroke="#3a2c21" strokeWidth="3" opacity="0.5" />
                    {/* headphones */}
                    <path d="M638 506 C636 444 664 414 700 414 C736 414 764 444 762 506" fill="none" stroke="#18181b" strokeWidth="11" strokeLinecap="round" />
                    <path d="M650 468 C660 436 680 424 700 423" fill="none" stroke="#4a4a52" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
                    <rect x="622" y="494" width="30" height="58" rx="14" fill="#1c1c20" />
                    <rect x="748" y="494" width="30" height="58" rx="14" fill="#1c1c20" />
                    <rect x="626" y="500" width="10" height="44" rx="5" fill="#2e2e35" />
                    <rect x="764" y="500" width="10" height="44" rx="5" fill="#2e2e35" />
                  </g>
                </g>
              </g>

              <mask id="fHazeMask">
                <rect x={WIN.x} y={BASE - 230} width={WIN.w} height="230" fill="url(#fHaze)" />
              </mask>
              <mask id="fShadeMask" style={{ maskType: "alpha" }}>
                <path d={`M0 0H1600V900H0Z M${WIN.x} ${WIN.y}V${BASE}H${WIN.x + WIN.w}V${WIN.y}Z`} fillRule="evenodd" fill="#000" />
                <use href="#fRoom" />
              </mask>
            </defs>

            {/* wall */}
            <rect width="1600" height="900" fill="#e8dfd2" ref={set("wall")} />

            {/* the view */}
            <g clipPath="url(#fWin)">
              <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} fill="url(#fSky)" />
              <g ref={set("stars")} opacity="0" fill="#fff">
                {STARS.map((s, i) => (
                  <circle key={i} cx={s.x} cy={s.y} r={s.r} className={i % 3 ? undefined : "film-twinkle"} style={{ animationDelay: `${(i % 7) * 0.4}s` }} />
                ))}
              </g>
              <g ref={set("sun")}>
                <circle r="150" fill="url(#fSunGlow)" />
                <circle r="34" fill="#fffbe8" ref={set("sunCore")} />
              </g>
              <g ref={set("moon")} opacity="0">
                <circle r="70" fill="url(#fSunGlow)" opacity="0.35" />
                <circle r="24" fill="#efeadb" />
                <circle cx="-7" cy="-5" r="5" fill="#d9d2c0" />
                <circle cx="6" cy="7" r="3.5" fill="#d9d2c0" />
              </g>
              <g ref={set("clouds")} fill="#fff" opacity="0.85">
                <g className="film-cloud" style={{ animationDuration: "70s" }}>
                  <ellipse cx="380" cy="170" rx="90" ry="18" />
                  <ellipse cx="430" cy="160" rx="60" ry="22" />
                  <ellipse cx="330" cy="176" rx="50" ry="12" />
                </g>
                <g className="film-cloud" style={{ animationDuration: "95s", animationDelay: "-30s" }}>
                  <ellipse cx="980" cy="130" rx="120" ry="16" />
                  <ellipse cx="1040" cy="120" rx="70" ry="20" />
                </g>
                <g className="film-cloud" style={{ animationDuration: "80s", animationDelay: "-55s" }}>
                  <ellipse cx="760" cy="230" rx="70" ry="10" />
                  <ellipse cx="800" cy="224" rx="40" ry="12" />
                </g>
              </g>
              <g ref={set("birds")} opacity="0" fill="none" stroke="#3a3a46" strokeWidth="2" strokeLinecap="round">
                <g className="film-birds">
                  <path d="M300 220 q6 -6 12 0 q6 -6 12 0" />
                  <path d="M330 206 q5 -5 10 0 q5 -5 10 0" />
                  <path d="M352 226 q4 -4 8 0 q4 -4 8 0" />
                </g>
              </g>
              <g ref={set("far")} fill="#a9bdd3" filter="url(#fFocus)">
                {FAR.map((b, i) => (
                  <rect key={i} x={b.x} y={BASE - b.h - 30} width={b.w} height={b.h + 30} />
                ))}
              </g>
              <g ref={set("near")} fill="#7d8ea8">
                {NEAR.map((b, i) => (
                  <rect key={i} x={b.x} y={BASE - b.h} width={b.w} height={b.h} />
                ))}
                {/* Burj Khalifa */}
                <path d="M462 560 L468 420 L478 420 L483 330 L491 330 L496 250 L499 170 L500.5 96 L502 170 L505 250 L510 330 L518 330 L523 420 L533 420 L539 560 Z" />
              </g>
              <g ref={set("cityLights")} opacity="0" fill="#ffd89a">
                {LIGHTS.map((l, i) => (
                  <rect key={i} x={l.x} y={l.y} width="5" height="7" className={l.k % 9 === 0 ? "film-flicker" : undefined} />
                ))}
                <circle cx="500.5" cy="100" r="2.5" fill="#ff5a4a" className="film-flicker" />
              </g>
              {/* haze on the horizon, coloured like the low sky */}
              <rect x={WIN.x} y={BASE - 230} width={WIN.w} height="230" fill="#cfe4f1" mask="url(#fHazeMask)" opacity="0.55" ref={set("hazeColor")} />
              {/* reflections on the glass */}
              <g fill="#fff" opacity="0.07">
                <path d="M300 70 L380 70 L170 560 L90 560 Z" />
                <path d="M410 70 L430 70 L220 560 L200 560 Z" />
                <path d="M1120 70 L1210 70 L1000 560 L910 560 Z" />
              </g>
            </g>
            {/* light falls off into the corners of the room */}
            <rect width="1600" height="900" fill="url(#fFalloff)" />

            {/* reflection of the sky on the desk */}
            <rect x="0" y="640" width="1600" height="16" fill="#cfe4f1" opacity="0.2" ref={set("deskSheen")} />

            {/* the room */}
            <use href="#fRoom" />

            {/* steam from the coffee */}
            <g ref={set("steam")} fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0" filter="url(#fSoft)">
              <path className="film-steam" d="M-8 0 c-8 -14 8 -22 0 -36 c-8 -14 8 -22 0 -34" />
              <path className="film-steam" style={{ animationDelay: "-0.9s" }} d="M6 0 c-8 -14 8 -22 0 -36 c-8 -14 8 -22 0 -34" />
              <path className="film-steam" style={{ animationDelay: "-1.8s" }} d="M-1 -4 c8 -14 -8 -22 0 -36 c8 -14 -8 -22 0 -30" />
            </g>

            {/* colour of the hour, then night */}
            <rect width="1600" height="900" fill="#fff" opacity="0" ref={set("tint")} />
            <rect width="1600" height="900" fill="#070b1c" mask="url(#fShadeMask)" opacity="0" ref={set("shade")} />

            {/* light sources */}
            <g className="film-light">
              <ellipse cx="1030" cy="460" rx="560" ry="380" fill="url(#fMon)" ref={set("monGlow")} />
              <ellipse cx="145" cy="560" rx="260" ry="190" fill="url(#fMon)" ref={set("lapGlow")} />
              <path d="M1402 462 L1462 452 L1580 640 L1240 640 Z" fill="url(#fCone)" opacity="0" ref={set("lampCone")} />
              <ellipse cx="1410" cy="646" rx="220" ry="26" fill="url(#fWarm)" opacity="0" ref={set("lampPool")} />
              <circle cx="1426" cy="458" r="16" fill="url(#fWarm)" opacity="0" ref={set("bulb")} />
            </g>

            {/* light catching the developer's outline */}
            <g fill="none" strokeLinecap="round" filter="url(#fSoft)" className="film-light">
              <g stroke="#9cc1ff" strokeWidth="5" opacity="0" ref={set("rimCool")}>
                <path d="M738 452 C756 470 762 500 756 530" />
                <path d="M778 646 C826 658 862 684 884 716" />
              </g>
              <g stroke="#ffb067" strokeWidth="5" opacity="0" ref={set("rimWarm")}>
                <path d="M662 452 C644 470 638 500 644 530" />
                <path d="M622 646 C574 658 538 684 516 716" />
              </g>
            </g>

            {/* screens stay bright at any hour */}
            <g clipPath="url(#fScreen)">
              {/* editor: background, activity bar, tabs */}
              <rect x="812" y="292" width="436" height="276" fill="#0e131b" />
              <rect x="812" y="292" width="14" height="276" fill="#0a0e14" />
              {[0, 1, 2, 3].map((i) => (
                <rect key={i} x="815" y={316 + i * 16} width="8" height="8" rx="2" fill={i ? "#2a3240" : "#6b7a90"} />
              ))}
              <g className="film-code-scroll" ref={set("codeScroll")}>
                <rect ref={set("curLine")} x="826" y={CODE_TOP} width="422" height={LINE_H} fill="#ffffff" opacity="0.04" />
                <clipPath id="fTyped">
                  <rect ref={set("typedDone")} x="812" y={CODE_TOP} width="436" height="0" />
                  <rect ref={set("typedLine")} x="812" y={CODE_TOP} width="0" height={LINE_H} />
                </clipPath>
                <g clipPath="url(#fTyped)" fontFamily="Consolas, 'SF Mono', Menlo, 'Courier New', monospace" fontSize="10.5" style={{ whiteSpace: "pre" }}>
                  {CODE.map((toks, i) => (
                    <g key={i}>
                      <text x="856" y={CODE_TOP + i * LINE_H + 10.5} textAnchor="end" fill="#3b4656" fontSize="9">
                        {i + 1}
                      </text>
                      <text x={CODE_X} y={CODE_TOP + i * LINE_H + 10.5}>
                        {toks.map((tk, j) => (
                          <tspan key={j} fill={tk.c} fontStyle={tk.c === "#5f6f8a" ? "italic" : undefined}>
                            {tk.t}
                          </tspan>
                        ))}
                      </text>
                    </g>
                  ))}
                </g>
                <rect ref={set("caret")} x={CODE_X} y={CODE_TOP + 2} width="1.6" height="11" fill="#e6edf3" className="film-cursor" />
              </g>
              <text ref={set("probe")} x="0" y="-50" fontFamily="Consolas, 'SF Mono', Menlo, 'Courier New', monospace" fontSize="10.5" style={{ whiteSpace: "pre" }}>
                0123456789
              </text>
              {/* tabs on top, status bar below (drawn over the scrolling code) */}
              <rect x="826" y="292" width="422" height="18" fill="#0a0e14" />
              <rect x="826" y="292" width="74" height="18" fill="#0e131b" />
              <rect x="826" y="308" width="74" height="2" fill="#82aaff" />
              <text x="836" y="304" fontFamily="system-ui, sans-serif" fontSize="8.5" fill="#c8d3f5">queue.ts</text>
              <text x="910" y="304" fontFamily="system-ui, sans-serif" fontSize="8.5" fill="#4b5668">socket.ts</text>
              <rect x="812" y="556" width="436" height="12" fill="#1b2a44" />
              <g fontFamily="system-ui, sans-serif" fontSize="7.5" fill="#a9b8d6">
                <text x="820" y="565">main</text>
                <text x="868" y="565">✓ 0 problems</text>
                <text x="1130" y="565" ref={set("lnCol")}>Ln 1, Col 1</text>
                <text x="1196" y="565">TypeScript</text>
              </g>
            </g>
            <g transform="translate(-200 0)">
            <g clipPath="url(#fLapScreen)">
              <rect x="238" y="478" width="214" height="142" fill="#0b0f0c" />
              <g className="film-term">
                {[0, 1].map((copy) =>
                  TERM.map((l, i) => (
                    <rect key={`${copy}-${i}`} x="246" y={486 + (copy * TERM.length + i) * 9} width={l.w * 0.9} height="4" rx="1.5" fill={l.ok ? "#4fd07a" : "#8b949e"} opacity="0.85" />
                  )),
                )}
              </g>
            </g>
            </g>
          </svg>
        </div>

      {/* film look */}
      <div className="film-vignette" />
      <div className="film-grain" />
    </div>
  );
}
