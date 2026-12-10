"use client";

import { motion } from "framer-motion";
import { toolkit } from "@/data/content";
import { SectionHead } from "./Reveal";

export default function Toolkit() {
  return (
    <section className="section" id="toolkit">
      <div className="wrap">
        <SectionHead num="04" label="Toolkit" title={<>What I <em>work with</em>.</>} />
        <div className="toolkit">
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
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-5% 0px" }}
                  transition={{ duration: 0.6, delay: c * 0.08 + i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                >
                  {it}
                </motion.span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
