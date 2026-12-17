"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { MotionConfig } from "framer-motion";

/*
 * Smooth scrolling and scroll-driven motion run for everyone. Windows reports
 * "reduce motion" whenever its animation effects are switched off, which would
 * otherwise leave most visitors on Windows with a static page. Sections that
 * should still honour the setting (Contact) wrap themselves in their own
 * <MotionConfig reducedMotion="user">.
 */
export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const lenis = new Lenis({ autoRaf: true, anchors: { offset: -20 }, lerp: 0.1 });
    return () => lenis.destroy();
  }, []);

  return <MotionConfig reducedMotion="never">{children}</MotionConfig>;
}
