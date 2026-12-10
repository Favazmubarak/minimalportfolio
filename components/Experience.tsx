"use client";

import { motion, useScroll } from "framer-motion";
import { useRef } from "react";
import { experience } from "@/data/content";
import { FadeUp, SectionHead } from "./Reveal";

export default function Experience() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] });

  return (
    <section className="section" id="experience">
      <div className="wrap">
        <SectionHead num="02" label="Experience" title={<>Where I&apos;ve <em>worked</em>.</>} />
        <div className="exp" ref={ref}>
          <div className="exp-line" aria-hidden>
            <motion.div style={{ scaleY: scrollYProgress }} />
          </div>
          {experience.map((e, i) => (
            <FadeUp key={e.company} delay={i * 0.05}>
              <article className="exp-item">
                <div className="exp-period mono">{e.period}</div>
                <div className="exp-body">
                  <h3 className="exp-role">{e.role}</h3>
                  <p className="exp-company">
                    <b>{e.company}</b> · {e.place}
                  </p>
                  <ul className="exp-points">
                    {e.points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>
              </article>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
}
