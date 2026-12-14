"use client";

import { motion, useMotionTemplate, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { projects } from "@/data/content";
import ProjectArt from "./ProjectArt";
import { useMedia } from "./useMedia";

/**
 * Scroll-driven stage that opens the Work section: a small window onto the
 * project gallery widens to fill the screen while the title splits apart.
 * Uses clip-path and transforms only, so it never triggers layout.
 */
export default function ExpandStage() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const wide = useMedia("(min-width: 961px)", true);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });

  const startX = wide ? 33 : 9; // % inset from each side at rest
  const startY = wide ? 28 : 26;
  const end = reduced ? 0 : 0.8;

  const ix = useTransform(p, [0, end], [reduced ? 0 : startX, 0]);
  const iy = useTransform(p, [0, end], [reduced ? 0 : startY, 0]);
  const r = useTransform(p, [0, end], [reduced ? 0 : 28, 0]);
  const clip = useMotionTemplate`inset(${iy}% ${ix}% round ${r}px)`;

  const zoom = useTransform(p, [0, end], [reduced ? 1 : 1.35, 1]);
  const blurPx = useTransform(p, [0, end * 0.7], [reduced ? 0 : 6, 0]);
  const blur = useMotionTemplate`blur(${blurPx}px)`;
  const gap = useTransform(p, [0, end], [0, wide ? 18 : 10]);

  const leftX = useTransform(p, [0, end], ["0vw", reduced ? "0vw" : "-60vw"]);
  const rightX = useTransform(p, [0, end], ["0vw", reduced ? "0vw" : "60vw"]);
  const hint = useTransform(p, [0, 0.12], [1, 0]);
  const caption = useTransform(p, [0.7, 0.9], [0, 1]);

  return (
    <div className="xstage" ref={ref} data-reduced={reduced ? "true" : "false"}>
      <div className="xstage-sticky">
        <motion.div className="xstage-frame" style={{ clipPath: clip }}>
          <motion.div className="xstage-grid" style={{ scale: zoom, filter: blur, gap, padding: gap }}>
            {projects.map((pr) => (
              <div className="xstage-tile" key={pr.id} style={{ background: pr.tone }}>
                <ProjectArt project={pr} />
                <span className="xstage-tag mono">
                  {pr.index} · {pr.title.split(" — ")[0]}
                </span>
              </div>
            ))}
          </motion.div>
        </motion.div>

        <h2 className="xstage-title" aria-label="Things I've built">
          <motion.span style={{ x: leftX }} aria-hidden>
            Things I&apos;ve
          </motion.span>
          <motion.span style={{ x: rightX }} aria-hidden>
            <em>built.</em>
          </motion.span>
        </h2>

        <motion.p className="xstage-hint mono" style={{ opacity: hint }} aria-hidden>
          <i>(03)</i> Selected work · scroll to open
        </motion.p>
        <motion.p className="xstage-caption mono" style={{ opacity: caption }} aria-hidden>
          {projects.length} projects · scroll for the details ↓
        </motion.p>
      </div>
    </div>
  );
}
