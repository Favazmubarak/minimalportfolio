import { ImageResponse } from "next/og";
import { glyphs } from "./_brand/glyphs";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Full-bleed tile: iOS applies its own rounded mask.
export default function AppleIcon() {
  const af = glyphs.af;
  const s = 1.18;
  const r = 15;
  const w = (af.x2 - af.x1) * s + 14 + r * 2;
  const tx = (180 - w) / 2 - af.x1 * s;
  const ty = 128;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#1a1815" }}>
        <svg width="180" height="180" viewBox="0 0 180 180">
          <path transform={`translate(${tx} ${ty}) scale(${s})`} fill="#f3ede3" d={af.d} />
          <circle cx={tx + af.x2 * s + 14 + r} cy={ty - r} r={r} fill="#d4562b" />
        </svg>
      </div>
    ),
    size
  );
}
