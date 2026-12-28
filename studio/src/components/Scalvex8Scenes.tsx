import React from "react";
import {
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { ShieldCheck } from "lucide-react";
import { CameraRig, DepthLayer } from "./CameraRig";
import { VoSyncedReveal } from "./MotionPrimitives";
import { EasingName, STYLE_THEME } from "../theme";

function easeCurve(name: EasingName) {
  const [x1, y1, x2, y2] = STYLE_THEME.easings[name];
  return Easing.bezier(x1, y1, x2, y2);
}

function easeStep(
  frame: number,
  start: number,
  end: number,
  curve: EasingName = "expoOut",
): number {
  return interpolate(frame, [start, end], [0, 1], {
    easing: easeCurve(curve),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

/* -------------------------------------------------------------------------- */
/* SHARED LUMINOUS MINT-CRYSTAL GLASS TOKENS (1:1 USER P&L PNG MATERIAL)      */
/* -------------------------------------------------------------------------- */
const crystalShell: React.CSSProperties = {
  background:
    "linear-gradient(148deg, rgba(247, 253, 250, 0.94) 0%, rgba(226, 247, 236, 0.88) 58%, rgba(206, 241, 222, 0.90) 100%)",
  backdropFilter: "blur(24px) saturate(165%)",
  WebkitBackdropFilter: "blur(24px) saturate(165%)",
  borderRadius: 42,
  border: "2px solid rgba(255, 255, 255, 0.95)",
  boxShadow:
    "0 34px 74px rgba(15, 58, 36, 0.12), 0 10px 26px rgba(15, 58, 36, 0.06), inset 0 3px 6px rgba(255, 255, 255, 0.98), inset 0 -6px 14px rgba(148, 220, 180, 0.34)",
  position: "relative",
  overflow: "hidden",
};

const crystalTile: React.CSSProperties = {
  background:
    "linear-gradient(165deg, rgba(255, 255, 255, 0.94) 0%, rgba(235, 249, 241, 0.86) 100%)",
  borderRadius: 26,
  border: "1.5px solid rgba(255, 255, 255, 0.96)",
  boxShadow:
    "0 10px 24px rgba(15, 58, 36, 0.06), inset 0 2px 3px rgba(255, 255, 255, 0.98), inset 0 -3px 8px rgba(176, 230, 198, 0.25)",
};

const crystalWell: React.CSSProperties = {
  background:
    "linear-gradient(180deg, rgba(244, 251, 247, 0.88) 0%, rgba(233, 246, 239, 0.82) 100%)",
  borderRadius: 30,
  border: "1.5px solid rgba(255, 255, 255, 0.88)",
  boxShadow:
    "inset 0 3px 10px rgba(15, 58, 36, 0.055), 0 2px 0 rgba(255, 255, 255, 0.95)",
};

const tileMint: React.CSSProperties = {
  background: "linear-gradient(180deg, #E8FAF0 0%, #D3F4E2 100%)",
  borderRadius: 22,
  border: "1.5px solid rgba(22, 163, 74, 0.26)",
  boxShadow:
    "0 8px 20px rgba(21, 128, 61, 0.08), inset 0 2px 2px rgba(255, 255, 255, 0.92)",
};

const tileRose: React.CSSProperties = {
  background: "linear-gradient(180deg, #FFF0F2 0%, #FDE0E3 100%)",
  borderRadius: 22,
  border: "1.5px solid rgba(220, 38, 38, 0.24)",
  boxShadow:
    "0 8px 20px rgba(185, 28, 28, 0.08), inset 0 2px 2px rgba(255, 255, 255, 0.92)",
};

const pillFrost: React.CSSProperties = {
  background:
    "linear-gradient(180deg, rgba(255, 255, 255, 0.95) 0%, rgba(228, 246, 236, 0.88) 100%)",
  borderRadius: 999,
  border: "1.5px solid rgba(255, 255, 255, 0.96)",
  boxShadow:
    "0 8px 18px rgba(15, 58, 36, 0.08), inset 0 2px 3px #FFFFFF",
};

const appIconGreen: React.CSSProperties = {
  background: "linear-gradient(160deg, #25AD62 0%, #0E6E3A 100%)",
  borderRadius: 20,
  boxShadow:
    "0 10px 22px rgba(14, 110, 58, 0.30), inset 0 2px 3px rgba(255, 255, 255, 0.52)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
};

const appIconRose: React.CSSProperties = {
  background: "linear-gradient(160deg, #E25858 0%, #B82A2A 100%)",
  borderRadius: 20,
  boxShadow:
    "0 10px 22px rgba(184, 42, 42, 0.26), inset 0 2px 3px rgba(255, 255, 255, 0.45)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
};

const stageBox: React.CSSProperties = {
  position: "absolute",
  top: 455,
  bottom: 390,
  left: 64,
  right: 64,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: 20,
};

/* -------------------------------------------------------------------------- */
/* SCENE 1: P&L SUMMARY (1:1 PNG ACUAN USER + STRICT LINE-TOUCH REVEAL)        */
/* Range: 0 - 219f (0.00s - 7.30s, hands off at 207f / 6900ms)                */
/* -------------------------------------------------------------------------- */
export const S8A: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Shell enters on frame 0 without dead blank start
  const shellPop = spring({
    frame: frame + 3,
    fps,
    config: STYLE_THEME.springs.snappy,
  });

  // Strict 4-segment cubic progression (ALL non-linear!)
  // Seg 1: Sen (x=85) -> Sel (x=255) over frames [16..50]
  // Seg 2: Sel (x=255) -> Rab (x=425) over frames [52..80]
  // Seg 3: Rab (x=425) -> Kam (x=595) over frames [82..112]
  // Seg 4 (RED CRASH): Kam (x=595) -> Jum (x=765) over frames [124..172] ("bisa ludes ... Jumat.")
  const seg1 = easeStep(frame, 16, 50, "quintOut");
  const seg2 = easeStep(frame, 52, 80, "appleFluid");
  const seg3 = easeStep(frame, 82, 112, "quintOut");
  const seg4 = easeStep(frame, 124, 172, "expoOut");

  // Nodes & pills appear STRICTLY when touched by the advancing line tip
  const popSen = spring({ frame: Math.max(0, frame - 14), fps, config: STYLE_THEME.springs.pop });
  const popSel = seg1 >= 0.995 ? spring({ frame: Math.max(0, frame - 50), fps, config: STYLE_THEME.springs.pop }) : 0;
  const popRab = seg2 >= 0.995 ? spring({ frame: Math.max(0, frame - 80), fps, config: STYLE_THEME.springs.pop }) : 0;
  const popKam = seg3 >= 0.995 ? spring({ frame: Math.max(0, frame - 112), fps, config: STYLE_THEME.springs.pop }) : 0;
  const popJum = seg4 >= 0.995 ? spring({ frame: Math.max(0, frame - 172), fps, config: STYLE_THEME.springs.pop }) : 0;

  // Live Total P&L strictly follows active curve progress
  const livePnl =
    120.5 * easeStep(frame, 14, 22, "expoOut") +
    187.2 * seg1 +
    93.4 * seg2 +
    46.4 * seg3 -
    732.0 * seg4; // +447.50 - 732.00 = -284.50

  // Live Win Rate starts at 100% (4 winning days Mon-Thu) and drops to 20.00% during Friday wipeout
  const liveWinRate = 80.0 + 20.0 * seg3 - 80.0 * seg4;
  const isCrashNegative = livePnl < 0;
  const pnlFormatted =
    livePnl < 0
      ? `- $${Math.abs(livePnl).toFixed(2)}`
      : `+$${livePnl.toFixed(2)}`;
  const pctBadge = isCrashNegative
    ? `↘ -100%`
    : `↗ +${Math.min(100, Math.round((Math.max(0, livePnl) / 447.5) * 100))}%`;

  // Pie wedge sweep angle (100% -> 20% = 72deg)
  const pieAngleDeg = Math.max(36, (liveWinRate / 100) * 360);
  const rad = ((pieAngleDeg - 90) * Math.PI) / 180;
  const px = 12 + 10 * Math.cos(rad);
  const py = 12 + 10 * Math.sin(rad);
  const largeArc = pieAngleDeg > 180 ? 1 : 0;

  // Specular glass sheen sweep across shell
  const sheenX = interpolate(easeStep(frame, 8, 90, "appleFluid"), [0, 1], [-450, 1150]);

  return (
    <CameraRig
      autoMotionBlur={0.85}
      keyframes={[
        { frame: 0, x: 0, y: 12, zoom: 0.98, rotateX: 2.5 },
        { frame: 48, x: -12, y: 0, zoom: 1.03, rotateX: 0 },
        { frame: 118, x: 8, y: -6, zoom: 1.05, rotateY: -2.0 },
        { frame: 174, x: 0, y: 4, zoom: 1.10, rotateX: -1.5, rotateY: 1.5 },
        { frame: 219, x: 0, y: 0, zoom: 1.04, rotateX: 0, rotateY: 0 },
      ]}
    >
      <div style={stageBox}>
        <DepthLayer depth={0} style={{ width: "100%" }}>
          <div
            style={{
              ...crystalShell,
              width: "100%",
              padding: "32px 32px 28px",
              transform: `scale(${0.95 + 0.05 * shellPop})`,
            }}
          >
            {/* Specular highlight sheen */}
            <div
              style={{
                position: "absolute",
                top: -40,
                left: sheenX,
                width: 240,
                height: "130%",
                background:
                  "linear-gradient(105deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.42) 50%, rgba(255,255,255,0) 100%)",
                transform: "skewX(-18deg)",
                pointerEvents: "none",
              }}
            />

            {/* Header: 3D Emerald Bar Icon + Title + Minggu Ini Dropdown Pill */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 24,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                <div style={{ ...appIconGreen, width: 68, height: 68 }}>
                  <svg width="34" height="34" viewBox="0 0 24 24" fill="#FFFFFF">
                    <rect x="4" y="13" width="4" height="7" rx="1.5" />
                    <rect x="10" y="9" width="4" height="11" rx="1.5" />
                    <rect x="16" y="4" width="4" height="16" rx="1.5" />
                  </svg>
                </div>
                <span
                  style={{
                    fontSize: 36,
                    fontWeight: 800,
                    color: "#0E261A",
                    letterSpacing: -0.4,
                  }}
                >
                  P&amp;L Summary
                </span>
              </div>

              <div
                style={{
                  ...pillFrost,
                  padding: "12px 24px",
                  fontSize: 21,
                  fontWeight: 700,
                  color: "#0E261A",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                Minggu Ini <span style={{ fontSize: 17 }}>⌄</span>
              </div>
            </div>

            {/* 2-Column KPI Row */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1.22fr 0.9fr",
                gap: 16,
                marginBottom: 20,
              }}
            >
              <div style={{ ...crystalTile, padding: "22px 24px" }}>
                <div
                  style={{
                    fontSize: 20,
                    fontWeight: 600,
                    color: "#4D6357",
                    marginBottom: 6,
                  }}
                >
                  Total P&amp;L
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span
                    style={{
                      fontSize: 42,
                      fontWeight: 900,
                      color: isCrashNegative ? "#B82A2A" : "#0E261A",
                      letterSpacing: -0.8,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {pnlFormatted}
                  </span>
                  <span
                    style={{
                      padding: "5px 12px",
                      borderRadius: 999,
                      background: isCrashNegative ? "#FDE0E3" : "#DFF6E9",
                      border: isCrashNegative
                        ? "1px solid rgba(220,38,38,0.22)"
                        : "1px solid rgba(22,163,74,0.25)",
                      color: isCrashNegative ? "#B82A2A" : "#11713C",
                      fontSize: 16,
                      fontWeight: 800,
                    }}
                  >
                    {pctBadge}
                  </span>
                </div>
              </div>

              <div style={{ ...crystalTile, padding: "22px 24px" }}>
                <div
                  style={{
                    fontSize: 20,
                    fontWeight: 600,
                    color: "#4D6357",
                    marginBottom: 6,
                  }}
                >
                  Win Rate
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <span
                    style={{
                      fontSize: 42,
                      fontWeight: 900,
                      color: "#0E261A",
                      letterSpacing: -0.8,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {liveWinRate.toFixed(2)}%
                  </span>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: "50%",
                      background: "#DDF5E7",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <svg width="28" height="28" viewBox="0 0 24 24">
                      <circle cx="12" cy="12" r="10" fill="#A6E4BF" />
                      {pieAngleDeg >= 359 ? (
                        <circle cx="12" cy="12" r="10" fill="#168649" />
                      ) : (
                        <path
                          d={`M 12 12 L 12 2 A 10 10 0 ${largeArc} 1 ${px.toFixed(2)} ${py.toFixed(2)} Z`}
                          fill={isCrashNegative ? "#C93636" : "#168649"}
                        />
                      )}
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Cubic-Bezier Chart inside Recessed Crystal Well */}
            <div style={{ ...crystalWell, padding: "24px 20px 18px" }}>
              <svg width="100%" height="360" viewBox="0 0 840 360">
                <defs>
                  <linearGradient id="s8gArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22A45D" stopOpacity="0.30" />
                    <stop offset="100%" stopColor="#22A45D" stopOpacity="0.0" />
                  </linearGradient>
                  <linearGradient id="s8rArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#DC2626" stopOpacity="0.24" />
                    <stop offset="100%" stopColor="#DC2626" stopOpacity="0.0" />
                  </linearGradient>
                  <clipPath id="s8GreenReveal">
                    <rect
                      x="0"
                      y="0"
                      width={85 + 170 * seg1 + 170 * seg2 + 170 * seg3}
                      height="360"
                    />
                  </clipPath>
                  <clipPath id="s8RedReveal">
                    <rect x="595" y="0" width={170 * seg4} height="360" />
                  </clipPath>
                </defs>

                {/* Baseline */}
                <line
                  x1="20"
                  y1="305"
                  x2="820"
                  y2="305"
                  stroke="rgba(14,38,26,0.12)"
                  strokeWidth="2"
                />

                {/* Vertical Dashed Guides appear with each node */}
                {popSen > 0.05 && (
                  <line x1="85" y1="145" x2="85" y2="305" stroke="rgba(14,38,26,0.16)" strokeDasharray="5 5" strokeWidth="1.8" opacity={popSen} />
                )}
                {popSel > 0.05 && (
                  <line x1="255" y1="92" x2="255" y2="305" stroke="rgba(14,38,26,0.16)" strokeDasharray="5 5" strokeWidth="1.8" opacity={popSel} />
                )}
                {popRab > 0.05 && (
                  <line x1="425" y1="158" x2="425" y2="305" stroke="rgba(14,38,26,0.16)" strokeDasharray="5 5" strokeWidth="1.8" opacity={popRab} />
                )}
                {popKam > 0.05 && (
                  <line x1="595" y1="145" x2="595" y2="305" stroke="rgba(14,38,26,0.16)" strokeDasharray="5 5" strokeWidth="1.8" opacity={popKam} />
                )}
                {popJum > 0.05 && (
                  <line x1="765" y1="286" x2="765" y2="305" stroke="rgba(184,42,42,0.28)" strokeDasharray="5 5" strokeWidth="1.8" opacity={popJum} />
                )}

                {/* Area Fills synced to clip */}
                <path
                  d="M 85 145 C 145 140, 195 92, 255 92 C 315 92, 365 158, 425 158 C 485 158, 535 142, 595 145 L 595 305 L 85 305 Z"
                  fill="url(#s8gArea)"
                  clipPath="url(#s8GreenReveal)"
                />
                <path
                  d="M 595 145 C 655 150, 705 260, 765 286 L 765 305 L 595 305 Z"
                  fill="url(#s8rArea)"
                  clipPath="url(#s8RedReveal)"
                />

                {/* 4 Smooth Cubic Segments Drawn Strictly Sequentially */}
                <path
                  d="M 85 145 C 145 140, 195 92, 255 92"
                  fill="none"
                  stroke="#168649"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  strokeDasharray={220}
                  strokeDashoffset={220 * (1 - seg1)}
                />
                {seg1 > 0.99 && (
                  <path
                    d="M 255 92 C 315 92, 365 158, 425 158"
                    fill="none"
                    stroke="#168649"
                    strokeWidth="5.5"
                    strokeLinecap="round"
                    strokeDasharray={220}
                    strokeDashoffset={220 * (1 - seg2)}
                  />
                )}
                {seg2 > 0.99 && (
                  <path
                    d="M 425 158 C 485 158, 535 142, 595 145"
                    fill="none"
                    stroke="#168649"
                    strokeWidth="5.5"
                    strokeLinecap="round"
                    strokeDasharray={210}
                    strokeDashoffset={210 * (1 - seg3)}
                  />
                )}
                {seg4 > 0.001 && (
                  <path
                    d="M 595 145 C 655 150, 705 260, 765 286"
                    fill="none"
                    stroke="#C93636"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={260}
                    strokeDashoffset={260 * (1 - seg4)}
                  />
                )}

                {/* White-rimmed Nodes + Floating Pills (STRICT: ONLY visible when line touches dot) */}
                {[
                  { x: 85, y: 145, py: 92, w: 120, txt: "+$120.50", p: popSen, red: false },
                  { x: 255, y: 92, py: 38, w: 120, txt: "+$187.20", p: popSel, red: false },
                  { x: 425, y: 158, py: 104, w: 110, txt: "+$93.40", p: popRab, red: false },
                  { x: 595, y: 145, py: 92, w: 110, txt: "+$46.40", p: popKam, red: false },
                  { x: 765, y: 286, py: 232, w: 124, txt: "-$284.50", p: popJum, red: true },
                ].map((pt, i) => {
                  if (pt.p <= 0.01) return null;
                  const s = 0.2 + 0.8 * pt.p;
                  return (
                    <g key={i} opacity={Math.min(1, pt.p * 1.4)}>
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={(pt.red ? 11 : 10) * s}
                        fill={pt.red ? "#C93636" : "#168649"}
                        stroke="#FFF"
                        strokeWidth="3.5"
                      />
                      <g
                        transform={`translate(${pt.x}, ${pt.py + 18}) scale(${s}) translate(${-pt.x}, ${-(pt.py + 18)})`}
                      >
                        <rect
                          x={pt.x - pt.w / 2}
                          y={pt.py}
                          width={pt.w}
                          height="36"
                          rx="18"
                          fill={pt.red ? "#FDE0E3" : "#DFF6E9"}
                        />
                        <text
                          x={pt.x}
                          y={pt.py + 24}
                          textAnchor="middle"
                          fill={pt.red ? "#B82A2A" : "#11713C"}
                          fontSize="18"
                          fontWeight="800"
                        >
                          {pt.txt}
                        </text>
                      </g>
                    </g>
                  );
                })}

                {/* Day Labels */}
                {[
                  { x: 85, label: "Sen", red: false },
                  { x: 255, label: "Sel", red: false },
                  { x: 425, label: "Rab", red: false },
                  { x: 595, label: "Kam", red: false },
                  { x: 765, label: "Jum", red: popJum > 0.2 },
                ].map((d, i) => (
                  <text
                    key={i}
                    x={d.x}
                    y="340"
                    textAnchor="middle"
                    fill={d.red ? "#B82A2A" : "#4D6357"}
                    fontSize="21"
                    fontWeight={d.red ? "800" : "700"}
                  >
                    {d.label}
                  </text>
                ))}
              </svg>
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 2: 10-TRADE MATRIX (POP-UP 1/1 NON-LINEAR + LIVE PROFIT/LOSS SYNC)   */
/* Range: 0 - 206f (sceneStartMs = 6900 -> ends at 13300ms / 399f)            */
/* -------------------------------------------------------------------------- */
const TRADES = [
  { id: "#1", val: 45, win: true },
  { id: "#2", val: 42, win: true },
  { id: "#3", val: -198, win: false },
  { id: "#4", val: 48, win: true },
  { id: "#5", val: 44, win: true },
  { id: "#6", val: 46, win: true },
  { id: "#7", val: -195, win: false },
  { id: "#8", val: 45, win: true },
  { id: "#9", val: 42, win: true },
  { id: "#10", val: -203, win: false },
];

export const S8B: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Sequential non-linear pop-ups for slots #1 -> #10 (frames 14, 23, 32, ..., 95)
  const slotTriggers = TRADES.map((_, i) => 14 + i * 9);
  const slotSprings = slotTriggers.map((tf) =>
    frame >= tf
      ? spring({
          frame: frame - tf,
          fps,
          config: STYLE_THEME.springs.pop,
        })
      : 0,
  );
  // Smooth non-linear counter roll weights [0..1] per slot
  const slotRollWeights = slotTriggers.map((tf) =>
    easeStep(frame, tf, tf + 10, "quintOut"),
  );

  let liveProfit = 0;
  let liveLoss = 0;
  let liveWins = 0;
  let liveLosses = 0;

  TRADES.forEach((t, i) => {
    const w = slotRollWeights[i];
    if (t.win) {
      liveProfit += t.val * w;
      if (frame >= slotTriggers[i]) liveWins += 1;
    } else {
      liveLoss += Math.abs(t.val) * w;
      if (frame >= slotTriggers[i]) liveLosses += 1;
    }
  });

  const liveCount = liveWins + liveLosses;
  // After all 10 land (~frame 108), locks cleanly at 70.0%
  const displayWinRate =
    frame >= 108
      ? 70.0
      : liveCount > 0
        ? (liveWins / liveCount) * 100
        : 0;
  const barWidthPct =
    frame >= 108
      ? 70
      : liveCount > 0
        ? displayWinRate * easeStep(frame, slotTriggers[0], slotTriggers[0] + 12, "expoOut")
        : 0;

  // Minus pulse when VO says "malah tetap minus?" (~12600ms = 171f - 22f = 148f)
  const minusPulse = easeStep(frame, 146, 178, "backSoft");
  const headerWinRateBadge = frame >= 105 ? "70%" : `${Math.round(displayWinRate)}%`;

  return (
    <CameraRig
      autoMotionBlur={0.85}
      keyframes={[
        { frame: 0, x: 16, y: 0, zoom: 0.96, rotateY: 2.5 },
        { frame: 40, x: 0, y: 0, zoom: 1.02, rotateY: 0 },
        { frame: 112, x: 0, y: -8, zoom: 1.04, rotateX: -1.5 },
        { frame: 162, x: 0, y: 12, zoom: 1.11, rotateX: 2.0 },
        { frame: 206, x: 0, y: 0, zoom: 1.03, rotateX: 0 },
      ]}
    >
      <div style={stageBox}>
        <DepthLayer depth={0} style={{ width: "100%" }}>
          <div style={{ ...crystalShell, width: "100%", padding: "32px" }}>
            {/* Top Header */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 20,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ ...appIconGreen, width: 62, height: 62 }}>
                  <span style={{ color: "#FFF", fontSize: 22, fontWeight: 900 }}>
                    {headerWinRateBadge}
                  </span>
                </div>
                <div>
                  <div style={{ fontSize: 30, fontWeight: 800, color: "#0E261A" }}>
                    10 Transaksi
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 600, color: "#4D6357" }}>
                    Skor Akurasi vs Nominal
                  </div>
                </div>
              </div>

              <div
                style={{
                  ...pillFrost,
                  padding: "10px 20px",
                  fontSize: 18,
                  fontWeight: 800,
                  color: "#11713C",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {liveWins} WIN • {liveLosses} LOSS
              </div>
            </div>

            {/* Live Win-Rate Progress Meter */}
            <div
              style={{
                ...crystalWell,
                padding: "12px 18px",
                marginBottom: 18,
                display: "flex",
                alignItems: "center",
                gap: 14,
              }}
            >
              <span style={{ fontSize: 16, fontWeight: 700, color: "#4D6357" }}>
                WIN RATE
              </span>
              <div
                style={{
                  flex: 1,
                  height: 12,
                  borderRadius: 999,
                  background: "rgba(14,38,26,0.08)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${Math.min(100, Math.max(0, barWidthPct))}%`,
                    height: "100%",
                    borderRadius: 999,
                    background: "linear-gradient(90deg, #3BB27B, #11713C)",
                  }}
                />
              </div>
              <span
                style={{
                  fontSize: 20,
                  fontWeight: 900,
                  color: "#11713C",
                  minWidth: 74,
                  textAlign: "right",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {displayWinRate.toFixed(1)}%
              </span>
            </div>

            {/* 2x5 Crystal Slots Pop-Up 1-by-1 (#1 -> #10) */}
            <div style={{ ...crystalWell, padding: 18, marginBottom: 18 }}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(5, 1fr)",
                  gap: 12,
                }}
              >
                {TRADES.map((t, idx) => {
                  const p = slotSprings[idx];
                  const tileBase = t.win ? tileMint : tileRose;
                  return (
                    <div
                      key={t.id}
                      style={{
                        ...tileBase,
                        padding: "16px 8px",
                        textAlign: "center",
                        transform: `scale(${p > 0 ? p : 0}) translateY(${(1 - p) * 14}px)`,
                        opacity: Math.min(1, p * 1.4),
                      }}
                    >
                      <div
                        style={{
                          fontSize: 14,
                          fontWeight: 700,
                          color: t.win ? "#11713C" : "#B82A2A",
                        }}
                      >
                        {t.id}
                      </div>
                      <div
                        style={{
                          fontSize: 23,
                          fontWeight: 900,
                          color: t.win ? "#0E261A" : "#B82A2A",
                          marginTop: 4,
                        }}
                      >
                        {t.val > 0 ? `+$${t.val}` : `-$${Math.abs(t.val)}`}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Live Total Profit vs Total Loss Synced Row */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 16,
              }}
            >
              <div
                style={{
                  ...crystalTile,
                  padding: "18px 22px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span style={{ fontSize: 19, fontWeight: 700, color: "#11713C" }}>
                  Total Profit ({liveWins}x)
                </span>
                <span
                  style={{
                    fontSize: 32,
                    fontWeight: 900,
                    color: "#0E261A",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  +${Math.round(liveProfit)}
                </span>
              </div>

              <div
                style={{
                  ...crystalTile,
                  padding: "18px 22px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  borderColor: "rgba(220,38,38,0.28)",
                  transform: `scale(${1 + 0.045 * Math.sin(minusPulse * Math.PI)})`,
                  boxShadow:
                    minusPulse > 0.1
                      ? "0 14px 32px rgba(220,38,38,0.20), inset 0 2px 3px rgba(255,255,255,0.95)"
                      : crystalTile.boxShadow,
                }}
              >
                <span style={{ fontSize: 19, fontWeight: 700, color: "#B82A2A" }}>
                  Total Loss ({liveLosses}x)
                </span>
                <span
                  style={{
                    fontSize: 32,
                    fontWeight: 900,
                    color: "#B82A2A",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {liveLoss > 0.5 ? `-$${Math.round(liveLoss)}` : "$0"}
                </span>
              </div>
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3: HEAD FAKE + PRICE LADDER & LIVE SL DRAG + 2x LOT                  */
/* Range: 0 - 498f (sceneStartMs = 13300 -> hands off at 885f / 29500ms)      */
/* -------------------------------------------------------------------------- */
export const S8C: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Indicator strike-through at "Salah besar." (~16,300ms -> 90f)
  const strike1 = easeStep(frame, 88, 98, "expoOut");
  const strike2 = easeStep(frame, 93, 103, "expoOut");
  const strike3 = easeStep(frame, 98, 108, "expoOut");
  const ladderEnter = spring({
    frame: Math.max(0, frame - 96),
    fps,
    config: STYLE_THEME.springs.snappy,
  });

  // Live SL drag ("geser stop loss lebih jauh" ~25,160ms = 356f..405f)
  const dragP = easeStep(frame, 345, 405, "appleFluid");
  // Lot 2x double click ("buka lot 2x lipat" ~27,280ms = 419f..456f)
  const lotMidP = easeStep(frame, 412, 424, "backSoft");
  const lot2xP = easeStep(frame, 426, 442, "backSoft");

  // Cursor bezier coordinates across ladder -> SL handle -> 0.40 LOT pill
  const cursorAppear = easeStep(frame, 328, 342, "expoOut");
  const cursorMoveToLot = easeStep(frame, 408, 426, "appleFluid");
  const cursorPressSl =
    frame >= 342 && frame <= 406
      ? 1 - 0.14 * Math.sin(easeStep(frame, 342, 355, "expoOut") * Math.PI * 0.5)
      : 1;
  const cursorPressLot =
    frame >= 426 && frame <= 440
      ? 1 - 0.18 * Math.sin(easeStep(frame, 426, 440, "backSoft") * Math.PI)
      : 1;

  const slPrice = 3644.0 - 34.0 * dragP; // 3,644.00 -> 3,610.00
  const pipsVal = -15.0 - 70.0 * dragP; // -15.0 -> -85.0
  const lotMult = lot2xP > 0.5 ? 2.0 : lotMidP > 0.5 ? 1.4 : 1.0;
  const riskUsd = Math.abs(pipsVal) * 2.0 * lotMult; // -$30 -> -$170 -> -$340
  const zoneHeight = 82 + 125 * dragP;

  const cursorX = interpolate(cursorMoveToLot, [0, 1], [620, 775]);
  const cursorY =
    interpolate(cursorMoveToLot, [0, 1], [235 + 125 * dragP, 42]);

  return (
    <CameraRig
      autoMotionBlur={0.9}
      keyframes={[
        { frame: 0, x: 0, y: 0, zoom: 1.0 },
        { frame: 88, x: 0, y: 0, zoom: 1.03 },
        { frame: 106, x: 0, y: -16, zoom: 1.12, rotateX: -2.5 },
        { frame: 260, x: 0, y: 0, zoom: 1.02, rotateX: 0 },
        { frame: 380, x: 0, y: 18, zoom: 1.14, rotateX: 2.0 },
        { frame: 446, x: -16, y: -12, zoom: 1.18, rotateY: -2.0 },
        { frame: 498, x: 0, y: 0, zoom: 1.04, rotateY: 0 },
      ]}
    >
      <div style={{ ...stageBox, gap: 18 }}>
        {/* Indicator Chips (Clear before 88f, Struck Through on "Salah besar.") */}
        <DepthLayer depth={0.25}>
          <div style={{ display: "flex", gap: 14 }}>
            {[
              { label: "RSI 14", s: strike1 },
              { label: "EMA 20", s: strike2 },
              { label: "MACD", s: strike3 },
            ].map((chip) => (
              <div
                key={chip.label}
                style={{
                  ...pillFrost,
                  padding: "11px 24px",
                  fontSize: 20,
                  fontWeight: 800,
                  color: chip.s > 0.3 ? "#6D7A73" : "#0E261A",
                  opacity: 1 - 0.45 * chip.s,
                  position: "relative",
                }}
              >
                {chip.label}
                {chip.s > 0.02 && (
                  <div
                    style={{
                      position: "absolute",
                      left: 14,
                      right: 14,
                      top: "50%",
                      height: 3.5,
                      borderRadius: 4,
                      background: "#C93636",
                      transformOrigin: "left center",
                      transform: `scaleX(${chip.s}) translateY(-50%)`,
                    }}
                  />
                )}
              </div>
            ))}
          </div>
        </DepthLayer>

        {/* Main Crystal Shell Ladder */}
        <DepthLayer depth={0} style={{ width: "100%" }}>
          <div
            style={{
              ...crystalShell,
              width: "100%",
              padding: "30px",
              opacity: Math.max(0.25, ladderEnter),
              transform: `translateY(${(1 - ladderEnter) * 26}px) scale(${0.96 + 0.04 * ladderEnter})`,
            }}
          >
            {/* Header + 2x Lot Pill */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 20,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ ...appIconRose, width: 52, height: 52 }}>
                  <span style={{ color: "#FFF", fontSize: 24, fontWeight: 900 }}>!</span>
                </div>
                <span style={{ fontSize: 26, fontWeight: 800, color: "#0E261A" }}>
                  Eksekusi XAUUSD
                </span>
              </div>

              <div
                style={{
                  ...crystalWell,
                  padding: 6,
                  borderRadius: 999,
                  display: "flex",
                  gap: 6,
                  alignItems: "center",
                }}
              >
                <div
                  style={{
                    padding: "7px 15px",
                    borderRadius: 999,
                    fontSize: 18,
                    fontWeight: lotMidP < 0.5 ? 900 : 700,
                    background: lotMidP < 0.5 ? "#DFF6E9" : "transparent",
                    color: lotMidP < 0.5 ? "#11713C" : "#7C8B83",
                  }}
                >
                  0.10
                </div>
                <div
                  style={{
                    padding: "7px 15px",
                    borderRadius: 999,
                    fontSize: 18,
                    fontWeight: lotMidP >= 0.5 && lot2xP < 0.5 ? 900 : 700,
                    background:
                      lotMidP >= 0.5 && lot2xP < 0.5 ? "#FDE0E3" : "transparent",
                    color:
                      lotMidP >= 0.5 && lot2xP < 0.5 ? "#B82A2A" : "#7C8B83",
                  }}
                >
                  0.20
                </div>
                <div
                  style={{
                    ...(lot2xP >= 0.5 ? tileRose : {}),
                    padding: "7px 18px",
                    borderRadius: 999,
                    fontSize: 19,
                    fontWeight: 900,
                    color: lot2xP >= 0.5 ? "#B82A2A" : "#7C8B83",
                    transform: `scale(${1 + 0.08 * Math.sin(lot2xP * Math.PI)})`,
                  }}
                >
                  0.40 LOT{lot2xP >= 0.5 ? " (2x)" : ""}
                </div>
              </div>
            </div>

            {/* Recessed Price Ladder Well */}
            <div style={{ ...crystalWell, padding: 22, position: "relative" }}>
              {/* ENTRY BUY */}
              <div
                style={{
                  ...tileMint,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "14px 20px",
                }}
              >
                <span style={{ fontSize: 19, fontWeight: 800, color: "#11713C" }}>
                  ENTRY BUY
                </span>
                <span style={{ fontSize: 26, fontWeight: 900, color: "#0E261A" }}>
                  3,650.00
                </span>
              </div>

              {/* Expanding Rose Danger Zone */}
              <div
                style={{
                  margin: "10px 18px",
                  height: zoneHeight,
                  borderLeft: "4px dashed #C93636",
                  background:
                    "linear-gradient(180deg, rgba(253,224,227,0.18), rgba(253,224,227,0.86))",
                  borderRadius: "0 20px 20px 0",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                }}
              >
                <span
                  style={{
                    fontSize: 30,
                    fontWeight: 900,
                    color: "#B82A2A",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {pipsVal.toFixed(1)} PIPS
                </span>
                <span
                  style={{
                    fontSize: 19,
                    fontWeight: 800,
                    color: "#991B1B",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  Risiko Terbuka: -${riskUsd.toFixed(2)}
                </span>
              </div>

              {/* STOP LOSS ROW */}
              <div
                style={{
                  ...tileRose,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "14px 22px",
                  border: "2px solid #C93636",
                }}
              >
                <span style={{ fontSize: 20, fontWeight: 900, color: "#991B1B" }}>
                  {dragP > 0.2 ? "STOP LOSS DIGESER" : "STOP LOSS AWAL"}
                </span>
                <span
                  style={{
                    fontSize: 26,
                    fontWeight: 900,
                    color: "#B82A2A",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {slPrice.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
              </div>

              {/* Vector Pointer Cursor */}
              {cursorAppear > 0.02 && (
                <svg
                  width="54"
                  height="54"
                  viewBox="0 0 24 24"
                  style={{
                    position: "absolute",
                    left: cursorX,
                    top: cursorY,
                    opacity: cursorAppear,
                    transform: `scale(${cursorPressSl * cursorPressLot})`,
                    filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.24))",
                    pointerEvents: "none",
                  }}
                >
                  <path
                    d="M5 3l14 9-6 2-3 6z"
                    fill="#FFFFFF"
                    stroke="#0E261A"
                    strokeWidth="1.8"
                  />
                </svg>
              )}
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 4: STOPWATCH 03:42 + DONUT DRAIN SYNC                                */
/* Range: 0 - 161f (sceneStartMs = 29500 -> hands off at 1034f / 34467ms)     */
/* -------------------------------------------------------------------------- */
const SMALL_PROFITS = [
  { id: "Profit #1", val: "+$52" },
  { id: "Profit #2", val: "+$48" },
  { id: "Profit #3", val: "+$55" },
  { id: "Profit #4", val: "+$51" },
  { id: "Profit #5", val: "+$54" },
  { id: "Profit #6", val: "+$50" },
];

export const S8D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Stopwatch ticks rapidly 00:00 -> 03:42 during drain (82f..136f, non-linear expoOut)
  const drainP = easeStep(frame, 82, 136, "expoOut");
  const totalSeconds = Math.round(222 * drainP); // 3m 42s = 222s
  const mm = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const ss = String(totalSeconds % 60).padStart(2, "0");

  // Each of 6 chips crosses out sequentially, draining 1/6 of green arc smoothly
  const strikeTimes = [84, 92, 100, 108, 116, 124];
  let drainedSlices = 0;
  strikeTimes.forEach((tf) => {
    drainedSlices += easeStep(frame, tf, tf + 8, "quintOut");
  });
  const greenFraction = Math.max(0, 1 - drainedSlices / 6);
  const circ = 2 * Math.PI * 136; // ~854.5
  const centerBal = 310 - 594.5 * (drainedSlices / 6); // +$310 -> -$284.50

  return (
    <CameraRig
      autoMotionBlur={0.85}
      keyframes={[
        { frame: 0, x: -16, y: 0, zoom: 0.96, rotateY: -2.0 },
        { frame: 48, x: 0, y: 0, zoom: 1.02, rotateY: 0 },
        { frame: 118, x: 10, y: 8, zoom: 1.12, rotateX: 2.0 },
        { frame: 161, x: 0, y: 0, zoom: 1.04, rotateX: 0 },
      ]}
    >
      <div style={{ ...stageBox, gap: 22 }}>
        {/* Stopwatch Pill */}
        <DepthLayer depth={0.2}>
          <div
            style={{
              ...pillFrost,
              padding: "14px 36px",
              display: "flex",
              alignItems: "center",
              gap: 14,
            }}
          >
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: "50%",
                background: drainP > 0.05 ? "#C93636" : "#168649",
                transform: `scale(${1 + 0.25 * Math.sin(frame * 0.45)})`,
              }}
            />
            <span
              style={{
                fontSize: 32,
                fontWeight: 900,
                color: "#0E261A",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {mm}:{ss} MENIT
            </span>
          </div>
        </DepthLayer>

        <DepthLayer depth={0} style={{ width: "100%" }}>
          <div
            style={{
              ...crystalShell,
              width: "100%",
              padding: 30,
              display: "flex",
              alignItems: "center",
              gap: 26,
            }}
          >
            {/* Crystal Donut */}
            <div
              style={{
                ...crystalTile,
                width: 410,
                height: 410,
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  width: 340,
                  height: 340,
                  borderRadius: "50%",
                  background: "rgba(232,244,238,0.75)",
                  boxShadow: "inset 0 4px 12px rgba(15,58,36,0.08)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  position: "relative",
                }}
              >
                <svg
                  width="340"
                  height="340"
                  viewBox="0 0 340 340"
                  style={{ position: "absolute", inset: 0, transform: "rotate(-90deg)" }}
                >
                  <circle
                    cx="170"
                    cy="170"
                    r="136"
                    fill="none"
                    stroke={drainP > 0.2 ? "#FAC0C5" : "#DFF6E9"}
                    strokeWidth="34"
                  />
                  {/* Red loss takeover arc */}
                  {drainP > 0.05 && (
                    <circle
                      cx="170"
                      cy="170"
                      r="136"
                      fill="none"
                      stroke="#C93636"
                      strokeWidth="34"
                      strokeDasharray={circ}
                      strokeDashoffset={circ * (1 - 0.75 * drainP)}
                      strokeLinecap="round"
                    />
                  )}
                  {/* Green remaining profit arc (shrinks 1/6 per chip) */}
                  {greenFraction > 0.01 && (
                    <circle
                      cx="170"
                      cy="170"
                      r="136"
                      fill="none"
                      stroke="#168649"
                      strokeWidth="34"
                      strokeDasharray={circ}
                      strokeDashoffset={circ * (1 - greenFraction)}
                      strokeLinecap="round"
                    />
                  )}
                </svg>

                <div
                  style={{
                    ...crystalTile,
                    width: 212,
                    height: 212,
                    borderRadius: "50%",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <div
                    style={{
                      fontSize: 16,
                      fontWeight: 700,
                      color: centerBal < 0 ? "#B82A2A" : "#11713C",
                    }}
                  >
                    {centerBal < 0 ? "TERKURAS" : "PROFIT"}
                  </div>
                  <div
                    style={{
                      fontSize: 40,
                      fontWeight: 900,
                      color: "#0E261A",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {centerBal < 0
                      ? `-$${Math.abs(centerBal).toFixed(2)}`
                      : `+$${Math.round(centerBal)}`}
                  </div>
                </div>
              </div>
            </div>

            {/* 6 Small Profit Chips */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 11 }}>
              {SMALL_PROFITS.map((p, idx) => {
                const enter = spring({
                  frame: Math.max(0, frame - (10 + idx * 5)),
                  fps,
                  config: STYLE_THEME.springs.pop,
                });
                const struck = easeStep(frame, strikeTimes[idx], strikeTimes[idx] + 8, "expoOut");
                const isLastHabis = idx === 5 && struck > 0.6;
                return (
                  <div
                    key={p.id}
                    style={{
                      ...(isLastHabis ? tileRose : crystalTile),
                      padding: "11px 16px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      opacity: enter * (isLastHabis ? 1 : 1 - 0.52 * struck),
                      transform: `scale(${0.9 + 0.1 * enter})`,
                      textDecoration: struck > 0.6 && !isLastHabis ? "line-through" : "none",
                    }}
                  >
                    <span
                      style={{
                        fontWeight: 800,
                        fontSize: 18,
                        color: isLastHabis ? "#991B1B" : "#0E261A",
                      }}
                    >
                      {p.id}
                    </span>
                    <span
                      style={{
                        fontWeight: 900,
                        fontSize: 18,
                        color: isLastHabis ? "#B82A2A" : "#11713C",
                      }}
                    >
                      {isLastHabis ? "HABIS!" : p.val}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 5: CRYSTAL RISK VAULT (MECHANICAL PADLOCK + FIXED 0.10 LOT ENGINE)   */
/* Range: 0 - 170f (sceneStartMs = 34467 -> hands off at 1190f / 39667ms)     */
/* -------------------------------------------------------------------------- */
export const S8E: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Padlock snaps shut on "pengunci risiko harian" (~37,000ms = 76f)
  const lockClamp = spring({
    frame: Math.max(0, frame - 70),
    fps,
    config: STYLE_THEME.springs.pop,
  });
  const redPush = easeStep(frame, 42, 72, "expoOut");
  const shackleDrop = interpolate(lockClamp, [0, 1], [-8, 0]);

  // Fixed lot lock on "ukuran lot konsisten" (~38,480ms = 120f)
  const lotReject = easeStep(frame, 114, 134, "backSoft");
  const rejectJitter =
    frame >= 116 && frame <= 134 ? Math.sin((frame - 116) * 1.4) * 4 : 0;

  return (
    <CameraRig
      autoMotionBlur={0.85}
      keyframes={[
        { frame: 0, x: 0, y: 18, zoom: 0.96, rotateX: 2.5 },
        { frame: 55, x: -12, y: 0, zoom: 1.05, rotateY: -1.5 },
        { frame: 96, x: 10, y: 0, zoom: 1.08, rotateY: 1.5 },
        { frame: 170, x: 0, y: 0, zoom: 1.02, rotateX: 0, rotateY: 0 },
      ]}
    >
      <div style={stageBox}>
        <DepthLayer depth={0} style={{ width: "100%" }}>
          <div style={{ ...crystalShell, width: "100%", padding: 30 }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 18,
                marginBottom: 18,
              }}
            >
              {/* Vault 1: Daily Risk Cap */}
              <div style={{ ...crystalTile, padding: "28px 20px", textAlign: "center" }}>
                <div style={{ ...appIconGreen, width: 70, height: 70, margin: "0 auto 18px" }}>
                  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#FFF" strokeWidth="2.5">
                    <rect x="3" y="11" width="18" height="11" rx="2" />
                    <path
                      d="M7 11V7a5 5 0 0 1 10 0v4"
                      transform={`translate(0, ${shackleDrop})`}
                    />
                  </svg>
                </div>
                <div style={{ fontSize: 17, fontWeight: 700, color: "#4D6357" }}>
                  BATAS RUGI HARIAN
                </div>
                <div style={{ fontSize: 44, fontWeight: 900, color: "#0E261A", margin: "6px 0 14px" }}>
                  2.0% MAX
                </div>

                {/* Wall barrier holding back red bar */}
                <div
                  style={{
                    height: 10,
                    borderRadius: 999,
                    background: "rgba(14,38,26,0.08)",
                    marginBottom: 14,
                    position: "relative",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${Math.min(68, redPush * 68)}%`,
                      height: "100%",
                      background: lockClamp > 0.5 ? "#168649" : "#C93636",
                      borderRadius: 999,
                    }}
                  />
                </div>

                <VoSyncedReveal triggerMs={37000} sceneStartMs={34467} durationFrames={12} distance={10} blur={2}>
                  <div
                    style={{
                      ...tileMint,
                      padding: 12,
                      fontSize: 17,
                      fontWeight: 800,
                      color: "#0E5A31",
                    }}
                  >
                    STOP OTOMATIS ✓
                  </div>
                </VoSyncedReveal>
              </div>

              {/* Vault 2: Fixed Lot */}
              <div style={{ ...crystalTile, padding: "28px 20px", textAlign: "center" }}>
                <div style={{ ...appIconGreen, width: 70, height: 70, margin: "0 auto 18px" }}>
                  <ShieldCheck size={34} color="#FFFFFF" strokeWidth={2.5} />
                </div>
                <div style={{ fontSize: 17, fontWeight: 700, color: "#4D6357" }}>
                  UKURAN LOT TETAP
                </div>
                <div style={{ fontSize: 44, fontWeight: 900, color: "#0E261A", margin: "6px 0 14px" }}>
                  0.10 LOT
                </div>

                <VoSyncedReveal triggerMs={38480} sceneStartMs={34467} durationFrames={12} distance={10} blur={2}>
                  <div
                    style={{
                      ...crystalWell,
                      padding: 10,
                      display: "flex",
                      justifyContent: "center",
                      gap: 10,
                      fontSize: 15,
                      fontWeight: 800,
                    }}
                  >
                    <span
                      style={{
                        padding: "4px 14px",
                        borderRadius: 999,
                        background: "#A7E7C2",
                        color: "#0E5A31",
                      }}
                    >
                      0.10
                    </span>
                    <span
                      style={{
                        padding: "4px 8px",
                        color: "#8C9690",
                        textDecoration: lotReject > 0.3 ? "line-through" : "none",
                        transform: `translateX(${rejectJitter}px)`,
                      }}
                    >
                      0.20
                    </span>
                    <span
                      style={{
                        padding: "4px 8px",
                        color: "#8C9690",
                        textDecoration: lotReject > 0.3 ? "line-through" : "none",
                        transform: `translateX(${rejectJitter}px)`,
                      }}
                    >
                      0.40
                    </span>
                  </div>
                </VoSyncedReveal>
              </div>
            </div>

            <div
              style={{
                ...tileMint,
                padding: "16px 24px",
                textAlign: "center",
                fontSize: 21,
                fontWeight: 800,
                color: "#0E5A31",
              }}
            >
              Aturan Sistem Tidak Bisa Ditawar Emosi
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 6: CRYSTAL TOGGLE SWITCH CLOSER (ZERO CTA)                           */
/* Range: 0 - 230f (sceneStartMs = 39667 -> hands off at 1404f / 46800ms)     */
/* -------------------------------------------------------------------------- */
export const S8F: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Left focus "nebak arah" (~42860ms = 96f), slide to right "disiplin saat salah" (~44080ms = 132f)
  const slideRight = easeStep(frame, 130, 152, "backSoft");
  const checkDraw = easeStep(frame, 150, 168, "expoOut");
  const subPop = spring({
    frame: Math.max(0, frame - 42),
    fps,
    config: STYLE_THEME.springs.snappy,
  });

  // Pill sliding track thumb left offset (0 -> 472px)
  const thumbX = interpolate(slideRight, [0, 1], [14, 468]);

  return (
    <CameraRig
      autoMotionBlur={0.85}
      keyframes={[
        { frame: 0, x: 0, y: 0, zoom: 0.96 },
        { frame: 90, x: -16, y: 0, zoom: 1.03 },
        { frame: 150, x: 12, y: 0, zoom: 1.09, rotateY: -2.0 },
        { frame: 230, x: 0, y: 0, zoom: 1.02, rotateY: 0 },
      ]}
    >
      <div style={{ ...stageBox, gap: 28 }}>
        <DepthLayer depth={0} style={{ width: "100%" }}>
          <div
            style={{
              ...crystalShell,
              width: "100%",
              height: 124,
              borderRadius: 999,
              position: "relative",
              display: "flex",
              alignItems: "center",
              padding: "0 14px",
            }}
          >
            {/* Sliding Active Thumb */}
            <div
              style={{
                ...(slideRight > 0.45 ? tileMint : crystalTile),
                position: "absolute",
                top: 14,
                bottom: 14,
                left: thumbX,
                width: 454,
                borderRadius: 999,
                boxShadow:
                  slideRight > 0.45
                    ? "0 16px 36px rgba(21,128,61,0.20), inset 0 2px 3px rgba(255,255,255,0.95)"
                    : "0 10px 24px rgba(15,58,36,0.08)",
              }}
            />

            <div
              style={{
                flex: 1,
                textAlign: "center",
                fontSize: 28,
                fontWeight: slideRight < 0.5 ? 800 : 700,
                color: slideRight < 0.5 ? "#0E261A" : "#7C8B83",
                zIndex: 2,
              }}
            >
              Nebak Arah
            </div>

            <div
              style={{
                flex: 1.08,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                fontSize: 28,
                fontWeight: 900,
                color: slideRight > 0.5 ? "#0E5A31" : "#7C8B83",
                zIndex: 2,
              }}
            >
              <span>Disiplin Saat Salah</span>
              {checkDraw > 0.02 && (
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M5 13l4 4L19 7"
                    stroke="#0E5A31"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray={30}
                    strokeDashoffset={30 * (1 - checkDraw)}
                  />
                </svg>
              )}
            </div>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.2}>
          <div
            style={{
              fontSize: 28,
              fontWeight: 800,
              color: "#4D6357",
              textAlign: "center",
              opacity: subPop,
              transform: `translateY(${(1 - subPop) * 14}px)`,
            }}
          >
            Yang Bikin Akun Bertahan
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* OUTRO: SCALVEX BLACK FADE-IN (50f, Opacity 0% -> 100%)                     */
/* -------------------------------------------------------------------------- */
export const S8Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const logoOpacity = easeStep(frame, 0, 26, "appleFluid");

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: "#000000",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Img
        src={staticFile("brands/scalvex/logo.png")}
        style={{ width: 720, height: "auto", opacity: logoOpacity }}
      />
    </div>
  );
};
