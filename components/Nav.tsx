"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useState } from "react";
import { profile } from "@/data/content";

const links = [
  { href: "#work", label: "Work" },
  { href: "#about", label: "About" },
  { href: "#experience", label: "Experience" },
  { href: "#contact", label: "Contact" },
];

export default function Nav({ ready }: { ready: boolean }) {
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > prev && y > 240 && !open);
  });

  return (
    <>
      <motion.header
        className="nav"
        initial={{ y: -90 }}
        animate={{ y: ready && !hidden ? 0 : -90 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="wrap nav-inner">
          <a href="#top" className="logo" aria-label="Back to top">
            af<span>.</span>
          </a>
          <nav className="nav-bar nav-links" aria-label="Main">
            {links.map((l) => (
              <a key={l.href} href={l.href} className="nav-link">
                {l.label}
              </a>
            ))}
            <a href={`mailto:${profile.email}`} className="nav-cta">
              <span className="dot" /> Let&apos;s talk
            </a>
          </nav>
          <button
            className="menu-btn"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
              <motion.path
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                animate={{ d: open ? "M3 3L15 15" : "M2 6H16" }}
              />
              <motion.path
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                animate={{ d: open ? "M3 15L15 3" : "M2 12H16" }}
              />
            </svg>
          </button>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="mobile-menu"
            initial={{ clipPath: "circle(0% at 92% 6%)" }}
            animate={{ clipPath: "circle(150% at 92% 6%)" }}
            exit={{ clipPath: "circle(0% at 92% 6%)" }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            <div>
              {links.map((l, i) => (
                <motion.a
                  key={l.href}
                  href={l.href}
                  className="big"
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 + i * 0.07 }}
                >
                  {l.label}
                </motion.a>
              ))}
            </div>
            <div className="mono" style={{ opacity: 0.6 }}>
              {profile.email}
              <br />
              Dubai, UAE
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
