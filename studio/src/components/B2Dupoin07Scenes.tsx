import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import {
  AlertTriangle,
  ArrowUpRight,
  BellRing,
  BookmarkCheck,
  Calendar,
  CheckCircle2,
  Clock,
  Flame,
  Landmark,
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

type Candle = { o: number; h: number; l: number; c: number; v: number };

// S1 & S8: 16-candle multi-swing whipsaw chart
const WHIPSAW_CANDLES: Candle[] = [
  { o: 48, h: 55, l: 42, c: 53, v: 36 },
  { o: 53, h: 59, l: 44, c: 46, v: 52 },
  { o: 46, h: 50, l: 38, c: 41, v: 43 },
  { o: 41, h: 68, l: 39, c: 64, v: 79 },
  { o: 64, h: 72, l: 32, c: 35, v: 86 },
  { o: 35, h: 56, l: 31, c: 51, v: 68 },
  { o: 51, h: 60, l: 26, c: 30, v: 84 },
  { o: 30, h: 73, l: 28, c: 69, v: 83 },
  { o: 69, h: 78, l: 46, c: 49, v: 72 },
  { o: 49, h: 62, l: 22, c: 27, v: 88 },
  { o: 27, h: 53, l: 24, c: 48, v: 75 },
  { o: 48, h: 64, l: 44, c: 60, v: 65 },
  { o: 60, h: 69, l: 37, c: 40, v: 77 },
  { o: 40, h: 58, l: 36, c: 54, v: 59 },
  { o: 54, h: 61, l: 45, c: 48, v: 47 },
  { o: 48, h: 59, l: 43, c: 56, v: 54 },
];

// S3: 16-candle tight range with false breakouts
const RANGE_CANDLES: Candle[] = [
  { o: 44, h: 54, l: 41, c: 50, v: 29 },
  { o: 50, h: 57, l: 45, c: 47, v: 25 },
  { o: 47, h: 52, l: 40, c: 43, v: 31 },
  { o: 43, h: 53, l: 40, c: 51, v: 27 },
  { o: 51, h: 56, l: 46, c: 48, v: 22 },
  { o: 48, h: 52, l: 39, c: 42, v: 32 },
  { o: 42, h: 54, l: 40, c: 50, v: 26 },
  { o: 50, h: 59, l: 47, c: 55, v: 30 },
  { o: 55, h: 58, l: 43, c: 45, v: 28 },
  { o: 45, h: 51, l: 38, c: 41, v: 24 },
  { o: 41, h: 53, l: 39, c: 49, v: 29 },
  { o: 49, h: 56, l: 44, c: 46, v: 23 },
  { o: 46, h: 52, l: 41, c: 48, v: 25 },
  { o: 48, h: 54, l: 42, c: 44, v: 27 },
  { o: 44, h: 53, l: 41, c: 50, v: 24 },
  { o: 50, h: 56, l: 45, c: 47, v: 26 },
];

// S6: 16-candle violent 2-way spike chart (SPX500 M15)
const SPIKE_CANDLES: Candle[] = [
  { o: 49, h: 54, l: 44, c: 52, v: 34 },
  { o: 52, h: 57, l: 46, c: 48, v: 40 },
  { o: 48, h: 53, l: 42, c: 45, v: 38 },
  { o: 45, h: 66, l: 43, c: 63, v: 74 },
  { o: 63, h: 71, l: 35, c: 38, v: 82 },
  { o: 38, h: 54, l: 33, c: 50, v: 64 },
  { o: 50, h: 58, l: 29, c: 33, v: 78 },
  { o: 33, h: 79, l: 31, c: 74, v: 92 },
  { o: 74, h: 84, l: 48, c: 51, v: 85 },
  { o: 51, h: 64, l: 21, c: 25, v: 94 },
  { o: 25, h: 55, l: 23, c: 51, v: 80 },
  { o: 51, h: 68, l: 47, c: 64, v: 70 },
  { o: 64, h: 72, l: 40, c: 44, v: 76 },
  { o: 44, h: 60, l: 38, c: 57, v: 62 },
  { o: 57, h: 65, l: 48, c: 51, v: 50 },
  { o: 51, h: 63, l: 46, c: 60, v: 58 },
];

function renderCandleWithVolume(
  candles: Candle[],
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
    const animH = Math.max(2.5, (yBot - yTop) * p);
    const animY = midY - animH / 2;
    const animHigh = midY - (midY - yHigh) * p;
    const animLow = midY + (yLow - midY) * p;

    const barH = Math.max(2, (c.v / 100) * volH * p);

    return (
      <g key={idx} opacity={Math.min(1, p * 1.4)}>
        <line
          x1={cx}
          y1={animHigh}
          x2={cx}
          y2={animLow}
          stroke={color}
          strokeWidth={1.6}
          strokeLinecap="round"
        />
        <rect
          x={cx - bodyW / 2}
          y={animY}
          width={bodyW}
          height={animH}
          rx={1.5}
          fill={fill}
          stroke={color}
          strokeWidth={0.8}
        />
        <rect
          x={cx - bodyW / 2}
          y={volTop + volH - barH}
          width={bodyW}
          height={barH}
          rx={1.2}
          fill={fill}
          opacity={0.38}
        />
        {pulseLast && idx === candles.length - 1 && p > 0.9 && (
          <circle
            cx={cx}
            cy={yOf(c.c)}
            r={4 + Math.sin(frame * 0.25) * 1.6}
            fill="none"
            stroke={color}
            strokeWidth={1.4}
            opacity={0.75}
          />
        )}
      </g>
    );
  });
}

/* =========================================================================
 * SCENE 1 (0ms – 6900ms): Asymmetric Split Hero — 4–8 JAN PEKAN GANAS + Whipsaw
 * ========================================================================= */
export const B2D07A: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const zoneP = momentumStep(frame, 18, 45, "snapInOut");

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.98, y: 10, curve: "snapInOut" },
        { frame: 110, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 207, zoom: 1.05, y: -6, curve: "snapInOut" },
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
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 10,
                padding: "10px 22px",
                borderRadius: 999,
                background: "rgba(254, 226, 226, 0.94)",
                border: "1.5px solid rgba(220, 38, 38, 0.35)",
                color: "#991B1B",
                fontWeight: 800,
                fontSize: 22,
                letterSpacing: "0.06em",
              }}
            >
              <AlertTriangle size={22} />
              MINGGU • 4–8 JANUARI 2027
            </div>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.5}>
          <div style={{ display: "flex", gap: 18, alignItems: "stretch" }}>
            <div
              style={{
                ...tileRose,
                width: "30%",
                padding: "28px 14px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                alignItems: "center",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  padding: "7px 14px",
                  borderRadius: 999,
                  background: "#DC2626",
                  color: "#FFF",
                  fontSize: 16,
                  fontWeight: 900,
                  letterSpacing: "0.06em",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <Flame size={16} /> ALERT
              </div>

              <div style={{ fontSize: 54, fontWeight: 900, color: "#B91C1C", lineHeight: 1.05 }}>
                4–8
                <br />
                JAN
              </div>

              <div style={{ fontSize: 22, fontWeight: 900, color: "#991B1B", lineHeight: 1.2 }}>
                PEKAN
                <br />
                GANAS
              </div>
            </div>

            <div style={{ ...crystalShell, flex: 1, padding: 18 }}>
              <div style={{ ...crystalWell, padding: "14px 12px", background: "rgba(255,255,255,0.88)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <span
                    style={{
                      padding: "5px 12px",
                      borderRadius: 8,
                      background: "rgba(17, 24, 21, 0.85)",
                      color: "#FFF",
                      fontSize: 14,
                      fontWeight: 800,
                    }}
                  >
                    XAU/USD • M15
                  </span>
                  <span style={{ fontSize: 15, fontWeight: 800, color: "#B91C1C" }}>WHIPSAW ZONE</span>
                </div>

                <svg viewBox="0 0 218 122" style={{ width: "100%", height: 390, display: "block" }}>
                  {[
                    { y: 12, label: "$3.640" },
                    { y: 52, label: "$3.560" },
                    { y: 92, label: "$3.490" },
                  ].map((g) => (
                    <g key={g.label}>
                      <line
                        x1={4}
                        y1={g.y}
                        x2={174}
                        y2={g.y}
                        stroke="rgba(17,45,32,0.10)"
                        strokeWidth={0.8}
                        strokeDasharray="3 3"
                      />
                      <text x={178} y={g.y + 3} fontSize={7.5} fontWeight={800} fill="#52635A">
                        {g.label}
                      </text>
                    </g>
                  ))}

                  <rect
                    x={4}
                    y={28}
                    width={170 * zoneP}
                    height={46}
                    fill="rgba(239,68,68,0.10)"
                    rx={3}
                  />
                  <line
                    x1={4}
                    y1={28}
                    x2={4 + 170 * zoneP}
                    y2={28}
                    stroke="#DC2626"
                    strokeWidth={0.9}
                    strokeDasharray="3 2"
                  />

                  {renderCandleWithVolume(
                    WHIPSAW_CANDLES,
                    10,
                    10.4,
                    6.6,
                    10,
                    82,
                    98,
                    20,
                    frame,
                    fps,
                    8,
                    78,
                    true,
                  )}
                </svg>
              </div>
            </div>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.3}>
          <VoSyncedReveal triggerMs={2460} direction="up" distance={20}>
            <div
              style={{
                ...tileNeutral,
                padding: "16px 24px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span style={{ fontSize: 22, fontWeight: 800, color: "#111815" }}>
                Risiko Lonjakan Likuiditas Awal Tahun
              </span>
              <span style={{ fontSize: 20, fontWeight: 900, color: "#DC2626" }}>EXTREME</span>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* =========================================================================
 * SCENE 2 (6900ms – 11550ms): Radar Volatilitas — Trig Gauge 88% RISK + 3 Nodes
 * ========================================================================= */
export const B2D07B: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const gaugeP = momentumStep(frame, 8, 56, "whipInOut");

  const cx = 160;
  const cy = 128;
  const r = 84;
  const startDeg = 135;
  const sweepDeg = 270;
  const currentDeg = startDeg + sweepDeg * 0.88 * gaugeP;

  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const arcStart = {
    x: cx + r * Math.cos(toRad(startDeg)),
    y: cy + r * Math.sin(toRad(startDeg)),
  };
  const bgEnd = {
    x: cx + r * Math.cos(toRad(startDeg + sweepDeg)),
    y: cy + r * Math.sin(toRad(startDeg + sweepDeg)),
  };
  const fgEnd = {
    x: cx + r * Math.cos(toRad(currentDeg)),
    y: cy + r * Math.sin(toRad(currentDeg)),
  };
  const needleTip = {
    x: cx + (r - 18) * Math.cos(toRad(currentDeg)),
    y: cy + (r - 18) * Math.sin(toRad(currentDeg)),
  };
  const fgLargeArc = sweepDeg * 0.88 * gaugeP > 180 ? 1 : 0;

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.98, y: 10, curve: "snapInOut" },
        { frame: 70, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 140, zoom: 1.05, y: -4, curve: "snapInOut" },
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
          <div style={{ textAlign: "center" }}>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "10px 24px",
                borderRadius: 999,
                background: "#FEE2E2",
                border: "1.5px solid rgba(220,38,38,0.28)",
                color: "#991B1B",
                fontSize: 22,
                fontWeight: 900,
                letterSpacing: "0.05em",
              }}
            >
              <BellRing size={22} /> RADAR VOLATILITAS
            </span>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.5}>
          <VoSyncedReveal triggerMs={7020} sceneStartMs={sceneStartMs} direction="up" distance={30}>
            <div style={{ ...crystalShell, padding: "28px 26px", display: "flex", flexDirection: "column", gap: 22 }}>
              <svg viewBox="0 0 320 226" style={{ width: "100%", height: 340, display: "block", margin: "0 auto" }}>
                <path
                  d={`M ${arcStart.x} ${arcStart.y} A ${r} ${r} 0 1 1 ${bgEnd.x} ${bgEnd.y}`}
                  fill="none"
                  stroke="rgba(17,45,32,0.10)"
                  strokeWidth={22}
                  strokeLinecap="round"
                />
                {gaugeP > 0.01 && (
                  <path
                    d={`M ${arcStart.x} ${arcStart.y} A ${r} ${r} 0 ${fgLargeArc} 1 ${fgEnd.x} ${fgEnd.y}`}
                    fill="none"
                    stroke="#DC2626"
                    strokeWidth={22}
                    strokeLinecap="round"
                  />
                )}
                <line
                  x1={cx}
                  y1={cy}
                  x2={needleTip.x}
                  y2={needleTip.y}
                  stroke="#111815"
                  strokeWidth={6}
                  strokeLinecap="round"
                />
                <circle cx={cx} cy={cy} r={11} fill="#111815" />
                {gaugeP > 0.9 && (
                  <circle
                    cx={fgEnd.x}
                    cy={fgEnd.y}
                    r={12 + Math.sin(frame * 0.25) * 4}
                    fill="none"
                    stroke="#DC2626"
                    strokeWidth={2.5}
                    opacity={0.7}
                  />
                )}
                <text x={cx} y={206} textAnchor="middle" fontSize={32} fontWeight={900} fill="#DC2626">
                  {Math.round(88 * gaugeP)}% RISK
                </text>
              </svg>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
                <VoSyncedReveal triggerMs={7900} sceneStartMs={sceneStartMs} direction="up" distance={20}>
                  <div style={{ ...tileNeutral, padding: "18px 12px", textAlign: "center" }}>
                    <div style={{ fontSize: 18, fontWeight: 800, color: "#52635A" }}>4 JAN</div>
                    <div style={{ fontSize: 28, fontWeight: 900, color: "#0E5A31", marginTop: 4 }}>PMI</div>
                  </div>
                </VoSyncedReveal>
                <VoSyncedReveal triggerMs={9360} sceneStartMs={sceneStartMs} direction="up" distance={20}>
                  <div style={{ ...tileMint, padding: "18px 12px", textAlign: "center" }}>
                    <div style={{ fontSize: 18, fontWeight: 800, color: "#52635A" }}>6 JAN</div>
                    <div style={{ fontSize: 28, fontWeight: 900, color: "#B91C1C", marginTop: 4 }}>FOMC</div>
                  </div>
                </VoSyncedReveal>
                <VoSyncedReveal triggerMs={10180} sceneStartMs={sceneStartMs} direction="up" distance={20}>
                  <div style={{ ...tileRose, padding: "18px 12px", textAlign: "center" }}>
                    <div style={{ fontSize: 18, fontWeight: 800, color: "#991B1B" }}>8 JAN</div>
                    <div style={{ fontSize: 28, fontWeight: 900, color: "#DC2626", marginTop: 4 }}>NFP</div>
                  </div>
                </VoSyncedReveal>
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* =========================================================================
 * SCENE 3 (11550ms – 15700ms): Asumsi Publik — Dikira Awal Tahun Sepi + Range Chart
 * ========================================================================= */
export const B2D07C: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const bandP = momentumStep(frame, 14, 42, "snapInOut");

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.98, y: 10, curve: "snapInOut" },
        { frame: 62, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 124, zoom: 1.05, y: -4, curve: "snapInOut" },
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
        <DepthLayer depth={0.3}>
          <VoSyncedReveal triggerMs={11660} sceneStartMs={sceneStartMs} direction="up" distance={26}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontSize: 42, fontWeight: 900, color: "#111815", letterSpacing: "-0.02em" }}>
                Dikira Awal Tahun Sepi
              </div>
              <span
                style={{
                  padding: "10px 20px",
                  borderRadius: 999,
                  background: "#DCFCE7",
                  border: "1.5px solid rgba(34,197,94,0.3)",
                  color: "#0E5A31",
                  fontSize: 20,
                  fontWeight: 900,
                }}
              >
                TENANG?
              </span>
            </div>
          </VoSyncedReveal>
        </DepthLayer>

        <DepthLayer depth={0.55}>
          <VoSyncedReveal triggerMs={12480} sceneStartMs={sceneStartMs} direction="up" distance={30}>
            <div style={{ ...crystalShell, padding: 22 }}>
              <div style={{ ...crystalWell, padding: "16px 14px", background: "rgba(255,255,255,0.88)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <span
                    style={{
                      padding: "6px 14px",
                      borderRadius: 8,
                      background: "rgba(17,24,21,0.82)",
                      color: "#FFF",
                      fontSize: 15,
                      fontWeight: 800,
                    }}
                  >
                    RANGE SEMPIT
                  </span>
                  <span style={{ fontSize: 16, fontWeight: 800, color: "#52635A" }}>FALSE BREAKOUT</span>
                </div>

                <svg viewBox="0 0 218 122" style={{ width: "100%", height: 390, display: "block" }}>
                  {[
                    { y: 12, label: "$3.600" },
                    { y: 39, label: "$3.585" },
                    { y: 65, label: "$3.570" },
                    { y: 92, label: "$3.555" },
                  ].map((g) => (
                    <g key={g.label}>
                      <line
                        x1={4}
                        y1={g.y}
                        x2={174}
                        y2={g.y}
                        stroke="rgba(17,45,32,0.10)"
                        strokeWidth={0.8}
                        strokeDasharray="3 3"
                      />
                      <text x={178} y={g.y + 3} fontSize={7.5} fontWeight={800} fill="#52635A">
                        {g.label}
                      </text>
                    </g>
                  ))}

                  <rect
                    x={4}
                    y={41}
                    width={170 * bandP}
                    height={22}
                    fill="rgba(34,197,94,0.09)"
                    rx={3}
                  />

                  {renderCandleWithVolume(
                    RANGE_CANDLES,
                    10,
                    10.4,
                    6.6,
                    10,
                    82,
                    98,
                    20,
                    frame,
                    fps,
                    6,
                    60,
                    false,
                  )}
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
 * SCENE 4 (15700ms – 17600ms): Head Fake — FAKTANYA • 3 BOM WAKTU (3D Stacked Cards)
 * ========================================================================= */
export const B2D07D: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.98, y: 10, curve: "snapInOut" },
        { frame: 29, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 57, zoom: 1.05, y: -4, curve: "snapInOut" },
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
          <VoSyncedReveal triggerMs={15820} sceneStartMs={sceneStartMs} direction="up" distance={24}>
            <div>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "12px 26px",
                  borderRadius: 999,
                  background: "#DC2626",
                  color: "#FFF",
                  fontSize: 24,
                  fontWeight: 900,
                  letterSpacing: "0.05em",
                  boxShadow: "0 12px 28px rgba(220,38,38,0.28)",
                }}
              >
                <Flame size={24} /> FAKTANYA • 3 BOM WAKTU
              </span>
            </div>
          </VoSyncedReveal>
        </DepthLayer>

        <DepthLayer depth={0.55}>
          <div style={{ display: "flex", flexDirection: "column", gap: 18, perspective: 900 }}>
            <VoSyncedReveal triggerMs={16000} sceneStartMs={sceneStartMs} direction="left" distance={36}>
              <div
                style={{
                  ...tileNeutral,
                  padding: "26px 28px",
                  transform: "rotateY(4deg)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <div style={{ fontSize: 19, fontWeight: 800, color: "#0E5A31" }}>SENIN 4 JAN</div>
                  <div style={{ fontSize: 32, fontWeight: 900, color: "#111815", marginTop: 4 }}>
                    PMI AS & Tiongkok
                  </div>
                </div>
                <span
                  style={{
                    padding: "8px 18px",
                    borderRadius: 999,
                    background: "#BBF7D0",
                    color: "#0E5A31",
                    fontSize: 19,
                    fontWeight: 900,
                  }}
                >
                  MED
                </span>
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal triggerMs={16600} sceneStartMs={sceneStartMs} direction="right" distance={36}>
              <div
                style={{
                  ...tileMint,
                  padding: "26px 28px",
                  transform: "rotateY(-4deg)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <div style={{ fontSize: 19, fontWeight: 800, color: "#0E5A31" }}>RABU 6 JAN</div>
                  <div style={{ fontSize: 32, fontWeight: 900, color: "#111815", marginTop: 4 }}>
                    Risalah FOMC The Fed
                  </div>
                </div>
                <span
                  style={{
                    padding: "8px 18px",
                    borderRadius: 999,
                    background: "#FECACA",
                    color: "#991B1B",
                    fontSize: 19,
                    fontWeight: 900,
                  }}
                >
                  HIGH
                </span>
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal triggerMs={17040} sceneStartMs={sceneStartMs} direction="left" distance={36}>
              <div
                style={{
                  ...tileRose,
                  padding: "26px 28px",
                  transform: "rotateY(4deg)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <div style={{ fontSize: 19, fontWeight: 800, color: "#991B1B" }}>JUMAT 8 JAN</div>
                  <div style={{ fontSize: 32, fontWeight: 900, color: "#111815", marginTop: 4 }}>
                    US Non-Farm Payrolls
                  </div>
                </div>
                <span
                  style={{
                    padding: "8px 18px",
                    borderRadius: 999,
                    background: "#DC2626",
                    color: "#FFF",
                    fontSize: 19,
                    fontWeight: 900,
                  }}
                >
                  EXTREME
                </span>
              </div>
            </VoSyncedReveal>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* =========================================================================
 * SCENE 5 (17600ms – 23000ms): Economic Release Terminal — PMI + Risalah The Fed
 * ========================================================================= */
export const B2D07E: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const chinaP = momentumStep(frame, 14, 48, "whipInOut");
  const usP = momentumStep(frame, 26, 62, "whipInOut");

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.98, y: 10, curve: "snapInOut" },
        { frame: 81, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 162, zoom: 1.05, y: -5, curve: "snapInOut" },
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
          <VoSyncedReveal triggerMs={17720} sceneStartMs={sceneStartMs} direction="up" distance={24}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontSize: 42, fontWeight: 900, color: "#111815" }}>Pembuka Senin: PMI</div>
              <span
                style={{
                  padding: "10px 20px",
                  borderRadius: 999,
                  background: "#15803D",
                  color: "#FFF",
                  fontSize: 20,
                  fontWeight: 900,
                }}
              >
                4 JAN
              </span>
            </div>
          </VoSyncedReveal>
        </DepthLayer>

        <DepthLayer depth={0.5}>
          <div style={{ ...crystalShell, padding: 24, display: "flex", flexDirection: "column", gap: 18 }}>
            <VoSyncedReveal triggerMs={18300} sceneStartMs={sceneStartMs} direction="up" distance={24}>
              <div style={{ ...tileMint, padding: "22px 24px", display: "flex", flexDirection: "column", gap: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 25, fontWeight: 900, color: "#111815" }}>CHINA CAIXIN PMI</span>
                  <span style={{ fontSize: 20, fontWeight: 900, color: "#0E5A31", display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <Clock size={18} /> PAGI WIB
                  </span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20, fontWeight: 700, color: "#52635A" }}>
                  <span>Ekspansi &gt; 50,0</span>
                  <span>Dampak: Emas & AUD</span>
                </div>
                <div style={{ height: 12, borderRadius: 99, background: "rgba(17,45,32,0.10)" }}>
                  <div
                    style={{
                      width: `${68 * chinaP}%`,
                      height: "100%",
                      borderRadius: 99,
                      background: "linear-gradient(90deg, #22C55E, #15803D)",
                    }}
                  />
                </div>
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal triggerMs={18980} sceneStartMs={sceneStartMs} direction="up" distance={24}>
              <div style={{ ...tileRose, padding: "22px 24px", display: "flex", flexDirection: "column", gap: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 25, fontWeight: 900, color: "#111815" }}>US S&amp;P GLOBAL PMI</span>
                  <span style={{ fontSize: 20, fontWeight: 900, color: "#B91C1C", display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <Clock size={18} /> 21:45 WIB
                  </span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20, fontWeight: 700, color: "#52635A" }}>
                  <span>Patokan Dolar AS</span>
                  <span>Dampak: XAU &amp; S&amp;P 500</span>
                </div>
                <div style={{ height: 12, borderRadius: 99, background: "rgba(17,45,32,0.10)" }}>
                  <div
                    style={{
                      width: `${82 * usP}%`,
                      height: "100%",
                      borderRadius: 99,
                      background: "linear-gradient(90deg, #F87171, #DC2626)",
                    }}
                  />
                </div>
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal triggerMs={20600} sceneStartMs={sceneStartMs} direction="up" distance={24}>
              <div
                style={{
                  ...tileNeutral,
                  padding: "20px 24px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <Landmark size={28} color="#B91C1C" />
                  <div>
                    <div style={{ fontSize: 22, fontWeight: 900, color: "#111815" }}>Risalah The Fed Rabu</div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: "#52635A" }}>Arah Suku Bunga 2027</div>
                  </div>
                </div>
                <span
                  style={{
                    padding: "8px 16px",
                    borderRadius: 999,
                    background: "#FEE2E2",
                    color: "#991B1B",
                    fontSize: 18,
                    fontWeight: 900,
                  }}
                >
                  6 JAN
                </span>
              </div>
            </VoSyncedReveal>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* =========================================================================
 * SCENE 6 (23000ms – 29000ms): Klimaks FOMC & NFP — SPX500 M15 Violent 2-Way Spike
 * ========================================================================= */
export const B2D07F: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const spikeZoneP = momentumStep(frame, 18, 52, "snapInOut");

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.98, y: 10, curve: "snapInOut" },
        { frame: 90, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 180, zoom: 1.05, y: -6, curve: "snapInOut" },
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
          <VoSyncedReveal triggerMs={23060} sceneStartMs={sceneStartMs} direction="up" distance={24}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontSize: 44, fontWeight: 900, color: "#111815" }}>Efek FOMC &amp; NFP</div>
              <span
                style={{
                  padding: "10px 22px",
                  borderRadius: 999,
                  background: "#DC2626",
                  color: "#FFF",
                  fontSize: 20,
                  fontWeight: 900,
                }}
              >
                6 &amp; 8 JAN
              </span>
            </div>
          </VoSyncedReveal>
        </DepthLayer>

        <DepthLayer depth={0.55}>
          <VoSyncedReveal triggerMs={24920} sceneStartMs={sceneStartMs} direction="up" distance={30}>
            <div style={{ ...crystalShell, padding: 22 }}>
              <div style={{ ...crystalWell, padding: "16px 14px", background: "rgba(255,255,255,0.88)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <span
                    style={{
                      padding: "6px 14px",
                      borderRadius: 8,
                      background: "rgba(17,24,21,0.85)",
                      color: "#FFF",
                      fontSize: 15,
                      fontWeight: 800,
                    }}
                  >
                    SPX500 • M15
                  </span>
                  <span style={{ fontSize: 16, fontWeight: 900, color: "#15803D", display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <TrendingUp size={18} /> SPIKE 2 ARAH
                  </span>
                </div>

                <svg viewBox="0 0 218 122" style={{ width: "100%", height: 390, display: "block" }}>
                  {[
                    { y: 12, label: "7.380" },
                    { y: 39, label: "7.300" },
                    { y: 65, label: "7.220" },
                    { y: 92, label: "7.140" },
                  ].map((g) => (
                    <g key={g.label}>
                      <line
                        x1={4}
                        y1={g.y}
                        x2={174}
                        y2={g.y}
                        stroke="rgba(17,45,32,0.10)"
                        strokeWidth={0.8}
                        strokeDasharray="3 3"
                      />
                      <text x={178} y={g.y + 3} fontSize={7.5} fontWeight={800} fill="#52635A">
                        {g.label}
                      </text>
                    </g>
                  ))}

                  <rect
                    x={4}
                    y={24}
                    width={170 * spikeZoneP}
                    height={52}
                    fill="rgba(22,163,74,0.10)"
                    rx={3}
                  />
                  <line
                    x1={4}
                    y1={24}
                    x2={4 + 170 * spikeZoneP}
                    y2={24}
                    stroke="#15803D"
                    strokeWidth={0.9}
                    strokeDasharray="3 2"
                  />

                  {renderCandleWithVolume(
                    SPIKE_CANDLES,
                    10,
                    10.4,
                    6.6,
                    10,
                    82,
                    98,
                    20,
                    frame,
                    fps,
                    8,
                    80,
                    true,
                  )}
                </svg>
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>

        <DepthLayer depth={0.3}>
          <VoSyncedReveal triggerMs={27220} sceneStartMs={sceneStartMs} direction="up" distance={22}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div style={{ ...tileMint, padding: "16px 20px", textAlign: "center" }}>
                <div style={{ fontSize: 17, fontWeight: 800, color: "#0E5A31" }}>EMAS (XAU/USD)</div>
                <div style={{ fontSize: 23, fontWeight: 900, color: "#111815", marginTop: 2 }}>MELEDAK 2 ARAH</div>
              </div>
              <div style={{ ...tileRose, padding: "16px 20px", textAlign: "center" }}>
                <div style={{ fontSize: 17, fontWeight: 800, color: "#991B1B" }}>INDEKS SAHAM</div>
                <div style={{ fontSize: 23, fontWeight: 900, color: "#111815", marginTop: 2 }}>SWING EKSTREM</div>
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* =========================================================================
 * SCENE 7 (29000ms – 33100ms): Action Bookmark Widget — ALARM JADWAL PEKAN 1
 * ========================================================================= */
export const B2D07G: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const clickPulse = springStep(frame, 68, fps, STYLE_THEME.springs.pop);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.98, y: 10, curve: "snapInOut" },
        { frame: 62, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 123, zoom: 1.05, y: -4, curve: "snapInOut" },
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
        <DepthLayer depth={0.5}>
          <VoSyncedReveal triggerMs={29040} sceneStartMs={sceneStartMs} direction="up" distance={30}>
            <div style={{ ...crystalShell, padding: 28, display: "flex", flexDirection: "column", gap: 18, position: "relative" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 26, fontWeight: 900, color: "#111815" }}>
                  <Calendar size={26} color="#0E5A31" /> ALARM JADWAL PEKAN 1
                </div>
                <span
                  style={{
                    padding: "8px 18px",
                    borderRadius: 999,
                    background: "#BBF7D0",
                    color: "#0E5A31",
                    fontSize: 18,
                    fontWeight: 900,
                  }}
                >
                  3 AKTIF
                </span>
              </div>

              <VoSyncedReveal triggerMs={29680} sceneStartMs={sceneStartMs} direction="up" distance={18}>
                <div
                  style={{
                    ...tileNeutral,
                    padding: "18px 22px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span style={{ fontSize: 24, fontWeight: 800, color: "#111815" }}>Sen 4 Jan • PMI</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 22, fontWeight: 900, color: "#15803D" }}>
                    <CheckCircle2 size={22} /> ON
                  </span>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={30100} sceneStartMs={sceneStartMs} direction="up" distance={18}>
                <div
                  style={{
                    ...tileNeutral,
                    padding: "18px 22px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span style={{ fontSize: 24, fontWeight: 800, color: "#111815" }}>Rab 6 Jan • FOMC</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 22, fontWeight: 900, color: "#B91C1C" }}>
                    <CheckCircle2 size={22} /> ON
                  </span>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={30900} sceneStartMs={sceneStartMs} direction="up" distance={18}>
                <div
                  style={{
                    ...tileRose,
                    padding: "18px 22px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span style={{ fontSize: 24, fontWeight: 800, color: "#111815" }}>Jum 8 Jan • NFP</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 22, fontWeight: 900, color: "#DC2626" }}>
                    <CheckCircle2 size={22} /> ON
                  </span>
                </div>
              </VoSyncedReveal>

              <div
                style={{
                  width: "100%",
                  padding: "22px 24px",
                  borderRadius: 22,
                  background: "linear-gradient(135deg, #16A34A, #0E5A31)",
                  color: "#FFF",
                  fontSize: 25,
                  fontWeight: 900,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 12,
                  transform: `scale(${1 - (clickPulse > 0 && clickPulse < 0.85 ? 0.04 : 0)})`,
                  boxShadow: "0 16px 32px rgba(21, 128, 61, 0.28)",
                }}
              >
                <BookmarkCheck size={26} /> SIMPAN JADWAL NEWS
              </div>

              <VirtualCursor
                fromX={720}
                fromY={560}
                toX={440}
                toY={470}
                startFrame={14}
                clickFrame={68}
              />
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* =========================================================================
 * SCENE 8 (33100ms – 38200ms): iPhone 9:19.5 @dupoinjkt2 CTA
 * ========================================================================= */
export const B2D07H: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const clickPulse = springStep(frame, 65, fps, STYLE_THEME.springs.pop);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.98, y: 10, curve: "snapInOut" },
        { frame: 76, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 153, zoom: 1.05, y: -4, curve: "snapInOut" },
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
        <VoSyncedReveal triggerMs={33448} sceneStartMs={sceneStartMs} direction="up" distance={34}>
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
                padding: "18px 20px 22px",
              }}
            >
              <div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    fontSize: 16,
                    fontWeight: 800,
                    color: "#111815",
                  }}
                >
                  <span>09:41</span>
                  <div style={{ width: 118, height: 28, borderRadius: 99, background: "#111815" }} />
                  <span>5G • 98%</span>
                </div>

                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 20 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div
                      style={{
                        width: 52,
                        height: 52,
                        borderRadius: 16,
                        background: "linear-gradient(135deg, #22C55E, #0E5A31)",
                        color: "#FFF",
                        fontWeight: 900,
                        fontSize: 20,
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
                  <span
                    style={{
                      padding: "6px 12px",
                      borderRadius: 999,
                      background: "#BBF7D0",
                      color: "#0E5A31",
                      fontSize: 14,
                      fontWeight: 900,
                    }}
                  >
                    LIVE
                  </span>
                </div>
              </div>

              <div
                style={{
                  background: "#FEE2E2",
                  border: "1.5px solid rgba(220,38,38,0.25)",
                  borderRadius: 14,
                  padding: "10px 14px",
                  fontSize: 15,
                  fontWeight: 900,
                  color: "#991B1B",
                  textAlign: "center",
                }}
              >
                ALERT: MINGGU NEWS PADAT 4–8 JAN
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div style={{ ...tileRose, padding: "12px 14px", borderRadius: 16 }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#991B1B" }}>RABU 6 JAN</div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: "#111815" }}>FOMC</div>
                </div>
                <div style={{ ...tileMint, padding: "12px 14px", borderRadius: 16 }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#0E5A31" }}>JUMAT 8 JAN</div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: "#111815" }}>NFP AS</div>
                </div>
              </div>

              <div style={{ ...crystalWell, padding: "10px 10px", borderRadius: 18 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 15,
                    fontWeight: 900,
                    marginBottom: 4,
                  }}
                >
                  <span style={{ color: "#0E5A31" }}>XAU/USD • M15</span>
                  <span style={{ color: "#111815" }}>$3.560</span>
                </div>
                <svg viewBox="0 0 180 86" style={{ width: "100%", height: 150, display: "block" }}>
                  {renderCandleWithVolume(
                    WHIPSAW_CANDLES,
                    8,
                    10.8,
                    6.8,
                    6,
                    58,
                    68,
                    14,
                    frame,
                    fps,
                    6,
                    40,
                    true,
                  )}
                </svg>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 15,
                  fontWeight: 800,
                  background: "#FFF",
                  padding: "10px 14px",
                  borderRadius: 12,
                  border: "1px solid rgba(17,45,32,0.08)",
                }}
              >
                <span style={{ color: "#0E5A31" }}>PMI: 4 JAN</span>
                <span style={{ color: "#B91C1C" }}>NFP: 8 JAN</span>
              </div>

              <div
                style={{
                  width: "100%",
                  padding: "16px 18px",
                  borderRadius: 18,
                  background: "linear-gradient(135deg, #16A34A, #0E5A31)",
                  color: "#FFF",
                  fontSize: 21,
                  fontWeight: 900,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  transform: `scale(${1 - (clickPulse > 0 && clickPulse < 0.85 ? 0.04 : 0)})`,
                  boxShadow: "0 14px 30px rgba(21, 128, 61, 0.28)",
                }}
              >
                Follow Sekarang <ArrowUpRight size={22} />
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-around",
                  paddingTop: 8,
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
              toY={840}
              startFrame={10}
              clickFrame={65}
            />
          </div>
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};
