"use client";

import { AnimatePresence, MotionConfig, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useEffect, useState } from "react";
import { profile } from "@/data/content";

const cinemaEase = [0.76, 0, 0.24, 1] as const;
const nikeEase = [0.22, 1, 0.36, 1] as const;
const notchSpring = { type: "spring", stiffness: 260, damping: 28, mass: 0.9 } as const;

function AnimatedRest({
  letters,
  expanded,
  openDelay,
  closeDelay,
  className = "logo-rest-inner",
}: {
  letters: string[];
  expanded: boolean;
  openDelay: number;
  closeDelay: number;
  className?: string;
}) {
  return (
    <span
      className="logo-rest"
      data-expanded={expanded ? "true" : "false"}
      style={{
        transitionDelay: `${expanded ? openDelay : closeDelay + 0.12}s`,
      }}
      aria-hidden
    >
      <span className={className}>
        {letters.map((char, i) => (
          <motion.span
            key={i}
            className="logo-char"
            initial={{ opacity: 0, y: "-0.18em", filter: "blur(4px)" }}
            animate={
              expanded
                ? { opacity: 1, y: "0em", filter: "blur(0px)" }
                : { opacity: 0, y: "-0.18em", filter: "blur(4px)" }
            }
            transition={{
              duration: expanded ? 0.65 : 0.38,
              delay: expanded
                ? openDelay + 0.12 + i * 0.04
                : closeDelay + (letters.length - 1 - i) * 0.025,
              ease: nikeEase,
            }}
          >
            {char}
          </motion.span>
        ))}
      </span>
    </span>
  );
}

function BrandLogo({ ready, compact }: { ready: boolean; compact: boolean }) {
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (!ready) return;

    let closeTimer: ReturnType<typeof setTimeout> | undefined;
    let intervalId: ReturnType<typeof setInterval> | undefined;

    const runCycle = () => {
      setExpanded(true);
      closeTimer = setTimeout(() => setExpanded(false), 3400);
    };

    const startTimer = setTimeout(() => {
      runCycle();
      intervalId = setInterval(runCycle, 8200);
    }, 900);

    return () => {
      clearTimeout(startTimer);
      if (closeTimer) clearTimeout(closeTimer);
      if (intervalId) clearInterval(intervalId);
    };
  }, [ready]);

  const showFull = expanded && !compact;

  return (
    <motion.a
      layout="position"
      href="#top"
      className="logo"
      data-expanded={showFull ? "true" : "false"}
      aria-label="ahmdfavaz.online — Back to top"
    >
      <span className="logo-word">
        <span className="logo-init">a</span>
        <AnimatedRest
          letters={["h", "m", "e", "d"]}
          expanded={showFull}
          openDelay={0}
          closeDelay={0.12}
        />
      </span>
      <span className="logo-word">
        <span className="logo-init">f</span>
        <AnimatedRest
          letters={["a", "v", "a", "z"]}
          expanded={showFull}
          openDelay={0.12}
          closeDelay={0.06}
        />
      </span>
      <span className="logo-dot">.</span>
      <AnimatedRest
        letters={["o", "n", "l", "i", "n", "e"]}
        expanded={showFull}
        openDelay={0.24}
        closeDelay={0}
        className="logo-rest-inner logo-online"
      />
    </motion.a>
  );
}

const links = [
  { href: "#work", id: "work", label: "Work" },
  { href: "#about", id: "about", label: "About" },
  { href: "#experience", id: "experience", label: "Experience" },
  { href: "#contact", id: "contact", label: "Contact" },
];

export default function Nav({ ready }: { ready: boolean }) {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const [activeHref, setActiveHref] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  // the link for the section crossing this line is lit; sections without a link light nothing
  const update = (y: number) => {
    setScrolled(y > 90);
    const line = window.innerHeight * 0.45;
    const current = links.find((l) => {
      const r = document.getElementById(l.id)?.getBoundingClientRect();
      return r && r.top <= line && r.bottom > line;
    });
    setActiveHref(current?.href ?? null);
  };

  useMotionValueEvent(scrollY, "change", update);

  useEffect(() => update(window.scrollY), []);

  // while the mobile menu is open the page behind it stays put
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const desktop = window.matchMedia("(min-width: 961px)");
    document.body.style.overflowY = "hidden";
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", close);
    return () => {
      document.body.style.overflowY = "";
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", close);
    };
  }, [open]);

  const currentHighlight = hoveredHref ?? activeHref;

  return (
    <MotionConfig reducedMotion="never">
      <motion.header
        className="nav"
        data-scrolled={scrolled ? "true" : "false"}
        data-open={open ? "true" : "false"}
        initial={{ y: -90, opacity: 0 }}
        animate={ready ? { y: 0, opacity: 1 } : { y: -90, opacity: 0 }}
        transition={{ duration: 0.75, ease: nikeEase }}
      >
        <div className="wrap nav-wrap">
          <motion.div
            className="nav-shell"
            layout
            transition={{ layout: notchSpring }}
          >
            <BrandLogo ready={ready} compact={scrolled} />

            {scrolled && <span className="nav-sep" aria-hidden />}

            <nav
              className="nav-links"
              aria-label="Main"
              onMouseLeave={() => setHoveredHref(null)}
            >
              {links.map((l) => {
                const isActive = currentHighlight === l.href;
                return (
                  <a
                    key={l.href}
                    href={l.href}
                    className="nav-link"
                    data-active={isActive ? "true" : "false"}
                    onMouseEnter={() => setHoveredHref(l.href)}
                    onFocus={() => setHoveredHref(l.href)}
                    onBlur={() => setHoveredHref(null)}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-indicator"
                        className="nav-indicator"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        aria-hidden
                      />
                    )}
                    <span className="nav-link-text">{l.label}</span>
                  </a>
                );
              })}
            </nav>

            <motion.a
              layout="position"
              href={`mailto:${profile.email}`}
              className="nav-cta"
            >
              Let&apos;s talk
              <span className="nav-cta-arrow" aria-hidden>
                ↗
              </span>
            </motion.a>

            <motion.button
              layout="position"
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
            </motion.button>
          </motion.div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="mobile-menu"
            data-lenis-prevent
            initial={{ clipPath: "circle(0% at 92% 6%)" }}
            animate={{ clipPath: "circle(150% at 92% 6%)" }}
            exit={{ clipPath: "circle(0% at 92% 6%)" }}
            transition={{ duration: 0.7, ease: cinemaEase }}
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
            <div className="mobile-menu-foot">
              <a
                href={`mailto:${profile.email}`}
                className="btn mobile-menu-cta"
                onClick={() => setOpen(false)}
              >
                Let&apos;s talk <span className="arrow">↗</span>
              </a>
              <div className="mono" style={{ opacity: 0.6 }}>
                {profile.email}
                <br />
                Dubai, UAE
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
