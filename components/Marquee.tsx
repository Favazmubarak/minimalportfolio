"use client";

import { motion, useScroll, useTransform, useVelocity, useSpring, useAnimationFrame, useMotionValue } from "framer-motion";
import { useRef } from "react";
import Star from "./Star";

/** Infinite marquee that speeds up and reverses with scroll velocity. */
export default function Marquee({ items, baseSpeed = 3 }: { items: string[]; baseSpeed?: number }) {
  const x = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 300 });
  const factor = useTransform(velocity, [-1500, 0, 1500], [-4, 0, 4], { clamp: false });
  const dir = useRef(1);
  const trackRef = useRef<HTMLDivElement>(null);

  useAnimationFrame((_, delta) => {
    const f = factor.get();
    if (f < 0) dir.current = -1;
    else if (f > 0) dir.current = 1;
    const move = dir.current * baseSpeed * (delta / 1000) * (1 + Math.abs(f));
    const half = (trackRef.current?.scrollWidth ?? 2) / 2;
    let next = x.get() - move * 20;
    if (next <= -half) next += half;
    if (next > 0) next -= half;
    x.set(next);
  });

  const row = [...items, ...items];
  return (
    <div className="marquee" aria-label={items.join(", ")}>
      <motion.div className="marquee-track" ref={trackRef} style={{ x }} aria-hidden>
        {row.map((t, i) => (
          <span className="marquee-item" key={i}>
            {t}
            <Star />
          </span>
        ))}
      </motion.div>
    </div>
  );
}
