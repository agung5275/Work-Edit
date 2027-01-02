import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import {
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  Calendar,
  CheckCircle2,
  Clock,
  Landmark,
  MessageSquare,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { CameraParallaxBackdrop, CameraRig, DepthLayer } from "./CameraRig";
import {
  graphStagger,
  momentumStep,
  springStep,
  VirtualCursor,
  VoSyncedReveal,
} from "./MotionPrimitives";
import { STYLE_THEME } from "../theme";

const crystalShell: React.CSSProperties = {
  background:
    "linear-gradient(148deg, rgba(255, 255, 255, 0.97) 0%, rgba(235, 251, 242, 0.95) 60%, rgba(220, 247, 232, 0.95) 100%)",
  backdropFilter: "blur(24px) saturate(155%)",
  WebkitBackdropFilter: "blur(24px) saturate(155%)",
  borderRadius: 34,
  border: "2px solid rgba(255, 255, 255, 0.98)",
  boxShadow:
    "0 28px 64px rgba(17, 45, 32, 0.10), 0 8px 20px rgba(17, 45, 32, 0.05), inset 0 3px 5px #FFFFFF",
  position: "relative",
  overflow: "hidden",
};

const crystalWell: React.CSSProperties = {
  background: "rgba(229, 243, 235, 0.72)",
  borderRadius: 24,
  border: "1.5px solid rgba(255, 255, 255, 0.92)",
  boxShadow: "inset 0 2px 9px rgba(17, 45, 32, 0.06), 0 2px 0 rgba(255, 255, 255, 0.92)",
  overflow: "hidden",
};

const tileNeutral: React.CSSProperties = {
  background: "linear-gradient(180deg, #FFFFFF 0%, #F7FBF9 100%)",
  borderRadius: 24,
  border: "1.5px solid rgba(17, 45, 32, 0.07)",
  boxShadow: "0 14px 32px rgba(17, 45, 32, 0.07), inset 0 2px 2px #FFFFFF",
};

const tileMint: React.CSSProperties = {
  background: "linear-gradient(180deg, #EEFCF3 0%, #DCFCE7 100%)",
  borderRadius: 24,
  border: "1.5px solid rgba(34, 197, 94, 0.30)",
  boxShadow: "0 16px 34px rgba(15, 108, 58, 0.09), inset 0 2px 2px rgba(255, 255, 255, 0.95)",
};

const tileRose: React.CSSProperties = {
  background: "linear-gradient(180deg, #FFF2F3 0%, #FFE4E6 100%)",
  borderRadius: 24,
  border: "1.5px solid rgba(239, 68, 68, 0.28)",
  boxShadow: "0 16px 34px rgba(220, 38, 38, 0.09), inset 0 2px 2px rgba(255, 255, 255, 0.95)",
};

type CandleVol = { o: number; h: number; l: number; c: number; v: number };

// 16-candle SPX500 double-top rejection (S1 & S8)
const SPX_DOUBLE_TOP_16: CandleVol[] = [
  { o: 38, h: 48, l: 35, c: 45, v: 42 },
  { o: 45, h: 60, l: 43, c: 57, v: 55 },
  { o: 57, h: 70, l: 54, c: 66, v: 60 },
  { o: 66, h: 82, l: 64, c: 68, v: 70 },
  { o: 68, h: 72, l: 52, c: 54, v: 63 },
  { o: 54, h: 63, l: 49, c: 60, v: 44 },
  { o: 60, h: 76, l: 57, c: 72, v: 58 },
  { o: 72, h: 86, l: 70, c: 73, v: 74 },
  { o: 73, h: 75, l: 53, c: 56, v: 67 },
  { o: 56, h: 64, l: 51, c: 61, v: 47 },
  { o: 61, h: 65, l: 42, c: 44, v: 71 },
  { o: 44, h: 53, l: 39, c: 50, v: 54 },
  { o: 50, h: 56, l: 34, c: 37, v: 75 },
  { o: 37, h: 45, l: 31, c: 42, v: 57 },
  { o: 42, h: 47, l: 26, c: 30, v: 71 },
  { o: 30, h: 39, l: 23, c: 36, v: 62 },
];

// 16-candle SPX500 H4 swing around Pivot 7.265 (S5)
const SPX_SWING_H4_16: CandleVol[] = [
  { o: 28, h: 38, l: 24, c: 35, v: 40 },
  { o: 35, h: 46, l: 32, c: 42, v: 50 },
  { o: 42, h: 45, l: 34, c: 37, v: 46 },
  { o: 37, h: 52, l: 36, c: 49, v: 62 },
  { o: 49, h: 58, l: 46, c: 54, v: 56 },
  { o: 54, h: 60, l: 48, c: 50, v: 48 },
  { o: 50, h: 65, l: 49, c: 62, v: 68 },
  { o: 62, h: 72, l: 58, c: 60, v: 64 },
  { o: 60, h: 63, l: 47, c: 51, v: 59 },
  { o: 51, h: 56, l: 45, c: 53, v: 45 },
  { o: 53, h: 68, l: 52, c: 64, v: 70 },
  { o: 64, h: 74, l: 61, c: 66, v: 66 },
  { o: 66, h: 69, l: 54, c: 57, v: 55 },
  { o: 57, h: 63, l: 52, c: 61, v: 49 },
  { o: 61, h: 71, l: 59, c: 68, v: 64 },
  { o: 68, h: 76, l: 65, c: 73, v: 72 },
];

function renderCandlesWithVolume(
  candles: CandleVol[],
  startX: number,
  stepX: number,
  bodyW: number,
  plotTop: number,
  plotH: number,
  volTop: number,
  volH: number,
  frame: number,
  fps: number,
  startFrame: number,
  durationFrames: number,
  pulseLast = false,
) {
  const yOf = (v: number) => plotTop + plotH - (v / 100) * plotH;
  return candles.map((c, idx) => {
    const p = graphStagger(frame, startFrame, durationFrames, idx, candles.length, fps, "snapInOut");
    if (p <= 0.005) return null;
    const isUp = c.c >= c.o;
    const color = isUp ? "#15803D" : "#DC2626";
    const fill = isUp ? "#22C55E" : "#EF4444";
    const cx = startX + idx * stepX;
    const yHigh = yOf(c.h);
    const yLow = yOf(c.l);
    const yTop = yOf(Math.max(c.o, c.c));
    const yBot = yOf(Math.min(c.o, c.c));
    const midY = (yTop + yBot) / 2;
    const animH = Math.max(2.2, (yBot - yTop) * p);
    const animY = midY - animH / 2;
    const animHigh = midY - (midY - yHigh) * p;
    const animLow = midY + (yLow - midY) * p;
    const vBarH = Math.max(2, (c.v / 100) * volH * p);

    return (
      <g key={idx} opacity={Math.min(1, p * 1.4)}>
        <line
          x1={cx}
          y1={animHigh}
          x2={cx}
          y2={animLow}
          stroke={color}
          strokeWidth={1.4}
          strokeLinecap="round"
        />
        <rect
          x={cx - bodyW / 2}
          y={animY}
          width={bodyW}
          height={animH}
          rx={1.3}
          fill={fill}
          stroke={color}
          strokeWidth={0.65}
        />
        <rect
          x={cx - bodyW / 2}
          y={volTop + volH - vBarH}
          width={bodyW}
          height={vBarH}
          rx={1}
          fill={fill}
          opacity={0.38}
        />
        {pulseLast && idx === candles.length - 1 && p > 0.9 && (
          <circle
            cx={cx}
            cy={yOf(c.c)}
            r={3.5 + Math.sin(frame * 0.25) * 1.5}
            fill="none"
            stroke={color}
            strokeWidth={1.2}
            opacity={0.75}
          />
        )}
      </g>
    );
  });
}

/* =========================================================================
 * SCENE 1 (0ms – 5267ms): 3D Tilted Hero — SPX500 D1 Double-Top Rejection
 * ========================================================================= */
export const B2D08A: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerP = springStep(frame, 0, fps, STYLE_THEME.springs.snappy);
  const zoneP = momentumStep(frame, 38, 60, "whipInOut");

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.98, y: 10, curve: "snapInOut" },
        { frame: 85, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 172, zoom: 1.05, y: -6, curve: "snapInOut" },
      ]}
      drift={0}
      autoMotionBlur={0}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          top: 410,
          bottom: 390,
          left: 84,
          right: 84,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 22,
        }}
      >
        <DepthLayer depth={0.25}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 10,
                padding: "10px 20px",
                borderRadius: 999,
                background: "#DC2626",
                color: "#FFFFFF",
                fontWeight: 900,
                fontSize: 20,
                letterSpacing: "0.05em",
                boxShadow: "0 10px 24px rgba(220, 38, 38, 0.25)",
                transform: `scale(${0.92 + headerP * 0.08})`,
              }}
            >
              <AlertTriangle size={20} />
              SENIN 4 JAN • WALL STREET
            </div>
            <div
              style={{
                fontSize: 58,
                fontWeight: 900,
                color: "rgba(21, 128, 61, 0.24)",
                letterSpacing: "-0.03em",
                lineHeight: 1,
              }}
            >
              +16%
            </div>
          </div>
          <div
            style={{
              fontSize: 58,
              fontWeight: 900,
              color: STYLE_THEME.colors.primaryText,
              letterSpacing: "-0.03em",
              lineHeight: 1.05,
              marginTop: 10,
            }}
          >
            SINYAL BAHAYA S&amp;P 500
          </div>
        </DepthLayer>

        <DepthLayer depth={0.6}>
          <div style={{ perspective: 1100 }}>
            <div
              style={{
                ...crystalShell,
                padding: 22,
                transform: "rotateY(-4deg) rotateX(2deg)",
              }}
            >
              <div style={{ ...crystalWell, padding: "14px 12px" }}>
                <svg viewBox="0 0 212 118" style={{ width: "100%", height: 470, display: "block" }}>
                  {[
                    { y: 12, label: "7.400" },
                    { y: 38.7, label: "7.320" },
                    { y: 65.3, label: "7.240" },
                    { y: 92, label: "7.160" },
                  ].map((g, i) => (
                    <g key={i}>
                      <line
                        x1={4}
                        y1={g.y}
                        x2={172}
                        y2={g.y}
                        stroke="rgba(17,45,32,0.09)"
                        strokeWidth={0.7}
                        strokeDasharray="2.5 2.5"
                      />
                      <text x={176} y={g.y + 2.5} fontSize={7} fontWeight={800} fill="#52635A">
                        {g.label}
                      </text>
                    </g>
                  ))}

                  <g opacity={zoneP}>
                    <rect
                      x={4}
                      y={20}
                      width={168 * zoneP}
                      height={14.4}
                      fill="rgba(239,68,68,0.14)"
                      rx={2}
                    />
                    <line
                      x1={4}
                      y1={20}
                      x2={4 + 168 * zoneP}
                      y2={20}
                      stroke="#DC2626"
                      strokeWidth={0.9}
                      strokeDasharray="3 2"
                    />
                    <text x={8} y={28} fontSize={6.2} fontWeight={900} fill="#DC2626">
                      DOUBLE TOP 7.360
                    </text>
                  </g>

                  {renderCandlesWithVolume(
                    SPX_DOUBLE_TOP_16,
                    9.2,
                    10.5,
                    6.7,
                    12,
                    80,
                    98,
                    17,
                    frame,
                    fps,
                    4,
                    96,
                    true,
                  )}

                  <rect x={4} y={1} width={66} height={10} rx={3} fill="rgba(17,24,21,0.85)" />
                  <text x={37} y={8} textAnchor="middle" fontSize={5.8} fontWeight={800} fill="#FFFFFF">
                    SPX500 • D1
                  </text>
                </svg>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginTop: 14,
                  padding: "0 6px",
                }}
              >
                <span style={{ fontSize: 19, fontWeight: 800, color: "#991B1B" }}>
                  Rejection Zona 7.360
                </span>
                <span style={{ fontSize: 19, fontWeight: 800, color: "#0E5A31" }}>
                  Support: 7.180
                </span>
              </div>
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* =========================================================================
 * SCENE 2 (5267ms – 11067ms): Tug-of-War Duel (+16% Laba vs +HIKE? Fed)
 * ========================================================================= */
export const B2D08B: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 5267 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const barMintP = momentumStep(frame, 18, 52, "whipInOut");
  const barRoseP = momentumStep(frame, 88, 126, "whipInOut");
  const vsPop = springStep(frame, 36, fps, STYLE_THEME.springs.pop);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.98, y: 8, curve: "snapInOut" },
        { frame: 90, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 185, zoom: 1.05, y: -4, curve: "snapInOut" },
      ]}
      drift={0}
      autoMotionBlur={0}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          top: 410,
          bottom: 390,
          left: 84,
          right: 84,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 24,
        }}
      >
        <DepthLayer depth={0.25}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
            <div
              style={{
                padding: "9px 22px",
                borderRadius: 999,
                background: "#FECACA",
                color: "#991B1B",
                fontWeight: 900,
                fontSize: 21,
                letterSpacing: "0.06em",
              }}
            >
              WALL STREET TERBELAH
            </div>
            <div
              style={{
                fontSize: 54,
                fontWeight: 900,
                color: STYLE_THEME.colors.primaryText,
                letterSpacing: "-0.03em",
                textAlign: "center",
              }}
            >
              TARIK MENARIK PASAR
            </div>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.55}>
          <div style={{ display: "flex", gap: 18, position: "relative", alignItems: "stretch" }}>
            <div style={{ flex: 1 }}>
              <VoSyncedReveal triggerMs={5500} sceneStartMs={sceneStartMs} direction="left" distance={34}>
                <div
                  style={{
                    ...tileMint,
                    padding: 26,
                    height: 470,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                  }}
                >
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#0E5A31", fontSize: 20, fontWeight: 800 }}>
                      <TrendingUp size={22} />
                      TARGET LABA 2027
                    </div>
                    <div style={{ fontSize: 82, fontWeight: 900, color: "#15803D", lineHeight: 1.05, marginTop: 14 }}>
                      +16%
                    </div>
                  </div>

                  <div>
                    <div style={{ height: 14, borderRadius: 999, background: "rgba(21,128,61,0.16)", overflow: "hidden", marginBottom: 14 }}>
                      <div style={{ width: `${82 * barMintP}%`, height: "100%", borderRadius: 999, background: "linear-gradient(90deg, #22C55E, #15803D)" }} />
                    </div>
                    <div style={{ background: "rgba(255,255,255,0.78)", padding: "14px 16px", borderRadius: 16, fontSize: 20, fontWeight: 800, color: "#0E5A31", lineHeight: 1.35 }}>
                      EPS Konsensus Naik
                      <br />
                      Topang Valuasi
                    </div>
                  </div>
                </div>
              </VoSyncedReveal>
            </div>

            <div
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                transform: `translate(-50%, -50%) scale(${0.7 + vsPop * 0.3})`,
                width: 64,
                height: 64,
                borderRadius: 999,
                background: "#111815",
                color: "#FFFFFF",
                fontWeight: 900,
                fontSize: 22,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 10,
                boxShadow: "0 14px 28px rgba(17,45,32,0.22)",
                border: "3px solid #FFFFFF",
              }}
            >
              VS
            </div>

            <div style={{ flex: 1 }}>
              <VoSyncedReveal triggerMs={8200} sceneStartMs={sceneStartMs} direction="right" distance={34}>
                <div
                  style={{
                    ...tileRose,
                    padding: 26,
                    height: 470,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                  }}
                >
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#991B1B", fontSize: 20, fontWeight: 800 }}>
                      <ShieldAlert size={22} />
                      ANCAMAN THE FED
                    </div>
                    <div style={{ fontSize: 72, fontWeight: 900, color: "#DC2626", lineHeight: 1.05, marginTop: 14 }}>
                      +HIKE?
                    </div>
                  </div>

                  <div>
                    <div style={{ height: 14, borderRadius: 999, background: "rgba(220,38,38,0.16)", overflow: "hidden", marginBottom: 14 }}>
                      <div style={{ width: `${74 * barRoseP}%`, height: "100%", borderRadius: 999, background: "linear-gradient(90deg, #EF4444, #B91C1C)" }} />
                    </div>
                    <div style={{ background: "rgba(255,255,255,0.78)", padding: "14px 16px", borderRadius: 16, fontSize: 20, fontWeight: 800, color: "#991B1B", lineHeight: 1.35 }}>
                      Rapat 26–27 Jan
                      <br />
                      Bunga 4,25%+
                    </div>
                  </div>
                </div>
              </VoSyncedReveal>
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* =========================================================================
 * SCENE 3 (11067ms – 17500ms): Earnings Matrix — Bar EPS 2025–2027 (+16%)
 * ========================================================================= */
export const B2D08C: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 11067 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const bars = [
    { year: "2025", label: "+8%", pct: 48, color: "#86EFAC", text: "#0E5A31" },
    { year: "2026", label: "+11%", pct: 66, color: "#4ADE80", text: "#0E5A31" },
    { year: "2027 EST", label: "+16%", pct: 92, color: "#16A34A", text: "#FFFFFF" },
  ];

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.98, y: 10, curve: "snapInOut" },
        { frame: 104, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 207, zoom: 1.05, y: -5, curve: "snapInOut" },
      ]}
      drift={0}
      autoMotionBlur={0}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          top: 410,
          bottom: 390,
          left: 84,
          right: 84,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 24,
        }}
      >
        <DepthLayer depth={0.25}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 50, fontWeight: 900, color: STYLE_THEME.colors.primaryText, letterSpacing: "-0.03em" }}>
              Optimisme Laba +16%
            </div>
            <div
              style={{
                padding: "9px 20px",
                borderRadius: 999,
                background: "#BBF7D0",
                color: "#0E5A31",
                fontWeight: 900,
                fontSize: 22,
              }}
            >
              AMAN?
            </div>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.6}>
          <VoSyncedReveal triggerMs={11400} sceneStartMs={sceneStartMs} direction="up" distance={34}>
            <div style={{ ...crystalShell, padding: 28, display: "flex", flexDirection: "column", gap: 22 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 22, fontWeight: 800, color: "#0E5A31" }}>
                  <BarChart3 size={24} />
                  PROYEKSI PERTUMBUHAN EPS S&amp;P 500
                </div>
                <span style={{ fontSize: 20, fontWeight: 800, color: "#52635A" }}>2025 – 2027</span>
              </div>

              <div
                style={{
                  ...crystalWell,
                  height: 360,
                  padding: "28px 32px 0",
                  display: "flex",
                  alignItems: "flex-end",
                  gap: 28,
                }}
              >
                {bars.map((b, idx) => {
                  const p = graphStagger(frame, 14, 96, idx, bars.length, fps, "snapInOut");
                  return (
                    <div
                      key={b.year}
                      style={{
                        flex: 1,
                        height: `${Math.max(2, b.pct * p)}%`,
                        borderRadius: "20px 20px 0 0",
                        background: b.color,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "flex-start",
                        paddingTop: 18,
                        boxShadow: "0 -6px 20px rgba(17, 45, 32, 0.08)",
                      }}
                    >
                      <span style={{ fontSize: idx === 2 ? 38 : 30, fontWeight: 900, color: b.text, opacity: p > 0.25 ? 1 : 0 }}>
                        {b.label}
                      </span>
                      <span style={{ fontSize: 18, fontWeight: 800, color: b.text, opacity: p > 0.4 ? 0.88 : 0, marginTop: 4 }}>
                        {b.year}
                      </span>
                    </div>
                  );
                })}
              </div>

              <VoSyncedReveal triggerMs={14200} sceneStartMs={sceneStartMs} direction="up" distance={20}>
                <div
                  style={{
                    ...tileMint,
                    padding: "16px 22px",
                    borderRadius: 18,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span style={{ fontSize: 22, fontWeight: 800, color: "#52635A" }}>
                    2025 → 2027 EST
                  </span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 22, fontWeight: 900, color: "#0E5A31" }}>
                    <CheckCircle2 size={22} />
                    Forward P/E Terjaga
                  </span>
                </div>
              </VoSyncedReveal>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* =========================================================================
 * SCENE 4 (17500ms – 24067ms): Head Fake — Vertical Rate Ladder & FOMC 26 Jan
 * ========================================================================= */
export const B2D08D: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 17500 }) => {
  const frame = useCurrentFrame();

  const ladderP = momentumStep(frame, 18, 72, "whipInOut");

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.98, y: 8, curve: "snapInOut" },
        { frame: 105, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 211, zoom: 1.05, y: -5, curve: "snapInOut" },
      ]}
      drift={0}
      autoMotionBlur={0}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          top: 410,
          bottom: 390,
          left: 84,
          right: 84,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 24,
        }}
      >
        <DepthLayer depth={0.25}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "10px 22px", borderRadius: 999, background: "#DC2626", color: "#FFFFFF", fontWeight: 900, fontSize: 20, letterSpacing: "0.05em", alignSelf: "flex-start" }}>
            <Landmark size={20} />
            FAKTANYA • PERINGATAN BANK BESAR
          </div>
          <div style={{ fontSize: 52, fontWeight: 900, color: STYLE_THEME.colors.primaryText, letterSpacing: "-0.03em", marginTop: 10 }}>
            THE FED MASIH KERAS
          </div>
        </DepthLayer>

        <DepthLayer depth={0.6}>
          <div style={{ display: "flex", gap: 20, height: 470 }}>
            <div style={{ width: "42%" }}>
              <VoSyncedReveal triggerMs={18000} sceneStartMs={sceneStartMs} direction="left" distance={34}>
                <div
                  style={{
                    ...tileRose,
                    padding: 26,
                    height: 470,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div style={{ fontSize: 21, fontWeight: 900, color: "#991B1B", letterSpacing: "0.04em" }}>
                    RISIKO HIKE
                  </div>

                  <div
                    style={{
                      width: 64,
                      height: 270,
                      borderRadius: 999,
                      background: "rgba(220, 38, 38, 0.16)",
                      padding: 6,
                      display: "flex",
                      alignItems: "flex-end",
                    }}
                  >
                    <div
                      style={{
                        width: "100%",
                        height: `${Math.max(4, 74 * ladderP)}%`,
                        borderRadius: 999,
                        background: "linear-gradient(180deg, #EF4444, #B91C1C)",
                        boxShadow: "0 8px 20px rgba(220, 38, 38, 0.28)",
                      }}
                    />
                  </div>

                  <div style={{ fontSize: 40, fontWeight: 900, color: "#DC2626" }}>
                    4,25%+
                  </div>
                </div>
              </VoSyncedReveal>
            </div>

            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 20 }}>
              <VoSyncedReveal triggerMs={20600} sceneStartMs={sceneStartMs} direction="right" distance={30}>
                <div
                  style={{
                    ...tileNeutral,
                    padding: 28,
                    height: 225,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    gap: 10,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 20, fontWeight: 800, color: "#52635A" }}>
                    <Calendar size={22} />
                    RAPAT FOMC
                  </div>
                  <div style={{ fontSize: 46, fontWeight: 900, color: "#111815", letterSpacing: "-0.02em" }}>
                    26 – 27 JAN
                  </div>
                  <div style={{ fontSize: 19, fontWeight: 700, color: "#991B1B" }}>
                    Peluang Kenaikan Suku Bunga
                  </div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={22200} sceneStartMs={sceneStartMs} direction="right" distance={30}>
                <div
                  style={{
                    ...tileMint,
                    padding: 28,
                    height: 225,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    gap: 10,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 20, fontWeight: 800, color: "#0E5A31" }}>
                    <Clock size={22} />
                    TARGET BUNGA
                  </div>
                  <div style={{ fontSize: 42, fontWeight: 900, color: "#0E5A31", letterSpacing: "-0.02em" }}>
                    MASIH KETAT
                  </div>
                  <div style={{ fontSize: 19, fontWeight: 700, color: "#52635A" }}>
                    Likuiditas Wall Street Teruji
                  </div>
                </div>
              </VoSyncedReveal>
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* =========================================================================
 * SCENE 5 (24067ms – 26800ms): Katalis Hari Ini (PMI AS) — SPX500 H4 Swing
 * ========================================================================= */
export const B2D08E: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 24067 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pivotP = momentumStep(frame, 18, 42, "whipInOut");

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.98, y: 8, curve: "snapInOut" },
        { frame: 46, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 93, zoom: 1.05, y: -4, curve: "snapInOut" },
      ]}
      drift={0}
      autoMotionBlur={0}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          top: 410,
          bottom: 390,
          left: 84,
          right: 84,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 22,
        }}
      >
        <DepthLayer depth={0.25}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: STYLE_THEME.colors.primaryText, letterSpacing: "-0.03em" }}>
              Penentu Arah Hari Ini
            </div>
            <div
              style={{
                padding: "9px 22px",
                borderRadius: 999,
                background: "#15803D",
                color: "#FFFFFF",
                fontWeight: 900,
                fontSize: 22,
                letterSpacing: "0.05em",
              }}
            >
              PMI AS
            </div>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.6}>
          <VoSyncedReveal triggerMs={24200} sceneStartMs={sceneStartMs} direction="up" distance={30}>
            <div style={{ ...crystalShell, padding: 22 }}>
              <div style={{ ...crystalWell, padding: "14px 12px" }}>
                <svg viewBox="0 0 212 118" style={{ width: "100%", height: 470, display: "block" }}>
                  {[
                    { y: 12, label: "7.360" },
                    { y: 38.7, label: "7.300" },
                    { y: 65.3, label: "7.265" },
                    { y: 92, label: "7.200" },
                  ].map((g, i) => (
                    <g key={i}>
                      <line
                        x1={4}
                        y1={g.y}
                        x2={172}
                        y2={g.y}
                        stroke="rgba(17,45,32,0.09)"
                        strokeWidth={0.7}
                        strokeDasharray="2.5 2.5"
                      />
                      <text x={176} y={g.y + 2.5} fontSize={7} fontWeight={800} fill="#52635A">
                        {g.label}
                      </text>
                    </g>
                  ))}

                  <g opacity={pivotP}>
                    <rect
                      x={4}
                      y={47.2}
                      width={168 * pivotP}
                      height={12.8}
                      fill="rgba(22,163,74,0.14)"
                      rx={2}
                    />
                    <line
                      x1={4}
                      y1={47.2}
                      x2={4 + 168 * pivotP}
                      y2={47.2}
                      stroke="#15803D"
                      strokeWidth={0.9}
                      strokeDasharray="3 2"
                    />
                    <text x={8} y={55.2} fontSize={6.2} fontWeight={900} fill="#15803D">
                      PIVOT 7.265
                    </text>
                  </g>

                  {renderCandlesWithVolume(
                    SPX_SWING_H4_16,
                    9.2,
                    10.5,
                    6.7,
                    12,
                    80,
                    98,
                    17,
                    frame,
                    fps,
                    2,
                    58,
                    true,
                  )}

                  <rect x={4} y={1} width={66} height={10} rx={3} fill="rgba(17,24,21,0.85)" />
                  <text x={37} y={8} textAnchor="middle" fontSize={5.8} fontWeight={800} fill="#FFFFFF">
                    SPX500 • H4
                  </text>
                </svg>
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* =========================================================================
 * SCENE 6 (26800ms – 28767ms): Decision Tree Card — PMI < 50 vs PMI > 50
 * ========================================================================= */
export const B2D08F: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 26800 }) => {
  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.98, y: 8, curve: "snapInOut" },
        { frame: 36, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 73, zoom: 1.05, y: -4, curve: "snapInOut" },
      ]}
      drift={0}
      autoMotionBlur={0}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          top: 410,
          bottom: 390,
          left: 84,
          right: 84,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 24,
        }}
      >
        <DepthLayer depth={0.25}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: STYLE_THEME.colors.primaryText, letterSpacing: "-0.03em" }}>
              2 Skenario Pembukaan
            </div>
            <div
              style={{
                padding: "9px 20px",
                borderRadius: 999,
                background: "#BBF7D0",
                color: "#0E5A31",
                fontWeight: 900,
                fontSize: 21,
              }}
            >
              21:45 WIB
            </div>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.6}>
          <div style={{ ...crystalShell, padding: 26, display: "flex", flexDirection: "column", gap: 20 }}>
            <VoSyncedReveal triggerMs={26900} sceneStartMs={sceneStartMs} direction="left" distance={32}>
              <div
                style={{
                  ...tileMint,
                  padding: "28px 26px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 16,
                }}
              >
                <div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: "#0E5A31" }}>
                    JIKA PMI AS &lt; 50,0
                  </div>
                  <div style={{ fontSize: 34, fontWeight: 900, color: "#111815", marginTop: 4 }}>
                    Tekanan Bunga Mereda
                  </div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: "#52635A", marginTop: 6 }}>
                    Target uji: 7.350+
                  </div>
                </div>
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "14px 22px",
                    borderRadius: 999,
                    background: "#15803D",
                    color: "#FFFFFF",
                    fontSize: 22,
                    fontWeight: 900,
                    whiteSpace: "nowrap",
                  }}
                >
                  NAIK 7.350+ <TrendingUp size={22} />
                </div>
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal triggerMs={27500} sceneStartMs={sceneStartMs} direction="right" distance={32}>
              <div
                style={{
                  ...tileRose,
                  padding: "28px 26px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 16,
                }}
              >
                <div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: "#991B1B" }}>
                    JIKA PMI AS &gt; 50,0
                  </div>
                  <div style={{ fontSize: 34, fontWeight: 900, color: "#111815", marginTop: 4 }}>
                    The Fed Makin Keras
                  </div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: "#52635A", marginTop: 6 }}>
                    Target uji: 7.180
                  </div>
                </div>
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "14px 22px",
                    borderRadius: 999,
                    background: "#DC2626",
                    color: "#FFFFFF",
                    fontSize: 22,
                    fontWeight: 900,
                    whiteSpace: "nowrap",
                  }}
                >
                  TURUN 7.180 <TrendingDown size={22} />
                </div>
              </div>
            </VoSyncedReveal>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* =========================================================================
 * SCENE 7 (28767ms – 33467ms): Live Sentiment Poll Terminal (54% vs 46%)
 * ========================================================================= */
export const B2D08G: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 28767 }) => {
  const frame = useCurrentFrame();

  const barP = momentumStep(frame, 14, 62, "whipInOut");

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.98, y: 8, curve: "snapInOut" },
        { frame: 78, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 155, zoom: 1.05, y: -4, curve: "snapInOut" },
      ]}
      drift={0}
      autoMotionBlur={0}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          top: 410,
          bottom: 390,
          left: 84,
          right: 84,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 24,
        }}
      >
        <DepthLayer depth={0.25}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: STYLE_THEME.colors.primaryText, letterSpacing: "-0.03em" }}>
              Pilih Tim Lu Hari Ini!
            </div>
            <div
              style={{
                padding: "9px 20px",
                borderRadius: 999,
                background: "#FECACA",
                color: "#991B1B",
                fontWeight: 900,
                fontSize: 21,
              }}
            >
              1.420 VOTE
            </div>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.6}>
          <VoSyncedReveal triggerMs={29000} sceneStartMs={sceneStartMs} direction="up" distance={32}>
            <div style={{ ...crystalShell, padding: 28, display: "flex", flexDirection: "column", gap: 24 }}>
              <div
                style={{
                  display: "flex",
                  height: 92,
                  borderRadius: 24,
                  overflow: "hidden",
                  fontSize: 26,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  background: "rgba(229, 243, 235, 0.72)",
                }}
              >
                <div
                  style={{
                    width: `${54 * barP}%`,
                    background: "linear-gradient(90deg, #16A34A, #15803D)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                  }}
                >
                  {barP > 0.35 ? "SAHAM NAIK 54%" : ""}
                </div>
                <div
                  style={{
                    width: `${46 * barP}%`,
                    background: "linear-gradient(90deg, #EF4444, #DC2626)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                  }}
                >
                  {barP > 0.35 ? "WASPADA FED 46%" : ""}
                </div>
              </div>

              <VoSyncedReveal triggerMs={30200} sceneStartMs={sceneStartMs} direction="up" distance={22}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
                  <div style={{ ...tileMint, padding: "22px 18px", textAlign: "center" }}>
                    <div style={{ fontSize: 26, fontWeight: 900, color: "#0E5A31" }}>Laba +16% Kuat</div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: "#52635A", marginTop: 6 }}>
                      Optimis Reli Berlanjut
                    </div>
                  </div>
                  <div style={{ ...tileRose, padding: "22px 18px", textAlign: "center" }}>
                    <div style={{ fontSize: 26, fontWeight: 900, color: "#991B1B" }}>Hike 26 Jan Mengintai</div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: "#52635A", marginTop: 6 }}>
                      Waspada Volatilitas
                    </div>
                  </div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={32000} sceneStartMs={sceneStartMs} direction="up" distance={18}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 10,
                    fontSize: 24,
                    fontWeight: 800,
                    color: "#0E5A31",
                    paddingTop: 6,
                  }}
                >
                  <MessageSquare size={24} />
                  Tulis pilihan lu di komentar!
                </div>
              </VoSyncedReveal>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* =========================================================================
 * SCENE 8 (33467ms – 38567ms): iPhone 9:19.5 @dupoinjkt2 + Follow CTA
 * ========================================================================= */
export const B2D08H: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 33467 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const clickPulse = springStep(frame, 68, fps, STYLE_THEME.springs.pop);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.98, y: 10, curve: "snapInOut" },
        { frame: 85, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 169, zoom: 1.05, y: -4, curve: "snapInOut" },
      ]}
      drift={0}
      autoMotionBlur={0}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          top: 400,
          bottom: 350,
          left: 84,
          right: 84,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <VoSyncedReveal triggerMs={33600} sceneStartMs={sceneStartMs} direction="up" distance={36}>
          <div
            style={{
              width: 500,
              aspectRatio: "9 / 19.5",
              borderRadius: 56,
              background: "#111815",
              padding: 14,
              boxShadow: "0 36px 80px rgba(17, 45, 32, 0.24)",
              position: "relative",
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                borderRadius: 44,
                background: "linear-gradient(180deg, #F7FCF9 0%, #E6F8EE 100%)",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                padding: "20px 22px 24px",
              }}
            >
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 16, fontWeight: 800, color: "#111815" }}>
                  <span>09:41</span>
                  <div style={{ width: 118, height: 28, borderRadius: 99, background: "#111815" }} />
                  <span>5G • 98%</span>
                </div>

                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 22 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div
                      style={{
                        width: 54,
                        height: 54,
                        borderRadius: 16,
                        background: "linear-gradient(135deg, #22C55E, #0E5A31)",
                        color: "#FFF",
                        fontWeight: 900,
                        fontSize: 22,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      D2
                    </div>
                    <div>
                      <div style={{ fontSize: 22, fontWeight: 900, color: "#111815" }}>@dupoinjkt2</div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: "#0E5A31" }}>Dupoin Jakarta 2</div>
                    </div>
                  </div>
                  <div
                    style={{
                      padding: "6px 14px",
                      borderRadius: 999,
                      background: "#BBF7D0",
                      color: "#0E5A31",
                      fontSize: 14,
                      fontWeight: 900,
                    }}
                  >
                    LIVE
                  </div>
                </div>
              </div>

              <div
                style={{
                  background: "#FEE2E2",
                  border: "1.5px solid rgba(220, 38, 38, 0.28)",
                  borderRadius: 14,
                  padding: "10px 14px",
                  fontSize: 16,
                  fontWeight: 900,
                  color: "#991B1B",
                  textAlign: "center",
                }}
              >
                ALERT: RAPAT FOMC 26–27 JAN
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div style={{ ...tileRose, padding: 14, borderRadius: 16 }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#991B1B" }}>LABA 2027</div>
                  <div style={{ fontSize: 26, fontWeight: 900, color: "#111815" }}>+16%</div>
                </div>
                <div style={{ ...tileMint, padding: 14, borderRadius: 16 }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#0E5A31" }}>FOMC</div>
                  <div style={{ fontSize: 26, fontWeight: 900, color: "#111815" }}>26 JAN</div>
                </div>
              </div>

              <div style={{ ...crystalWell, padding: "12px 10px", borderRadius: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15, fontWeight: 900, marginBottom: 6, padding: "0 4px" }}>
                  <span style={{ color: "#0E5A31" }}>SPX500 • D1</span>
                  <span style={{ color: "#111815" }}>7.265</span>
                </div>
                <svg viewBox="0 0 212 118" style={{ width: "100%", height: 150, display: "block" }}>
                  <line x1={4} y1={8} x2={208} y2={8} stroke="rgba(17,45,32,0.08)" strokeWidth={0.7} strokeDasharray="2.5 2.5" />
                  <line x1={4} y1={48} x2={208} y2={48} stroke="rgba(17,45,32,0.08)" strokeWidth={0.7} strokeDasharray="2.5 2.5" />
                  <line x1={4} y1={90} x2={208} y2={90} stroke="rgba(17,45,32,0.08)" strokeWidth={0.7} strokeDasharray="2.5 2.5" />
                  {renderCandlesWithVolume(
                    SPX_DOUBLE_TOP_16,
                    10.4,
                    12.75,
                    8.2,
                    10,
                    80,
                    98,
                    17,
                    frame,
                    fps,
                    6,
                    50,
                    true,
                  )}
                </svg>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 16,
                  fontWeight: 800,
                  background: "#FFFFFF",
                  padding: "10px 14px",
                  borderRadius: 12,
                  border: "1px solid rgba(17,45,32,0.08)",
                }}
              >
                <span style={{ color: "#0E5A31" }}>S1: 7.180</span>
                <span style={{ color: "#B91C1C" }}>R1: 7.360</span>
              </div>

              <div style={{ position: "relative" }}>
                <div
                  style={{
                    width: "100%",
                    padding: "16px 20px",
                    borderRadius: 18,
                    background: "linear-gradient(135deg, #16A34A, #0E5A31)",
                    color: "#FFF",
                    fontSize: 22,
                    fontWeight: 900,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 10,
                    transform: `scale(${1 - (clickPulse > 0 && clickPulse < 0.85 ? 0.04 : 0)})`,
                    boxShadow: "0 14px 30px rgba(21, 128, 61, 0.28)",
                  }}
                >
                  Follow Sekarang <ArrowUpRight size={24} />
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-around",
                  paddingTop: 10,
                  borderTop: "1px solid rgba(17,45,32,0.08)",
                  fontSize: 14,
                  fontWeight: 800,
                  color: "#52635A",
                }}
              >
                <span style={{ color: "#15803D" }}>Market</span>
                <span>Level</span>
                <span>News</span>
              </div>
            </div>

            <VirtualCursor
              fromX={380}
              fromY={920}
              toX={250}
              toY={860}
              startFrame={10}
              clickFrame={68}
            />
          </div>
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};
