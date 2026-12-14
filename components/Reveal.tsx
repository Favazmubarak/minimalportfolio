"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";

const ease = [0.22, 1, 0.36, 1] as const;

/** Fades and lifts its children into view once. */
export function FadeUp({
  children,
  delay = 0,
  className,
  y = 28,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  y?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 0.9, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

/** Splits text into masked lines that slide up one after another. */
export function MaskLines({
  lines,
  delay = 0,
  stagger = 0.09,
  as: Tag = "span",
  className,
  animateOnMount = false,
}: {
  lines: React.ReactNode[];
  delay?: number;
  stagger?: number;
  as?: "span" | "h1" | "h2" | "h3" | "p";
  className?: string;
  animateOnMount?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-8% 0px" });
  const show = animateOnMount || inView;
  const Comp = motion[Tag] as typeof motion.span;
  return (
    <Comp ref={ref as React.Ref<HTMLSpanElement>} className={className}>
      {lines.map((line, i) => (
        <span className="line-mask" key={i}>
          <motion.span
            initial={{ y: "110%", rotate: 4 }}
            animate={show ? { y: "0%", rotate: 0 } : { y: "110%", rotate: 4 }}
            transition={{ duration: 1.05, delay: delay + i * stagger, ease }}
            style={{ transformOrigin: "0% 100%" }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Comp>
  );
}

/** Section label like "(01) About" with a line that draws in. */
export function SectionHead({
  num,
  label,
  title,
}: {
  num: string;
  label: string;
  title: React.ReactNode;
}) {
  return (
    <div className="section-head">
      <FadeUp className="section-label mono" y={12}>
        <i>({num})</i> {label}
      </FadeUp>
      <MaskLines as="h2" className="section-title" lines={[title]} />
    </div>
  );
}
