"use client";

import { motion, useScroll, useSpring, useTransform, useVelocity } from "framer-motion";
import { toolkit } from "@/data/content";
import { SectionHead } from "./Reveal";

export default function Toolkit() {
  // Words lean into fast scrolling and settle when you stop.
  const { scrollY } = useScroll();
  const v = useSpring(useVelocity(scrollY), { stiffness: 220, damping: 40 });
  const skew = useTransform(v, [-2500, 0, 2500], [6, 0, -6]);

  return (
    <section className="section" id="toolkit">
      <div className="wrap">
        <SectionHead num="04" label="Toolkit" title={<>What I <em>work with</em>.</>} />
        <motion.div className="toolkit" style={{ skewY: skew }}>
          {toolkit.map((col, c) => (
            <div className="tool-col" key={col.group}>
              <motion.div
                className="tool-group mono"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: c * 0.08 }}
              >
                {col.group}
              </motion.div>
              {col.items.map((it, i) => (
                <motion.span
                  className="tool-item"
                  key={it}
                  initial={{ opacity: 0, x: c % 2 ? 28 : -28, filter: "blur(8px)" }}
                  whileInView={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                  viewport={{ once: true, margin: "-5% 0px" }}
                  transition={{ duration: 0.6, delay: c * 0.08 + i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                >
                  {it}
                </motion.span>
              ))}
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
