"use client";

import { motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { useRef, useState } from "react";
import { profile } from "@/data/content";
import { FadeUp, MaskLines } from "./Reveal";

function Magnet({ children, href }: { children: React.ReactNode; href: string }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 200, damping: 15 });
  const sy = useSpring(y, { stiffness: 200, damping: 15 });
  return (
    <motion.a
      href={href}
      className="magnet"
      style={{ x: sx, y: sy }}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * 0.35);
        y.set((e.clientY - r.top - r.height / 2) * 0.35);
      }}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
      whileTap={{ scale: 0.94 }}
    >
      {children}
    </motion.a>
  );
}

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const back = useTransform(scrollYProgress, [0, 1], [60, 0]);
  const front = useTransform(scrollYProgress, [0, 1], [120, 0]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  return (
    <section className="section contact" id="contact">
      <div className="wrap">
        <FadeUp className="mono" y={10}>
          <span style={{ color: "var(--sun)" }}>(06)</span>{" "}
          <span style={{ opacity: 0.6 }}>Contact · {profile.phone}</span>
        </FadeUp>
        <MaskLines
          as="h2"
          className="contact-title"
          lines={["Let's build", <>something <em>great</em></>, "in Dubai."]}
          stagger={0.1}
        />
        <div className="contact-row">
          <FadeUp>
            <a className="email-big" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
            <div>
              <button className="copy-btn mono" onClick={copy}>
                {copied ? "Copied ✓" : "Copy email"}
              </button>
            </div>
            <div className="contact-links">
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn ↗
              </a>
              <a href={profile.github} target="_blank" rel="noopener noreferrer">
                GitHub ↗
              </a>
              <a href={profile.cv} download>
                Download CV ↓
              </a>
            </div>
          </FadeUp>
          <FadeUp delay={0.2}>
            <Magnet href={`mailto:${profile.email}`}>
              Say
              <br />
              hello ↗
            </Magnet>
          </FadeUp>
        </div>
      </div>
      <div ref={ref}>
        <svg className="dunes" viewBox="0 0 1440 260" preserveAspectRatio="none" aria-hidden>
          <motion.path
            style={{ y: back }}
            d="M0 150C180 90 360 80 560 130S900 210 1100 150 1360 80 1440 100V260H0Z"
            fill="#3a2f24"
          />
          <motion.path
            style={{ y: front }}
            d="M0 200C220 150 420 140 640 180S1000 240 1220 190 1400 160 1440 170V260H0Z"
            fill="#c9a46a"
            opacity="0.9"
          />
        </svg>
      </div>
    </section>
  );
}
