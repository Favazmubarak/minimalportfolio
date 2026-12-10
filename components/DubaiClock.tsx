"use client";

import { useEffect, useState } from "react";

const fmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Dubai",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

/** Live local time in Dubai (GST, UTC+4). */
export default function DubaiClock({ seconds = true }: { seconds?: boolean }) {
  const [now, setNow] = useState<string>("");
  useEffect(() => {
    const tick = () => {
      const t = fmt.format(new Date());
      setNow(seconds ? t : t.slice(0, 5));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [seconds]);
  return (
    <time suppressHydrationWarning aria-label="Current time in Dubai">
      {now || "--:--"} GST
    </time>
  );
}
