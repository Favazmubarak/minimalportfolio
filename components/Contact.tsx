"use client";

import {
  MotionConfig,
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useRef, useState } from "react";
import { profile } from "@/data/content";
import DubaiClock from "./DubaiClock";
import { FadeUp, MaskLines } from "./Reveal";

const ease = [0.22, 1, 0.36, 1] as const;

/** Tactile magnetic button that subtly pulls toward the pointer and springs back. */
function MagneticButton({
  children,
  className,
  href,
  onClick,
  target,
  rel,
  download,
}: {
  children: React.ReactNode;
  className?: string;
  href?: string;
  onClick?: () => void;
  target?: string;
  rel?: string;
  download?: boolean;
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 240, damping: 18, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 240, damping: 18, mass: 0.6 });

  const handleMove = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * 0.22);
    y.set((e.clientY - r.top - r.height / 2) * 0.22);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  if (href) {
    return (
      <motion.a
        href={href}
        target={target}
        rel={rel}
        download={download}
        className={className}
        style={{ x: sx, y: sy }}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        whileTap={{ scale: 0.96 }}
      >
        {children}
      </motion.a>
    );
  }

  return (
    <motion.button
      type="button"
      onClick={onClick}
      className={className}
      style={{ x: sx, y: sy }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      whileTap={{ scale: 0.96 }}
    >
      {children}
    </motion.button>
  );
}

/** Realistic 3D-tilting tactile paper card with cursor-following light sheen. */
function StudioCard({
  waNumber,
  copied,
  onCopy,
}: {
  waNumber: string;
  copied: boolean;
  onCopy: () => void;
}) {
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const gx = useMotionValue(50);
  const gy = useMotionValue(30);

  const rotateX = useSpring(rx, { stiffness: 180, damping: 20 });
  const rotateY = useSpring(ry, { stiffness: 180, damping: 20 });
  const sheenX = useSpring(gx, { stiffness: 150, damping: 22 });
  const sheenY = useSpring(gy, { stiffness: 150, damping: 22 });

  const sheen = useMotionTemplate`radial-gradient(420px circle at ${sheenX}% ${sheenY}%, rgba(255, 255, 255, 0.55), rgba(212, 86, 43, 0.06) 45%, transparent 72%)`;

  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * 11);
    rx.set((0.5 - py) * 9);
    gx.set(px * 100);
    gy.set(py * 100);
  };

  const onLeave = () => {
    rx.set(0);
    ry.set(0);
    gx.set(50);
    gy.set(30);
  };

  return (
    <div className="studio-stage">
      <motion.aside
        className="studio-card"
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        initial={{ opacity: 0, y: 28, rotateZ: 1.2 }}
        whileInView={{ opacity: 1, y: 0, rotateZ: 0 }}
        viewport={{ once: true, margin: "-10% 0px" }}
        transition={{ duration: 0.9, ease }}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
      >
        <motion.div className="studio-sheen" style={{ background: sheen }} aria-hidden />

        <div className="studio-top">
          <div className="studio-seal">
            <span className="dot" />
            <span>Available immediately</span>
          </div>
          <span className="studio-time mono">
            DXB Â· <DubaiClock seconds={false} />
          </span>
        </div>

        <div className="studio-identity">
          <h3 className="studio-name">{profile.name}</h3>
          <p className="studio-role">
            {profile.role} Â· {profile.location}
          </p>
        </div>

        <div className="studio-mail">
          <span className="studio-label">Write directly</span>
          <div className="studio-mail-row">
            <a href={`mailto:${profile.email}`} className="email-big">
              {profile.email}
            </a>
            <button type="button" className="copy-btn" onClick={onCopy}>
              {copied ? "Copied âœ“" : "Copy"}
            </button>
          </div>
        </div>

        <div className="studio-details">
          <div>
            <span className="studio-label">Phone / WhatsApp</span>
            <a href={`tel:${waNumber}`} className="studio-val">
              {profile.phone}
            </a>
          </div>
          <div>
            <span className="studio-label">UAE Visa</span>
            <span className="studio-val">Visit Visa Â· Valid Feb 2027</span>
          </div>
        </div>

        <div className="studio-links">
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn â†—
          </a>
          <a href={profile.github} target="_blank" rel="noopener noreferrer">
            GitHub â†—
          </a>
          <a href={profile.cv} download>
            Resume (PDF) â†“
          </a>
        </div>
      </motion.aside>
    </div>
  );
}

export default function Contact() {
  const ref = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const glowY = useTransform(scrollYProgress, [0, 1], [60, -20]);
  const horizonY = useTransform(scrollYProgress, [0, 1], [50, 0]);

  const waNumber = profile.phone.replace(/[^\d]/g, "");
  const whatsappHref = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    "Hi Favaz, I came across your portfolio and would love to connect."
  )}`;

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  return (
    <MotionConfig reducedMotion="user">
      <section className="section contact" id="contact" ref={ref}>
        {/* Soft warm dusk glow & living horizon */}
        <motion.div className="contact-glow" style={{ y: glowY }} aria-hidden />
        <motion.svg
          className="contact-horizon"
          viewBox="0 0 1440 220"
          preserveAspectRatio="none"
          style={{ y: horizonY }}
          aria-hidden
        >
          <motion.path
            d="M0 140C260 72 520 82 780 128S1220 176 1440 112V220H0Z"
            fill="rgba(201, 164, 106, 0.06)"
            animate={{
              d: [
                "M0 140C260 72 520 82 780 128S1220 176 1440 112V220H0Z",
                "M0 126C280 96 540 62 800 116S1200 162 1440 128V220H0Z",
                "M0 140C260 72 520 82 780 128S1220 176 1440 112V220H0Z",
              ],
            }}
            transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.path
            d="M0 176C220 138 480 128 740 164S1180 198 1440 156V220H0Z"
            fill="rgba(212, 86, 43, 0.09)"
            animate={{
              d: [
                "M0 176C220 138 480 128 740 164S1180 198 1440 156V220H0Z",
                "M0 164C240 154 500 118 760 152S1160 206 1440 168V220H0Z",
                "M0 176C220 138 480 128 740 164S1180 198 1440 156V220H0Z",
              ],
            }}
            transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
          />
        </motion.svg>

        <div className="wrap contact-wrap">
          <div className="contact-grid">
            <div className="contact-left">
              <FadeUp className="mono contact-eyebrow" y={10}>
                <span style={{ color: "var(--sun)" }}>06</span>
                <span>Contact</span>
              </FadeUp>

              <MaskLines
                as="h2"
                className="contact-title"
                lines={[
                  "Have a role or idea?",
                  <>
                    Let&apos;s{" "}
                    <span className="underlined">
                      <em>talk</em>
                      <svg viewBox="0 0 180 22" preserveAspectRatio="none" aria-hidden>
                        <motion.path
                          d="M4 15C48 5 128 3 176 13"
                          stroke="var(--sun)"
                          strokeWidth="3.2"
                          strokeLinecap="round"
                          fill="none"
                          initial={{ pathLength: 0 }}
                          whileInView={{ pathLength: 1 }}
                          viewport={{ once: true, margin: "-10% 0px" }}
                          transition={{ duration: 1.0, delay: 0.45, ease: [0.65, 0, 0.35, 1] }}
                        />
                      </svg>
                    </span>{" "}
                    today.
                  </>,
                ]}
                stagger={0.1}
              />

              <FadeUp delay={0.15}>
                <p className="contact-lead">
                  I&apos;m based in Dubai and ready to join a team or help ship your next product
                  end to end. Reach out the way that suits you best.
                </p>
              </FadeUp>

              <FadeUp delay={0.25} className="contact-actions">
                <MagneticButton href={`mailto:${profile.email}`} className="btn contact-send">
                  Send an email <span className="arrow">â†—</span>
                </MagneticButton>
                <MagneticButton
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn contact-wa"
                >
                  Message on WhatsApp <span className="arrow">â†—</span>
                </MagneticButton>
                <MagneticButton onClick={copyEmail} className="btn contact-copy-btn">
                  {copied ? "Email copied âœ“" : "Copy email"}
                </MagneticButton>
              </FadeUp>
            </div>

            <StudioCard waNumber={waNumber} copied={copied} onCopy={copyEmail} />
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
