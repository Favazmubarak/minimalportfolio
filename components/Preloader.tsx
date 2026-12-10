"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

const words = [
  { text: "مرحبا", arabic: true },
  { text: "Hello", arabic: false },
  { text: "Hi, I'm Favaz", arabic: false },
];

/** Short intro: Arabic greeting, then English, then the curtain lifts. */
export default function Preloader({ onDone }: { onDone: () => void }) {
  const [show, setShow] = useState(true);
  const [i, setI] = useState(0);
  const [count, setCount] = useState(0);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("intro-seen") === "1";
      sessionStorage.setItem("intro-seen", "1");
    } catch {}
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (seen || reduce) {
      setShow(false);
      onDone();
      return;
    }
    const t1 = setTimeout(() => setI(1), 650);
    const t2 = setTimeout(() => setI(2), 1250);
    const t3 = setTimeout(() => setShow(false), 2050);
    const start = performance.now();
    let raf = 0;
    const loop = (t: number) => {
      const p = Math.min(1, (t - start) / 1900);
      setCount(Math.round(p * 100));
      if (p < 1) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AnimatePresence onExitComplete={onDone}>
      {show && (
        <motion.div
          className="loader"
          initial={{ y: 0 }}
          exit={{ y: "-100%", borderBottomLeftRadius: "50% 12%", borderBottomRightRadius: "50% 12%" }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
          aria-hidden
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={i}
              className="loader-word"
              initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -24, filter: "blur(6px)" }}
              transition={{ duration: 0.35 }}
            >
              <span className="loader-dot" />
              <span className={words[i].arabic ? "arabic" : undefined}>{words[i].text}</span>
            </motion.div>
          </AnimatePresence>
          <span className="loader-place">Dubai · United Arab Emirates</span>
          <span className="loader-count">{String(count).padStart(3, "0")}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
