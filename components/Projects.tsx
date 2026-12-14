"use client";

import { motion, useScroll, useTransform, MotionValue } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { projects, type Project } from "@/data/content";
import ExpandStage from "./ExpandStage";
import ProjectArt from "./ProjectArt";

function Card({
  p,
  i,
  total,
  progress,
  isDesktop,
}: {
  p: Project;
  i: number;
  total: number;
  progress: MotionValue<number>;
  isDesktop: boolean;
}) {
  const target = 1 - (total - 1 - i) * 0.045;
  const deckScale = useTransform(progress, [i / total, 1], [1, target]);
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress: local } = useScroll({
    target: ref,
    offset: ["start end", "start 35%"],
  });
  const artScale = useTransform(local, [0, 1], [1.18, 1]);
  const artRotate = useTransform(local, [0, 1], [-3, 0]);
  const mobileScale = useTransform(local, [0, 0.85], [0.93, 1]);
  const mobileY = useTransform(local, [0, 0.85], [28, 0]);

  return (
    <div className="card-holder" ref={ref}>
      <motion.article
        className="card"
        style={{
          scale: isDesktop ? deckScale : mobileScale,
          y: isDesktop ? 0 : mobileY,
          background: p.tone,
          marginTop: isDesktop ? `${i * 22}px` : 0,
        }}
      >
        <div className="card-text">
          <div className="card-top mono">
            <span>{p.kind}</span>
            <span>{p.year}</span>
          </div>
          <div>
            <div className="card-index" style={{ color: p.ink }}>
              {p.index}
            </div>
          </div>
          <div>
            <h3 className="card-title">{p.title}</h3>
            <p className="card-summary">{p.summary}</p>
          </div>
          <div style={{ display: "grid", gap: "0.8rem" }}>
            <div className="chips">
              {p.highlights.map((h) => (
                <span className="chip hl" key={h}>
                  {h}
                </span>
              ))}
            </div>
            <div className="chips">
              {p.stack.map((s) => (
                <span className="chip" key={s}>
                  {s}
                </span>
              ))}
            </div>
            {(p.live || p.source) && (
              <div className="card-links">
                {p.live && (
                  <a className="btn btn-dark" href={p.live} target="_blank" rel="noopener noreferrer">
                    Visit live site <span className="arrow">↗</span>
                  </a>
                )}
                {p.source && (
                  <a className="btn btn-line" href={p.source} target="_blank" rel="noopener noreferrer">
                    Source code <span className="arrow">↗</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
        <motion.div className="card-art" style={{ scale: artScale, rotate: artRotate }}>
          {p.live || p.source ? (
            // Mouse shortcut to the same link as the button; hidden from keyboard and screen readers.
            <a
              href={p.live ?? p.source}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={-1}
              aria-hidden
              className="card-art-link"
              data-cursor={p.live ? "Visit ↗" : "Code ↗"}
            >
              <ProjectArt project={p} />
            </a>
          ) : (
            <ProjectArt project={p} />
          )}
        </motion.div>
      </motion.article>
    </div>
  );
}

export default function Projects() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [isDesktop, setIsDesktop] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 961px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // The dark section rises and settles as it enters, like a sheet sliding over the page.
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress: enter } = useScroll({ target: sectionRef, offset: ["start end", "start start"] });
  const lift = useTransform(enter, [0, 1], [0.94, 1]);

  return (
    <motion.section className="projects" id="work" ref={sectionRef} style={{ scale: lift }}>
      <ExpandStage />
      <div className="wrap projects-deck">
        <div className="stack-cards" ref={ref}>
          {projects.map((p, i) => (
            <Card
              key={p.id}
              p={p}
              i={i}
              total={projects.length}
              progress={scrollYProgress}
              isDesktop={isDesktop}
            />
          ))}
        </div>
      </div>
    </motion.section>
  );
}
