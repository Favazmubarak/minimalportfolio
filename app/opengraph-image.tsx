import { ImageResponse } from "next/og";
import { glyphs, iconLayout } from "./_brand/glyphs";

export const alt = "Ahammed Favaz K M — Full Stack Developer in Dubai. I build software people use every day.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const paper = "#f3ede3";
const ink = "#1a1815";
const sun = "#d4562b";
const muted = "#8a8172";

const star =
  "M12 0l3.1 4.6L20.5 3.5l-1.1 5.4L24 12l-4.6 3.1 1.1 5.4-5.4-1.1L12 24l-3.1-4.6-5.4 1.1 1.1-5.4L0 12l4.6-3.1L3.5 3.5l5.4 1.1z";

export default function OpengraphImage() {
  const s = 1.02; // headline scale (glyphs are shaped at 100px)
  const lh = 104;
  const peopleW = glyphs.line2a.adv * s + 22; // where "use" starts, leaving room for the circle
  const useW = glyphs.line2b.adv * s;
  const cy = lh * 2 - 40; // vertical centre of "use"
  const cl = peopleW - 16;
  const cr = peopleW + useW + 18;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: paper,
          color: ink,
          padding: "56px 72px",
          fontSize: 22,
        }}
      >
        {/* Top bar */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <svg width="44" height="44" viewBox="0 0 64 64">
              <rect width="64" height="64" rx="15" fill={ink} />
              <g transform={`translate(${iconLayout.tx} ${iconLayout.ty}) scale(${iconLayout.s})`}>
                <path fill={paper} d={glyphs.af.d} />
                <circle cx={iconLayout.dotCx} cy={iconLayout.dotCy} r={iconLayout.dotR} fill={sun} />
              </g>
            </svg>
            <span style={{ letterSpacing: 1 }}>ahmdfavaz.online</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, color: muted, letterSpacing: 3 }}>
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path d={star} fill={sun} />
            </svg>
            DUBAI · UAE
          </div>
        </div>

        {/* Headline in Fraunces */}
        <svg width="1056" height={lh * 3 + 10} viewBox={`0 0 1056 ${lh * 3 + 10}`}>
          <path transform={`translate(0 ${lh - 18}) scale(${s})`} fill={ink} d={glyphs.line1.d} />
          <path transform={`translate(0 ${lh * 2 - 18}) scale(${s})`} fill={ink} d={glyphs.line2a.d} />
          <path transform={`translate(${peopleW} ${lh * 2 - 18}) scale(${s})`} fill={sun} d={glyphs.line2b.d} />
          <path
            d={`M${cl + 6} ${cy + 12}C${cl - 8} ${cy - 30} ${cl + useW * 0.5} ${cy - 50} ${cr} ${cy - 18}C${cr + 14} ${cy + 6} ${cl + useW * 0.6} ${cy + 44} ${cl + 4} ${cy + 20}C${cl - 6} ${cy + 8} ${cl + 10} ${cy - 22} ${cl + 40} ${cy - 30}`}
            stroke={ink}
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
          <path transform={`translate(0 ${lh * 3 - 18}) scale(${s})`} fill={ink} d={glyphs.line3.d} />
        </svg>

        {/* Footer */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "2px solid rgba(26, 24, 21, 0.14)",
            paddingTop: 26,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ fontSize: 28, fontWeight: 700 }}>Ahammed Favaz K M</span>
            <span style={{ color: muted }}>Full Stack Developer · Next.js · Node.js · TypeScript</span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              background: ink,
              color: paper,
              borderRadius: 999,
              padding: "14px 24px",
            }}
          >
            <div style={{ width: 12, height: 12, borderRadius: 999, background: "#2f8f5b" }} />
            Available immediately
          </div>
        </div>
      </div>
    ),
    size
  );
}
