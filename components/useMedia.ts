"use client";

import { useEffect, useState } from "react";

/** Subscribes to a CSS media query. Returns `fallback` during SSR and the first render. */
export function useMedia(query: string, fallback = false) {
  const [matches, setMatches] = useState(fallback);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);
  return matches;
}

/** True when the big scroll-driven set pieces should run: wide screen and motion allowed. */
export function useCinematic() {
  const wide = useMedia("(min-width: 961px)", true);
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  return wide && !reduced;
}
