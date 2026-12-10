"use client";

import { motion } from "framer-motion";
import type { Project } from "@/data/content";

// Hand-made mini UI illustrations for each project.
// Each one hints at what the product does, with a few small live animations.

const paper = "#f8f4ec";
const ink = "#1a1815";
const font = { fontFamily: "var(--sans)" };
const mono = { fontFamily: "var(--mono)" };

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <g>
      <rect x="20" y="34" width="480" height="332" rx="18" fill={paper} stroke={ink} strokeWidth="1.5" />
      <path d="M20 66H500" stroke={ink} strokeWidth="1.2" opacity="0.5" />
      <circle cx="42" cy="50" r="4.5" fill={ink} opacity="0.25" />
      <circle cx="58" cy="50" r="4.5" fill={ink} opacity="0.25" />
      <circle cx="74" cy="50" r="4.5" fill={ink} opacity="0.25" />
      {children}
    </g>
  );
}

function Pulse({ cx, cy, color }: { cx: number; cy: number; color: string }) {
  return (
    <g>
      <motion.circle
        cx={cx}
        cy={cy}
        r="4"
        fill={color}
        animate={{ r: [4, 11], opacity: [0.5, 0] }}
        transition={{ duration: 1.6, repeat: Infinity }}
      />
      <circle cx={cx} cy={cy} r="4" fill={color} />
    </g>
  );
}

function Queue({ accent }: { accent: string }) {
  const rows = [
    { id: "A21", label: "Ready", w: 1, c: "#2f8f5b" },
    { id: "A22", label: "Preparing", w: 0.6, c: accent },
    { id: "A23", label: "Preparing", w: 0.3, c: accent },
    { id: "A24", label: "In queue", w: 0, c: "#8a8172" },
  ];
  return (
    <g>
      <rect x="180" y="16" width="170" height="368" rx="28" fill={paper} stroke={ink} strokeWidth="1.5" />
      <rect x="236" y="28" width="58" height="8" rx="4" fill={ink} opacity="0.85" />
      <text x="198" y="70" fontSize="11" opacity="0.6" {...mono}>
        ORDER STATUS
      </text>
      <text x="198" y="96" fontSize="20" fontWeight="600" {...font}>
        Your order
      </text>
      {rows.map((r, i) => (
        <g key={r.id} transform={`translate(198 ${118 + i * 60})`}>
          <rect width="134" height="48" rx="12" fill={i === 0 ? "#e3efe6" : "#fff"} stroke={ink} strokeOpacity="0.15" />
          <text x="12" y="20" fontSize="13" fontWeight="600" {...font}>
            #{r.id}
          </text>
          <text x="12" y="37" fontSize="10.5" fill={r.c} {...font}>
            {r.label}
          </text>
          <rect x="70" y="30" width="52" height="4" rx="2" fill={ink} opacity="0.1" />
          <motion.rect
            x="70"
            y="30"
            height="4"
            rx="2"
            fill={r.c}
            initial={{ width: 0 }}
            whileInView={{ width: 52 * r.w }}
            viewport={{ once: false }}
            transition={{ duration: 1.4, delay: 0.3 + i * 0.15 }}
          />
          {i === 0 && <Pulse cx={118} cy={17} color="#2f8f5b" />}
        </g>
      ))}
      <motion.g animate={{ y: [0, -8, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}>
        <rect x="24" y="120" width="140" height="92" rx="16" fill={ink} />
        <text x="40" y="146" fontSize="10" fill={paper} opacity="0.6" {...mono}>
          NOW SERVING
        </text>
        <text x="40" y="190" fontSize="38" fill={paper} fontWeight="600" {...font}>
          A21
        </text>
      </motion.g>
      <motion.g animate={{ y: [0, 8, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}>
        <rect x="370" y="250" width="130" height="64" rx="16" fill={accent} />
        <text x="386" y="280" fontSize="22" fill={paper} fontWeight="600" {...font}>
          250+
        </text>
        <text x="386" y="298" fontSize="10.5" fill={paper} {...font}>
          people every day
        </text>
      </motion.g>
    </g>
  );
}

function Cms({ accent }: { accent: string }) {
  return (
    <Frame>
      <rect x="20" y="66" width="100" height="300" fill={ink} opacity="0.05" />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x="36" y={88 + i * 26} width={i === 1 ? 64 : 52} height="9" rx="4.5" fill={i === 1 ? accent : ink} opacity={i === 1 ? 0.9 : 0.25} />
      ))}
      <rect x="140" y="84" width="340" height="96" rx="12" fill={accent} opacity="0.85" />
      <text x="160" y="124" fontSize="20" fill={paper} fontWeight="600" {...font}>
        Hero section
      </text>
      <motion.rect
        x="160"
        y="140"
        height="8"
        rx="4"
        fill={paper}
        opacity="0.7"
        animate={{ width: [60, 180, 120, 60] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <motion.rect
          key={i}
          x={140 + (i % 3) * 116}
          y={196 + Math.floor(i / 3) * 80}
          width="104"
          height="68"
          rx="10"
          fill={ink}
          initial={{ opacity: 0.08 }}
          animate={{ opacity: [0.08, 0.2, 0.08] }}
          transition={{ duration: 3, repeat: Infinity, delay: i * 0.35 }}
        />
      ))}
      <motion.g animate={{ y: [0, -6, 0] }} transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}>
        <rect x="318" y="10" width="170" height="36" rx="18" fill={ink} />
        <Pulse cx={338} cy={28} color="#5fd08f" />
        <text x="352" y="32" fontSize="12" fill={paper} {...font}>
          Live sync · 12s ago
        </text>
      </motion.g>
      <motion.path
        d="M0 0L0 18L5 13L9 21L12 20L8 12L15 12Z"
        fill={ink}
        animate={{ x: [300, 380, 220, 300], y: [150, 230, 250, 150] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      />
    </Frame>
  );
}

function Shop({ accent }: { accent: string }) {
  return (
    <Frame>
      <text x="44" y="98" fontSize="16" fontWeight="600" {...font}>
        Watch Wave
      </text>
      <g transform="translate(446 82)">
        <path d="M0 4H4L8 20H22L25 8H6" stroke={ink} strokeWidth="1.6" fill="none" strokeLinejoin="round" />
        <motion.circle cx="24" cy="2" r="8" fill={accent} animate={{ scale: [1, 1.25, 1] }} transition={{ duration: 1.8, repeat: Infinity }} />
        <text x="21" y="6" fontSize="10" fill={paper} fontWeight="700" {...font}>
          2
        </text>
      </g>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${44 + i * 148} 118)`}>
          <rect width="132" height="200" rx="14" fill="#fff" stroke={ink} strokeOpacity="0.12" />
          <circle cx="66" cy="76" r="40" fill={i === 1 ? accent : ink} opacity={i === 1 ? 0.9 : 0.08} />
          <circle cx="66" cy="76" r="28" fill={paper} stroke={ink} strokeWidth="1.4" />
          <motion.line
            x1="66"
            y1="76"
            x2="66"
            y2="56"
            stroke={ink}
            strokeWidth="1.8"
            strokeLinecap="round"
            style={{ originX: "66px", originY: "76px" }}
            animate={{ rotate: 360 }}
            transition={{ duration: 6 + i * 2, repeat: Infinity, ease: "linear" }}
          />
          <line x1="66" y1="76" x2="80" y2="76" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
          <rect x="16" y="138" width="80" height="9" rx="4.5" fill={ink} opacity="0.75" />
          <rect x="16" y="156" width="52" height="8" rx="4" fill={ink} opacity="0.25" />
          <rect x="16" y="174" width="100" height="16" rx="8" fill={i === 1 ? ink : "none"} stroke={ink} strokeOpacity="0.3" />
        </g>
      ))}
      <motion.g animate={{ y: [0, -7, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}>
        <rect x="300" y="330" width="196" height="44" rx="14" fill={ink} />
        <text x="318" y="357" fontSize="12.5" fill={paper} {...font}>
          Order #1042 · Shipped ✓
        </text>
      </motion.g>
    </Frame>
  );
}

function Chat({ accent }: { accent: string }) {
  return (
    <Frame>
      <rect x="40" y="86" width="250" height="260" rx="16" fill={ink} />
      <circle cx="165" cy="190" r="44" fill={accent} opacity="0.9" />
      <circle cx="165" cy="176" r="16" fill={paper} opacity="0.9" />
      <path d="M137 220C141 204 189 204 193 220" fill={paper} opacity="0.9" />
      <rect x="196" y="270" width="78" height="60" rx="10" fill={paper} opacity="0.95" />
      <circle cx="235" cy="292" r="9" fill={accent} />
      <path d="M220 318C223 308 247 308 250 318" fill={accent} />
      <g transform="translate(56 104)">
        <rect width="54" height="22" rx="11" fill="#d4562b" />
        <Pulse cx={12} cy={11} color={paper} />
        <text x="22" y="15" fontSize="10" fill={paper} fontWeight="600" {...font}>
          LIVE
        </text>
      </g>
      {[
        { x: 306, y: 96, w: 150, me: false },
        { x: 336, y: 146, w: 140, me: true },
        { x: 306, y: 196, w: 120, me: false },
      ].map((b, i) => (
        <motion.g
          key={i}
          initial={{ opacity: 0, x: b.me ? 20 : -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: false }}
          transition={{ duration: 0.6, delay: 0.3 + i * 0.4 }}
        >
          <rect x={b.x} y={b.y} width={b.w} height="38" rx="14" fill={b.me ? accent : "#fff"} stroke={ink} strokeOpacity={b.me ? 0 : 0.15} />
          <rect x={b.x + 14} y={b.y + 15} width={b.w - 50} height="8" rx="4" fill={b.me ? paper : ink} opacity={b.me ? 0.85 : 0.3} />
        </motion.g>
      ))}
      <g transform="translate(306 250)">
        <rect width="70" height="34" rx="14" fill="#fff" stroke={ink} strokeOpacity="0.15" />
        {[0, 1, 2].map((i) => (
          <motion.circle
            key={i}
            cx={20 + i * 15}
            cy="17"
            r="4"
            fill={ink}
            animate={{ y: [0, -5, 0], opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
          />
        ))}
      </g>
      <text x="306" y="334" fontSize="10.5" opacity="0.55" {...mono}>
        WEBRTC · REDIS PUB/SUB
      </text>
    </Frame>
  );
}

export default function ProjectArt({ project }: { project: Project }) {
  const Art = { queue: Queue, cms: Cms, shop: Shop, chat: Chat }[project.art];
  return (
    <svg viewBox="0 0 520 400" fill="none" role="img" aria-label={`Illustration of ${project.title}`}>
      <Art accent={project.ink} />
    </svg>
  );
}
