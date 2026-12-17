"use client";

import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "framer-motion";
import type { MotionValue } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { aboutIntro, stats } from "@/data/content";
import Film, { dayAt } from "./Film";

/*
 * About: the text plays once on its own when the section comes into view
 * (the headline types itself, typo and all). Scrolling only plays the film:
 * a day of work from morning to night, with a sticky-note pad on it that tears
 * off a sheet every time the day moves on.
 */

const ease = [0.22, 1, 0.36, 1] as const;

/** Every state of the headline while it is typed, including the typo and its fix. */
function keystrokes(final: string, typo?: { wrong: string; right: string }) {
  const out = [""];
  const at = typo ? final.indexOf(typo.right) : -1;
  let i = 0;
  while (i < final.length) {
    if (typo && i === at) {
      const w = typo.wrong;
      for (let k = 1; k <= w.length; k++) out.push(final.slice(0, i) + w.slice(0, k));
      for (let k = 0; k < 7; k++) out.push(out[out.length - 1]); // notice it
      let same = 0;
      while (same < w.length && w[same] === typo.right[same]) same++;
      for (let k = w.length - 1; k >= same; k--) out.push(final.slice(0, i) + w.slice(0, k));
      for (let k = 0; k < 2; k++) out.push(out[out.length - 1]);
      i += same;
      continue;
    }
    i++;
    out.push(final.slice(0, i));
  }
  return out;
}

function Typed({ title, typo, play, onDone }: { title: string; typo?: { wrong: string; right: string }; play: boolean; onDone: () => void }) {
  const plain = title.replace(/\*/g, "");
  const s = title.indexOf("*");
  const e = title.indexOf("*", s + 1) - 1;
  const frames = useMemo(() => keystrokes(plain, typo), [plain, typo]);
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!play) return;
    let k = 0;
    let timer: ReturnType<typeof setTimeout>;
    const step = () => {
      k++;
      setN(k);
      if (k >= frames.length - 1) {
        onDone();
        return;
      }
      // a human rhythm: quick keys, small random hesitations
      timer = setTimeout(step, 48 + Math.random() * 70);
    };
    timer = setTimeout(step, 350);
    return () => clearTimeout(timer);
  }, [play, frames.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const text = frames[n];
  const done = n >= frames.length - 1;
  return (
    <>
      <span>{text.slice(0, s)}</span>
      {text.length > s && (
        <em>
          {text.slice(s, Math.min(text.length, e))}
          {done && (
            <svg className="scribble" viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true">
              <motion.path
                d="M2 8 C 30 3, 60 11, 92 6 S 150 3, 198 7"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.7, ease }}
              />
            </svg>
          )}
        </em>
      )}
      {text.length > e && <span>{text.slice(e)}</span>}
      {!done && <span className="caret" aria-hidden="true" />}
    </>
  );
}

function Count({ value, play, delay }: { value: number; play: boolean; delay: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!play) return;
    const c = animate(0, value, { duration: 1.4, delay, ease, onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [play, value, delay]);
  return <>{n}</>;
}

/** A sticky-note pad on the film: the hour and what's happening, one sheet torn off per change. */
function NotePad({ p }: { p: MotionValue<number> }) {
  const [now, setNow] = useState(() => dayAt(0));
  useMotionValueEvent(p, "change", (v) => {
    const d = dayAt(v);
    setNow((old) => (old.clock === d.clock && old.index === d.index ? old : d));
  });
  return (
    <div className="note-pad" aria-hidden="true">
      <span className="note-under" />
      <span className="note-under two" />
      <AnimatePresence initial={false}>
        <motion.div
          key={now.index}
          className="note-sheet"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, rotate: 0, y: 0, x: 0 }}
          exit={{
            rotate: now.index % 2 ? -18 : 16,
            y: 140,
            x: now.index % 2 ? -40 : 30,
            opacity: 0,
            transition: { duration: 0.7, ease: [0.5, 0, 0.75, 0] },
          }}
          transition={{ duration: 0.25 }}
        >
          <span className="note-tape" />
          <span className="note-time">{now.clock}</span>
          <p>{now.text}</p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function useDesktop() {
  const [ok, setOk] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 961px)");
    const set = () => setOk(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);
  return ok;
}

export default function About() {
  const ref = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const desktop = useDesktop();

  // desktop: the section pins and the film plays across the pin; phones: it plays as the section passes by
  const pinned = useScroll({ target: ref, offset: ["start start", "end end"] }).scrollYProgress;
  const passing = useScroll({ target: ref, offset: ["start end", "end start"] }).scrollYProgress;
  const p = desktop ? pinned : passing;
  const cardScale = useTransform(pinned, [0, 0.1], [0.94, 1], { clamp: true });

  const inView = useInView(textRef, { once: true, amount: 0.5 });
  const [typed, setTyped] = useState(false);

  const rise = (d: number) => ({
    initial: { opacity: 0, y: 18, filter: "blur(6px)" },
    animate: typed ? { opacity: 1, y: 0, filter: "blur(0px)" } : {},
    transition: { duration: 0.9, delay: d, ease },
  });

  return (
    <section id="about" className="about">
      <div className="about-pin" ref={ref}>
        <div className="about-stage">
          <div className="wrap about-layout">
            <div className="about-side" ref={textRef}>
              <motion.p
                className="about-eyebrow mono"
                initial={{ opacity: 0, x: -10 }}
                animate={inView ? { opacity: 1, x: 0 } : {}}
                transition={{ duration: 0.7, ease }}
              >
                <i>01</i> About
              </motion.p>
              <h2 className="about-title" aria-label={aboutIntro.title.replace(/\*/g, "")}>
                {/* the finished line, unseen, holds the exact space while it is typed */}
                <span className="about-title-hold" aria-hidden="true">
                  {aboutIntro.title.split("*").map((part, i) => (i === 1 ? <em key={i}>{part}</em> : part))}
                </span>
                <span>
                  <Typed title={aboutIntro.title} typo={aboutIntro.typo} play={inView} onDone={() => setTyped(true)} />
                </span>
              </h2>
              <div className="about-copy">
                {aboutIntro.body.map((line, i) => (
                  <motion.p key={i} {...rise(0.15 + i * 0.14)}>
                    {line}
                  </motion.p>
                ))}
              </div>
              <div className="about-stats">
                {stats.map((s, i) => (
                  <motion.div key={s.label} className="about-stat" {...rise(0.45 + i * 0.08)}>
                    <div className="about-stat-num">
                      <Count value={s.value} play={typed} delay={0.5 + i * 0.08} />
                      <sup>{s.suffix}</sup>
                    </div>
                    <p>{s.label}</p>
                  </motion.div>
                ))}
              </div>
            </div>
            <motion.div className="about-film-card" style={{ scale: cardScale }}>
              <Film progress={p} />
              <NotePad p={p} />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
