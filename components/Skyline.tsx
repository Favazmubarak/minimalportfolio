"use client";

import { motion, useScroll, useTransform } from "framer-motion";

// A hand-drawn style Dubai-inspired skyline: towers, a sail, a frame,
// a ring, a palm and the sun setting behind them as you scroll.
const paths = [
  "M0 400H900",
  "M40 400V282H90V400",
  "M52 300V390M64 300V390M76 300V390",
  "M100 400V232H140V400",
  "M170 400V200H250V400M185 400V215H235V400M170 215H250",
  "M292 400C302 300 330 222 360 172L362 400M362 172V148",
  "M302 360H362M312 322H362M324 284H362M338 244H362M350 208H362",
  "M440 400V300H450V230H460V160H468V92H474V22H476V92H482V160H490V230H500V300H510V400",
  "M542 400H640",
  "M660 400V212L705 186V400",
  "M672 230V390M684 224V390M696 218V390",
  "M720 400V252H756V400",
  "M772 400V216L786 196L800 216V400M808 400V232L822 212L836 232V400",
  "M866 400C864 370 868 346 872 326",
  "M872 326C860 318 848 320 840 328M872 326C884 316 896 318 904 326M872 326C866 312 858 306 850 304M872 326C878 311 888 305 898 304",
  "M0 414C150 406 300 422 450 412S750 404 900 416",
  "M560 90l7 6 7-6M590 70l5 4 5-4M612 104l6 5 6-5",
];

export default function Skyline({ ready }: { ready: boolean }) {
  const { scrollY } = useScroll();
  const sunY = useTransform(scrollY, [0, 700], [0, 140]);
  const cityY = useTransform(scrollY, [0, 700], [0, -40]);

  return (
    <motion.svg
      className="skyline"
      viewBox="0 0 900 430"
      fill="none"
      aria-hidden
      style={{ y: cityY }}
    >
      <defs>
        <clipPath id="above-ground">
          <rect x="0" y="0" width="900" height="400" />
        </clipPath>
      </defs>
      <g clipPath="url(#above-ground)">
        <motion.circle
          cx="610"
          cy="230"
          r="96"
          fill="var(--sun)"
          style={{ y: sunY }}
          initial={{ scale: 0, opacity: 0 }}
          animate={ready ? { scale: 1, opacity: 0.92 } : {}}
          transition={{ duration: 1.4, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
        />
      </g>
      <ellipse cx="590" cy="342" rx="48" ry="56" fill="var(--paper)" />
      {paths.map((d, i) => (
        <motion.path
          key={i}
          d={d}
          stroke="currentColor"
          strokeWidth={i === 0 ? 1.6 : 1.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill={i === 1 || i === 3 || i === 9 || i === 11 ? "var(--paper)" : "none"}
          initial={{ pathLength: 0 }}
          animate={ready ? { pathLength: 1 } : {}}
          transition={{ duration: 1.6, delay: 0.3 + i * 0.06, ease: [0.65, 0, 0.35, 1] }}
        />
      ))}
      <motion.ellipse
        cx="590"
        cy="342"
        rx="48"
        ry="56"
        stroke="currentColor"
        strokeWidth="1.4"
        initial={{ pathLength: 0 }}
        animate={ready ? { pathLength: 1 } : {}}
        transition={{ duration: 1.6, delay: 0.9 }}
      />
      <motion.ellipse
        cx="598"
        cy="346"
        rx="24"
        ry="32"
        stroke="currentColor"
        strokeWidth="1.4"
        initial={{ pathLength: 0 }}
        animate={ready ? { pathLength: 1 } : {}}
        transition={{ duration: 1.4, delay: 1.1 }}
      />
    </motion.svg>
  );
}
