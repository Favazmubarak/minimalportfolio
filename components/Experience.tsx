"use client";

import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useLayoutEffect, useRef, useState } from "react";
import { experience } from "@/data/content";
import { MaskLines } from "./Reveal";
import { useCinematic } from "./useMedia";

const ease = [0.22, 1, 0.36, 1] as const;

function yearOf(period: string) {
  return period.match(/\d{4}/)?.[0] ?? "";
}

function Panel({
  e,
  i,
  progress,
  cinematic,
}: {
  e: (typeof experience)[number];
  i: number;
  progress: MotionValue<number>;
  cinematic: boolean;
}) {
  // Giant year drifts against the scroll direction for depth.
  const drift = useTransform(progress, [0, 1], cinematic ? [160 + i * 60, -260 - i * 60] : [0, 0]);

  return (
    <article className="exph-panel">
      <motion.span className="exph-year" style={{ x: drift }} aria-hidden>
        {yearOf(e.period)}
      </motion.span>

      <div className="exph-panel-inner">
        <motion.div
          className="exph-meta mono"
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.8, ease }}
        >
          <span className="exph-num">0{i + 1}</span>
          <span>{e.period}</span>
        </motion.div>

        <MaskLines as="h3" className="exph-role" lines={[e.role]} />

        <motion.p
          className="exph-company"
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.8, delay: 0.15, ease }}
        >
          <b>{e.company}</b> · {e.place}
        </motion.p>

        <ul className="exph-points">
          {e.points.map((p, k) => (
            <motion.li
              key={p}
              initial={{ opacity: 0, x: 40, filter: "blur(6px)" }}
              whileInView={{ opacity: 1, x: 0, filter: "blur(0px)" }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8, delay: 0.25 + k * 0.08, ease }}
            >
              {p}
            </motion.li>
          ))}
        </ul>
      </div>
    </article>
  );
}

/**
 * Horizontal timeline: on wide screens the section pins and vertical scroll
 * moves the panels sideways. On small screens or with reduced motion it is a
 * normal vertical list (same markup, CSS switches the layout).
 */
export default function Experience() {
  const cinematic = useCinematic();
  const outer = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const travel = useMotionValue(0);
  const [height, setHeight] = useState<number | undefined>(undefined);
  const [active, setActive] = useState(0);

  useLayoutEffect(() => {
    if (!cinematic) {
      travel.set(0);
      setHeight(undefined);
      return;
    }
    const measure = () => {
      const el = track.current;
      if (!el) return;
      const t = Math.max(0, el.scrollWidth - window.innerWidth);
      travel.set(t);
      setHeight(t + window.innerHeight);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (track.current) ro.observe(track.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [cinematic, travel]);

  const { scrollYProgress } = useScroll({ target: outer, offset: ["start start", "end end"] });
  const x = useTransform(() => -scrollYProgress.get() * travel.get());
  const bar = useSpring(scrollYProgress, { stiffness: 160, damping: 30, mass: 0.3 });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    // The active role is the last panel whose left edge has passed the middle of the screen.
    // Computed from layout + progress, so it never lags a frame behind the transform.
    const panels = track.current?.querySelectorAll<HTMLElement>(".exph-panel");
    if (!panels) return;
    const shift = v * travel.get();
    let idx = 0;
    panels.forEach((el, i) => {
      if (el.offsetLeft - shift < window.innerWidth * 0.5) idx = i;
    });
    setActive(idx);
  });

  return (
    <section
      className="exph"
      id="experience"
      ref={outer}
      data-cinematic={cinematic ? "true" : "false"}
      style={{ height }}
    >
      <div className="exph-sticky">
        <div className="exph-hud wrap mono" aria-hidden>
          <span>
            <i>(02)</i> Experience
          </span>
          <span className="exph-hud-count">
            {String(active + 1).padStart(2, "0")} / {String(experience.length).padStart(2, "0")}
          </span>
          <span className="exph-hud-bar">
            <motion.span style={{ scaleX: bar }} />
          </span>
        </div>

        <motion.div className="exph-track" ref={track} style={{ x }}>
          <div className="exph-intro">
            <MaskLines
              as="h2"
              className="section-title exph-title"
              lines={[<>Where I&apos;ve</>, <em key="w">worked.</em>]}
              stagger={0.1}
            />
            <motion.p
              className="exph-hint mono"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.6 }}
            >
              {cinematic ? "Keep scrolling" : "Three teams, two countries"}
              <span className="exph-arrow" aria-hidden>
                {cinematic ? "→" : "↓"}
              </span>
            </motion.p>
          </div>

          {experience.map((e, i) => (
            <Panel key={e.company} e={e} i={i} progress={scrollYProgress} cinematic={cinematic} />
          ))}

          <div className="exph-end">
            <p className="exph-end-text">
              Next chapter:
              <br />
              <em>your team?</em>
            </p>
            <a href="#contact" className="btn btn-dark">
              Let&apos;s talk <span className="arrow">↗</span>
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
