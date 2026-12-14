"use client";

import { motion, useMotionTemplate, useScroll, useTransform } from "framer-motion";
import { profile } from "@/data/content";
import { MaskLines } from "./Reveal";
import Skyline from "./Skyline";

const ease = [0.22, 1, 0.36, 1] as const;

function Circled({ children, ready }: { children: React.ReactNode; ready: boolean }) {
  return (
    <span className="circled">
      <em>{children}</em>
      <svg viewBox="0 0 220 110" preserveAspectRatio="none" aria-hidden>
        <motion.path
          d="M18 62C14 30 70 10 122 12C178 14 214 36 206 64C198 94 140 104 92 100C48 96 10 82 16 56C20 40 44 26 70 20"
          stroke="var(--ink)"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: 0 }}
          animate={ready ? { pathLength: 1 } : {}}
          transition={{ duration: 1.1, delay: 1.1, ease: [0.65, 0, 0.35, 1] }}
        />
      </svg>
    </span>
  );
}

export default function Hero({ ready }: { ready: boolean }) {
  const { scrollY } = useScroll();
  const titleY = useTransform(scrollY, [0, 600], [0, 70]);
  // Leaving the hero: the headline recedes, softens and fades.
  const titleScale = useTransform(scrollY, [0, 650], [1, 0.9]);
  const titleFade = useTransform(scrollY, [120, 650], [1, 0.15]);
  const blurPx = useTransform(scrollY, [120, 650], [0, 5]);
  const titleBlur = useMotionTemplate`blur(${blurPx}px)`;

  return (
    <section className="hero" id="top">
      <div className="wrap" style={{ position: "relative", zIndex: 2 }}>
        <motion.div
          className="hero-main"
          style={{ y: titleY, scale: titleScale, opacity: titleFade, filter: titleBlur, transformOrigin: "0% 100%" }}
        >
          <motion.div
            className="hero-hello"
            initial={{ opacity: 0, y: 12 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.25, ease }}
          >
            <span className="arabic" lang="ar">
              أهلاً
            </span>
            — I&apos;m Favaz, a full stack developer in Dubai.
          </motion.div>

          <h1 className="sr-only">Ahammed Favaz K M — I build software people use every day.</h1>
          <MaskLines
            className="hero-title"
            animateOnMount={ready}
            delay={0.3}
            stagger={0.11}
            lines={[
              "I build software",
              <>
                people <Circled ready={ready}>use</Circled>
              </>,
              "every day.",
            ]}
          />
        </motion.div>

        <div className="hero-bottom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.9, delay: 0.9, ease }}
          >
            <p className="hero-intro">
              Real-time web apps, clean APIs and <strong>AI-assisted</strong> products, built with
              Next.js, Node.js and TypeScript. <strong>2+ years</strong> shipping to production,
              apps used by <strong>250+ people daily</strong>.
            </p>
            <div className="hero-actions">
              <a href="#work" className="btn btn-dark">
                See my work <span className="arrow">↗</span>
              </a>
              <a href={profile.cv} className="btn btn-line" download>
                Download CV <span className="arrow">↓</span>
              </a>
            </div>
            <div className="hero-available">
              <span className="dot" /> {profile.available}
            </div>
          </motion.div>
        </div>
      </div>

      <Skyline ready={ready} />
    </section>
  );
}
