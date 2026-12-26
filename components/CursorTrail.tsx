"use client";

import { useEffect, useRef } from "react";

/*
 * A bundle of thin lines that chase the mouse on springs, each one a little
 * looser than the last, so they fan out on a fast move and gather again when
 * the hand stops. Drawn in the site's orange; on mice only (touch has no
 * cursor to follow). The loop sleeps once the lines have settled.
 */

const LINES = 18;
const POINTS = 36;
const FRICTION = 0.5;
const DRAG = 0.2; // how much each point is pulled along by the one before it
const TAPER = 0.98; // springs get softer down the line

type Pt = { x: number; y: number; vx: number; vy: number };

export default function CursorTrail() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const g = canvas.getContext("2d");
    if (!g) return;

    const mouse = { x: 0, y: 0 };
    let lines: { spring: number; friction: number; pts: Pt[] }[] = [];
    let frame = 0;
    let dpr = 1;

    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
    };

    const start = (x: number, y: number) => {
      lines = Array.from({ length: LINES }, (_, i) => ({
        spring: 0.45 + (i / LINES) * 0.025 + Math.random() * 0.1 - 0.05,
        friction: FRICTION + Math.random() * 0.01 - 0.005,
        pts: Array.from({ length: POINTS }, () => ({ x, y, vx: 0, vy: 0 })),
      }));
    };

    const step = () => {
      frame = 0;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, canvas.width, canvas.height);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.lineWidth = 1;
      g.lineCap = "round";
      g.strokeStyle = "rgba(212, 86, 43, 0.22)";
      let moving = 0;

      for (const line of lines) {
        let k = line.spring;
        const p = line.pts;
        for (let i = 0; i < p.length; i++) {
          const a = p[i];
          const lead = i === 0 ? { x: mouse.x, y: mouse.y, vx: 0, vy: 0 } : p[i - 1];
          a.vx += (lead.x - a.x) * k + lead.vx * DRAG;
          a.vy += (lead.y - a.y) * k + lead.vy * DRAG;
          a.vx *= line.friction;
          a.vy *= line.friction;
          a.x += a.vx;
          a.y += a.vy;
          moving += Math.abs(a.vx) + Math.abs(a.vy);
          k *= TAPER;
        }
        // a smooth curve through the midpoints
        g.beginPath();
        g.moveTo(p[0].x, p[0].y);
        for (let i = 1; i < p.length - 2; i++) {
          g.quadraticCurveTo(p[i].x, p[i].y, (p[i].x + p[i + 1].x) / 2, (p[i].y + p[i + 1].y) / 2);
        }
        const n = p.length;
        g.quadraticCurveTo(p[n - 2].x, p[n - 2].y, p[n - 1].x, p[n - 1].y);
        g.stroke();
      }

      // keep going while anything still moves; settled lines sit under the cursor
      if (moving > 0.05 * LINES) frame = requestAnimationFrame(step);
      else g.clearRect(0, 0, canvas.width, canvas.height);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      if (!lines.length) start(mouse.x, mouse.y);
      if (!frame) frame = requestAnimationFrame(step);
    };

    size();
    window.addEventListener("resize", size);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", size);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={ref} className="cursor-trail" aria-hidden="true" />;
}
