"use client";

import { motion } from "framer-motion";
import { now } from "@/data/content";
import { SectionHead } from "./Reveal";

export default function Now() {
  return (
    <section className="section now" id="now">
      <div className="wrap">
        <SectionHead num="05" label="Now" title={<>What I&apos;m <em>up to</em>.</>} />
        <div className="now-grid">
          {now.map((n, i) => (
            <motion.div
              className="now-card"
              key={n.label}
              initial={{ opacity: 0, y: 60, rotateX: -55, rotate: i % 2 ? 2 : -2 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0, rotate: 0 }}
              viewport={{ once: true, margin: "-10% 0px" }}
              transition={{ duration: 1.1, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformPerspective: 900, transformOrigin: "50% 100%" }}
            >
              <span className="mono" style={{ color: "var(--sun)" }}>
                {n.label}
              </span>
              <p>{n.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
