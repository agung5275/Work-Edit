import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Calendar,
  Flame,
  Landmark,
  MessageCircle,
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

type Candle = { o: number; h: number; l: number; c: number; v: number };

// S1 & S6: 16-candle organic multi-swing rejection-drop toward $3.500
const S1_CANDLES: Candle[] = [
  { o: 52, h: 60, l: 48, c: 58, v: 42 },
  { o: 58, h: 68, l: 55, c: 66, v: 55 },
  { o: 66, h: 77, l: 63, c: 74, v: 68 },
  { o: 74, h: 82, l: 61, c: 64, v: 78 },
  { o: 64, h: 67, l: 51, c: 54, v: 62 },
  { o: 54, h: 61, l: 52, c: 59, v: 46 },
  { o: 59, h: 65, l: 56, c: 61, v: 38 },
  { o: 61, h: 63, l: 46, c: 48, v: 72 },
  { o: 48, h: 52, l: 43, c: 50, v: 40 },
  { o: 50, h: 52, l: 35, c: 37, v: 82 },
  { o: 37, h: 44, l: 33, c: 42, v: 56 },
  { o: 42, h: 47, l: 38, c: 44, v: 37 },
  { o: 44, h: 46, l: 25, c: 28, v: 86 },
  { o: 28, h: 35, l: 23, c: 32, v: 65 },
  { o: 32, h: 38, l: 20, c: 24, v: 76 },
  { o: 24, h: 36, l: 22, c: 33, v: 60 },
];

// S3 & S8: 16-candle organic multi-swing breakout toward $3.700
const S3_CANDLES: Candle[] = [
  { o: 36, h: 44, l: 33, c: 34, v: 38 },
  { o: 34, h: 39, l: 27, c: 29, v: 48 },
  { o: 29, h: 35, l: 28, c: 33, v: 41 },
  { o: 33, h: 48, l: 31, c: 45, v: 64 },
  { o: 45, h: 53, l: 42, c: 50, v: 57 },
  { o: 50, h: 54, l: 36, c: 38, v: 60 },
  { o: 38, h: 43, l: 35, c: 40, v: 34 },
  { o: 40, h: 47, l: 39, c: 44, v: 39 },
  { o: 44, h: 60, l: 42, c: 58, v: 73 },
  { o: 58, h: 66, l: 52, c: 54, v: 51 },
  { o: 54, h: 57, l: 48, c: 51, v: 40 },
  { o: 51, h: 68, l: 49, c: 66, v: 77 },
  { o: 66, h: 73, l: 59, c: 62, v: 53 },
  { o: 62, h: 67, l: 58, c: 64, v: 42 },
  { o: 64, h: 79, l: 62, c: 76, v: 82 },
  { o: 76, h: 85, l: 72, c: 81, v: 75 },
];

function renderCandleList(
  candles: Candle[],
  startX: number,
  stepX: number,
  bodyW: number,
  plotTop: number,
  plotH: number,
  frame: number,
  fps: number,
  startFrame: number,
  durationFrames: number,
  pulseLast = false,
  volTop = 0,
  volH = 0,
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
    const vh = volH > 0 ? (c.v / 100) * volH * p : 0;

    return (
      <g key={idx} opacity={Math.min(1, p * 1.4)}>
        <line
          x1={cx}
          y1={animHigh}
          x2={cx}
          y2={animLow}
          stroke={color}
          strokeWidth={1.45}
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
          strokeWidth={0.75}
        />
        {volH > 0 && (
          <rect
            x={cx - bodyW / 2}
            y={volTop + volH - vh}
            width={bodyW}
            height={Math.max(1.5, vh)}
            rx={1}
            fill={fill}
            opacity={0.38}
          />
        )}
        {pulseLast && idx === candles.length - 1 && p > 0.9 && (
          <circle
            cx={cx}
            cy={yOf(c.c)}
            r={3.5 + Math.sin(frame * 0.25) * 1.4}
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
 * SCENE 1 (0ms – 7367ms): Borderless Hero $5B + XAU/USD H4 Rejection-Drop
 * ========================================================================= */
export const B2D06A: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const heroPop = springStep(frame, 4, fps, STYLE_THEME.springs.snappy);
  const badgeSlide = momentumStep(frame, 8, 28, "whipInOut");
  const sweepPulse = springStep(frame, 108, fps, STYLE_THEME.springs.pop);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.98, y: 10, curve: "snapInOut" },
        { frame: 110, zoom: 1.02, y: 0, curve: "snapInOut" },
        { frame: 221, zoom: 1.05, y: -6, curve: "snapInOut" },
      ]}
      drift={0}
      autoMotionBlur={0}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          top: 410,
          bottom: 380,
          left: 84,
          right: 84,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 26,
        }}
      >
        <DepthLayer depth={0.22}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  alignSelf: "flex-start",
                  padding: "10px 22px",
                  borderRadius: 999,
                  background: "#DC2626",
                  color: "#FFFFFF",
                  fontWeight: 900,
                  fontSize: 22,
                  letterSpacing: "0.05em",
                  boxShadow: "0 12px 26px rgba(220, 38, 38, 0.25)",
                  transform: `translateY(${(1 - badgeSlide) * 16}px) scale(${0.92 + badgeSlide * 0.08})`,
                }}
              >
                <Flame size={22} />
                DANA ASING +$5 MILIAR
              </div>
              <div
                style={{
                  fontSize: 60,
                  fontWeight: 900,
                  color: STYLE_THEME.colors.primaryText,
                  letterSpacing: "-0.03em",
                  lineHeight: 1.06,
                  transform: `scale(${0.94 + heroPop * 0.06})`,
                  transformOrigin: "left center",
                }}
              >
                Kok Rawan Dibanting?
              </div>
            </div>

            <div
              style={{
                fontSize: 118,
                fontWeight: 900,
                color: "rgba(21, 128, 61, 0.16)",
                lineHeight: 0.85,
                letterSpacing: "-0.04em",
                transform: `scale(${0.9 + heroPop * 0.1})`,
              }}
            >
              $5B
            </div>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.55}>
          <VoSyncedReveal triggerMs={1700} sceneStartMs={0} direction="up" distance={34}>
            <div
              style={{
                ...crystalWell,
                background: "rgba(255, 255, 255, 0.86)",
                boxShadow: "0 24px 54px rgba(17, 45, 32, 0.10), inset 0 2px 3px #FFFFFF",
                padding: "22px 18px",
              }}
            >
              <svg viewBox="0 0 212 118" style={{ width: "100%", height: 500, display: "block" }}>
                {[
                  { y: 12.0, label: "$3.640" },
                  { y: 38.7, label: "$3.595" },
                  { y: 65.3, label: "$3.550" },
                  { y: 92.0, label: "$3.500" },
                ].map((g) => (
                  <g key={g.label}>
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

                <rect
                  x={4}
                  y={71.2}
                  width={168}
                  height={14.4}
                  fill={`rgba(239, 68, 68, ${0.08 + 0.1 * sweepPulse})`}
                  rx={2}
                />
                <line
                  x1={4}
                  y1={71.2}
                  x2={172}
                  y2={71.2}
                  stroke="#DC2626"
                  strokeWidth={0.95}
                  strokeDasharray="3 2"
                />
                <text x={8} y={79.6} fontSize={6.2} fontWeight={900} fill="#DC2626" opacity={0.4 + 0.6 * sweepPulse}>
                  TARGET SWEEP $3.500
                </text>

                {renderCandleList(S1_CANDLES, 9.2, 10.5, 6.7, 12, 80, frame, fps, 18, 120, true, 97, 18)}

                <rect x={4} y={1} width={66} height={10} rx={3} fill="rgba(17,24,21,0.84)" />
                <text x={37} y={8} textAnchor="middle" fontSize={5.8} fontWeight={800} fill="#FFF">
                  XAU/USD • H4
                </text>
              </svg>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* =========================================================================
 * SCENE 2 (7367ms – 12200ms): Institutional +$5,0B vs Tekanan -$100 & SL Cluster
 * ========================================================================= */
export const B2D06B: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const barInP = momentumStep(frame, 18, 62, "whipInOut");
  const barOutP = momentumStep(frame, 36, 86, "snapInOut");
  const slPulse = springStep(frame, 78, fps, STYLE_THEME.springs.pop);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.98, y: 8, curve: "snapInOut" },
        { frame: 75, zoom: 1.02, y: 0, curve: "snapInOut" },
        { frame: 150, zoom: 1.05, y: -6, curve: "snapInOut" },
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
        <DepthLayer depth={0.2}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div
              style={{
                padding: "10px 22px",
                borderRadius: 999,
                background: "#BBF7D0",
                color: "#0E5A31",
                fontSize: 22,
                fontWeight: 900,
                letterSpacing: "0.04em",
              }}
            >
              DILEMA JANUARI 2027
            </div>
            <div style={{ fontSize: 22, fontWeight: 900, color: "#B91C1C" }}>TIMING BEDA</div>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.5}>
          <VoSyncedReveal triggerMs={7600} sceneStartMs={sceneStartMs} direction="up" distance={30}>
            <div style={{ display: "flex", alignItems: "stretch", gap: 18 }}>
              <div style={{ ...tileMint, flex: 1, padding: "28px 24px", display: "flex", flexDirection: "column", gap: 14 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 20, fontWeight: 800, color: "#0E5A31" }}>INSTITUSI ASING</span>
                  <TrendingUp size={26} color="#15803D" />
                </div>
                <div style={{ fontSize: 64, fontWeight: 900, color: "#15803D", lineHeight: 1 }}>
                  +${(5.0 * barInP).toFixed(1).replace(".", ",")}B
                </div>
                <div style={{ fontSize: 22, fontWeight: 700, color: "#52635A" }}>Jadwal: 8–14 Jan</div>
                <div style={{ height: 14, borderRadius: 99, background: "rgba(21,128,61,0.14)", overflow: "hidden", marginTop: 6 }}>
                  <div
                    style={{
                      width: `${94 * barInP}%`,
                      height: "100%",
                      borderRadius: 99,
                      background: "linear-gradient(90deg, #22C55E, #15803D)",
                    }}
                  />
                </div>
              </div>

              <div style={{ ...tileRose, flex: 1, padding: "28px 24px", display: "flex", flexDirection: "column", gap: 14 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 20, fontWeight: 800, color: "#991B1B" }}>TEKANAN AWAL</span>
                  <TrendingDown size={26} color="#DC2626" />
                </div>
                <div style={{ fontSize: 64, fontWeight: 900, color: "#DC2626", lineHeight: 1 }}>
                  -${Math.round(100 * barOutP)}
                </div>
                <div style={{ fontSize: 22, fontWeight: 700, color: "#52635A" }}>Jendela: 4–7 Jan</div>
                <div style={{ height: 14, borderRadius: 99, background: "rgba(220,38,38,0.14)", overflow: "hidden", marginTop: 6 }}>
                  <div
                    style={{
                      width: `${86 * barOutP}%`,
                      height: "100%",
                      borderRadius: 99,
                      background: "linear-gradient(90deg, #F87171, #DC2626)",
                    }}
                  />
                </div>
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>

        <DepthLayer depth={0.7}>
          <VoSyncedReveal triggerMs={9600} sceneStartMs={sceneStartMs} direction="up" distance={22}>
            <div
              style={{
                ...crystalShell,
                padding: "24px 28px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <ShieldAlert size={26} color="#52635A" />
                <span style={{ fontSize: 26, fontWeight: 800, color: "#111815" }}>Posisi Ritel: Beli Awal</span>
              </div>
              <span
                style={{
                  fontSize: 26,
                  fontWeight: 900,
                  color: "#DC2626",
                  transform: `scale(${0.92 + slPulse * 0.08})`,
                }}
              >
                SL Cluster: $3.515
              </span>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* =========================================================================
 * SCENE 3 (12200ms – 17767ms): Asumsi Publik — 16-Candle Breakout ke $3.700
 * ========================================================================= */
export const B2D06C: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const targetGlow = springStep(frame, 92, fps, STYLE_THEME.springs.pop);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.98, y: 10, curve: "snapInOut" },
        { frame: 90, zoom: 1.02, y: 0, curve: "snapInOut" },
        { frame: 170, zoom: 1.05, y: -6, curve: "snapInOut" },
      ]}
      drift={0}
      autoMotionBlur={0}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          top: 410,
          bottom: 380,
          left: 84,
          right: 84,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 22,
        }}
      >
        <DepthLayer depth={0.22}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 44, fontWeight: 900, color: "#111815", letterSpacing: "-0.02em" }}>
              Dikira Langsung Terbang
            </div>
            <div
              style={{
                padding: "10px 22px",
                borderRadius: 999,
                background: "#BBF7D0",
                color: "#0E5A31",
                fontSize: 22,
                fontWeight: 900,
              }}
            >
              SENIN?
            </div>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.55}>
          <VoSyncedReveal triggerMs={12500} sceneStartMs={sceneStartMs} direction="up" distance={34}>
            <div style={{ ...crystalShell, padding: 24 }}>
              <div style={{ ...crystalWell, padding: "18px 14px" }}>
                <svg viewBox="0 0 212 118" style={{ width: "100%", height: 500, display: "block" }}>
                  {[
                    { y: 12.0, label: "$3.700" },
                    { y: 38.7, label: "$3.650" },
                    { y: 65.3, label: "$3.600" },
                    { y: 92.0, label: "$3.550" },
                  ].map((g) => (
                    <g key={g.label}>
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

                  <rect
                    x={4}
                    y={18.4}
                    width={168}
                    height={12.8}
                    fill={`rgba(34, 197, 94, ${0.08 + 0.1 * targetGlow})`}
                    rx={2}
                  />
                  <line
                    x1={4}
                    y1={18.4}
                    x2={172}
                    y2={18.4}
                    stroke="#15803D"
                    strokeWidth={0.95}
                    strokeDasharray="3 2"
                  />
                  <text x={8} y={26.4} fontSize={6.2} fontWeight={900} fill="#15803D" opacity={0.4 + 0.6 * targetGlow}>
                    EKSPEKTASI $3.700
                  </text>

                  {renderCandleList(S3_CANDLES, 9.2, 10.5, 6.7, 12, 80, frame, fps, 14, 118, true, 97, 18)}

                  <rect x={4} y={1} width={66} height={10} rx={3} fill="rgba(17,24,21,0.84)" />
                  <text x={37} y={8} textAnchor="middle" fontSize={5.8} fontWeight={800} fill="#FFF">
                    XAU/USD • H4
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
 * SCENE 4 (17767ms – 24133ms): Head Fake — Zoomed Macro Calendar 8–14 JAN + Bars
 * ========================================================================= */
export const B2D06D: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const bannerPop = springStep(frame, 88, fps, STYLE_THEME.springs.pop);
  const goldmanP = momentumStep(frame, 48, 118, "whipInOut");
  const citiP = momentumStep(frame, 66, 136, "snapInOut");

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.98, y: 10, curve: "snapInOut" },
        { frame: 95, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 190, zoom: 1.05, y: -6, curve: "snapInOut" },
      ]}
      drift={0}
      autoMotionBlur={0}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          top: 400,
          bottom: 370,
          left: 84,
          right: 84,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 22,
        }}
      >
        <DepthLayer depth={0.22}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "10px 22px",
                borderRadius: 999,
                background: "#DC2626",
                color: "#FFFFFF",
                fontSize: 22,
                fontWeight: 900,
                letterSpacing: "0.04em",
              }}
            >
              <Calendar size={22} />
              FAKTANYA • JADWAL ASLI
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: "#52635A" }}>JAN 2027</div>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.55}>
          <VoSyncedReveal triggerMs={18000} sceneStartMs={sceneStartMs} direction="up" distance={34}>
            <div style={{ ...crystalShell, padding: 26, display: "flex", flexDirection: "column", gap: 22 }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 10, textAlign: "center" }}>
                {[1, 2, 3, 4, 5, 6, 7].map((day) => {
                  const isAlert = day === 4;
                  return (
                    <div
                      key={day}
                      style={{
                        padding: "16px 0",
                        borderRadius: 14,
                        background: isAlert ? "#FEE2E2" : "#F1F5F9",
                        color: isAlert ? "#B91C1C" : "#111815",
                        fontSize: 26,
                        fontWeight: 900,
                        border: isAlert ? "1.5px solid rgba(220,38,38,0.28)" : "1px solid rgba(17,45,32,0.06)",
                      }}
                    >
                      {day}
                    </div>
                  );
                })}

                <div
                  style={{
                    gridColumn: "span 7",
                    padding: "20px 18px",
                    borderRadius: 18,
                    background: "linear-gradient(90deg, #16A34A, #0E5A31)",
                    color: "#FFFFFF",
                    fontSize: 28,
                    fontWeight: 900,
                    letterSpacing: "0.02em",
                    boxShadow: "0 14px 30px rgba(21, 128, 61, 0.25)",
                    transform: `scale(${0.92 + bannerPop * 0.08})`,
                  }}
                >
                  8 – 14 JAN • REBALANCING MASUK
                </div>
              </div>

              <div style={{ ...crystalWell, padding: 24, display: "flex", flexDirection: "column", gap: 18 }}>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, fontWeight: 800, marginBottom: 10 }}>
                    <span style={{ color: "#111815" }}>Goldman Sachs</span>
                    <span style={{ color: "#15803D", fontWeight: 900 }}>
                      ${(3.8 * goldmanP).toFixed(1).replace(".", ",")} Miliar
                    </span>
                  </div>
                  <div style={{ height: 22, borderRadius: 99, background: "#E2E8F0", overflow: "hidden" }}>
                    <div
                      style={{
                        width: `${74 * goldmanP}%`,
                        height: "100%",
                        borderRadius: 99,
                        background: "linear-gradient(90deg, #4ADE80, #22C55E)",
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, fontWeight: 800, marginBottom: 10 }}>
                    <span style={{ color: "#111815" }}>Citigroup</span>
                    <span style={{ color: "#0E5A31", fontWeight: 900 }}>
                      ${(5.0 * citiP).toFixed(1).replace(".", ",")} Miliar
                    </span>
                  </div>
                  <div style={{ height: 22, borderRadius: 99, background: "#E2E8F0", overflow: "hidden" }}>
                    <div
                      style={{
                        width: `${96 * citiP}%`,
                        height: "100%",
                        borderRadius: 99,
                        background: "linear-gradient(90deg, #22C55E, #15803D)",
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* =========================================================================
 * SCENE 5 (24133ms – 29100ms): Macro Pressure Terminal — Trig Gauge 4,25%
 * ========================================================================= */
export const B2D06E: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const gaugeP = momentumStep(frame, 14, 78, "whipInOut");
  const targetPct = 0.78;
  const startAngle = (210 * Math.PI) / 180;
  const totalSweep = (240 * Math.PI) / 180;
  const curAngle = startAngle - totalSweep * (targetPct * gaugeP);
  const cx = 60;
  const cy = 56;
  const r = 38;
  const startX = cx + r * Math.cos(startAngle);
  const startY = cy - r * Math.sin(startAngle);
  const endAngle = startAngle - totalSweep * targetPct * gaugeP;
  const endX = cx + r * Math.cos(endAngle);
  const endY = cy - r * Math.sin(endAngle);
  const bgEndAngle = startAngle - totalSweep;
  const bgEndX = cx + r * Math.cos(bgEndAngle);
  const bgEndY = cy - r * Math.sin(bgEndAngle);
  const largeArc = totalSweep * targetPct * gaugeP > Math.PI ? 1 : 0;
  const needleLen = 28;
  const nx = cx + needleLen * Math.cos(curAngle);
  const ny = cy - needleLen * Math.sin(curAngle);

  const fedVal = (4.25 * gaugeP).toFixed(2).replace(".", ",");
  const tilePop = springStep(frame, 48, fps, STYLE_THEME.springs.snappy);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.98, y: 10, curve: "snapInOut" },
        { frame: 75, zoom: 1.02, y: 0, curve: "snapInOut" },
        { frame: 150, zoom: 1.05, y: -5, curve: "snapInOut" },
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
        <DepthLayer depth={0.2}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12 }}>
            <Landmark size={30} color="#B91C1C" />
            <div style={{ fontSize: 34, fontWeight: 900, color: "#B91C1C", letterSpacing: "0.02em" }}>
              PENGHALANG SEBELUM 8 JAN
            </div>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.55}>
          <VoSyncedReveal triggerMs={24400} sceneStartMs={sceneStartMs} direction="up" distance={32}>
            <div style={{ ...crystalShell, padding: 28, display: "flex", flexDirection: "column", gap: 24, alignItems: "center" }}>
              <svg viewBox="0 0 120 96" style={{ width: 420, height: 320, display: "block" }}>
                <path
                  d={`M ${startX.toFixed(1)} ${startY.toFixed(1)} A ${r} ${r} 0 1 1 ${bgEndX.toFixed(1)} ${bgEndY.toFixed(1)}`}
                  fill="none"
                  stroke="rgba(17,45,32,0.10)"
                  strokeWidth={10}
                  strokeLinecap="round"
                />
                {gaugeP > 0.01 && (
                  <path
                    d={`M ${startX.toFixed(1)} ${startY.toFixed(1)} A ${r} ${r} 0 ${largeArc} 1 ${endX.toFixed(1)} ${endY.toFixed(1)}`}
                    fill="none"
                    stroke="#DC2626"
                    strokeWidth={10}
                    strokeLinecap="round"
                  />
                )}
                <line
                  x1={cx}
                  y1={cy}
                  x2={nx}
                  y2={ny}
                  stroke="#111815"
                  strokeWidth={3}
                  strokeLinecap="round"
                />
                <circle cx={cx} cy={cy} r={5} fill="#111815" />
                <text x={cx} y={84} textAnchor="middle" fontSize={15} fontWeight={900} fill="#DC2626">
                  {fedVal}%
                </text>
              </svg>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: 14,
                  width: "100%",
                  transform: `translateY(${(1 - tilePop) * 14}px)`,
                  opacity: Math.min(1, tilePop * 1.4),
                }}
              >
                <div style={{ ...tileRose, padding: "18px 12px", textAlign: "center" }}>
                  <div style={{ fontSize: 18, fontWeight: 800, color: "#991B1B" }}>THE FED</div>
                  <div style={{ fontSize: 32, fontWeight: 900, color: "#111815", marginTop: 4 }}>4,25%</div>
                </div>
                <div style={{ ...tileNeutral, padding: "18px 12px", textAlign: "center" }}>
                  <div style={{ fontSize: 18, fontWeight: 800, color: "#52635A" }}>DXY</div>
                  <div style={{ fontSize: 32, fontWeight: 900, color: "#111815", marginTop: 4 }}>106,20</div>
                </div>
                <div style={{ ...tileNeutral, padding: "18px 12px", textAlign: "center" }}>
                  <div style={{ fontSize: 18, fontWeight: 800, color: "#52635A" }}>US10Y</div>
                  <div style={{ fontSize: 32, fontWeight: 900, color: "#111815", marginTop: 4 }}>5,03%</div>
                </div>
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* =========================================================================
 * SCENE 6 (29100ms – 32700ms): Peta Level Emas + ZONA BELI $3.500–$3.550
 * ========================================================================= */
export const B2D06F: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const zoneReveal = springStep(frame, 42, fps, STYLE_THEME.springs.pop);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.98, y: 10, curve: "snapInOut" },
        { frame: 58, zoom: 1.02, y: 0, curve: "snapInOut" },
        { frame: 112, zoom: 1.05, y: -6, curve: "snapInOut" },
      ]}
      drift={0}
      autoMotionBlur={0}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          top: 410,
          bottom: 380,
          left: 84,
          right: 84,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 22,
        }}
      >
        <DepthLayer depth={0.22}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: "#111815", letterSpacing: "-0.02em" }}>
              Peta Level Emas
            </div>
            <div
              style={{
                padding: "10px 22px",
                borderRadius: 999,
                background: "#FECACA",
                color: "#991B1B",
                fontSize: 22,
                fontWeight: 900,
              }}
            >
              UJI SUPPORT
            </div>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.55}>
          <VoSyncedReveal triggerMs={29200} sceneStartMs={sceneStartMs} direction="up" distance={34}>
            <div style={{ ...crystalShell, padding: 24 }}>
              <div style={{ ...crystalWell, padding: "18px 14px" }}>
                <svg viewBox="0 0 212 118" style={{ width: "100%", height: 500, display: "block" }}>
                  {[
                    { y: 12.0, label: "$3.640" },
                    { y: 38.7, label: "$3.605" },
                    { y: 65.3, label: "$3.550" },
                    { y: 92.0, label: "$3.500" },
                  ].map((g) => (
                    <g key={g.label}>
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

                  <rect
                    x={4}
                    y={72.8}
                    width={168}
                    height={14.4}
                    fill={`rgba(34, 197, 94, ${0.08 + 0.14 * zoneReveal})`}
                    rx={2}
                  />
                  <line
                    x1={4}
                    y1={72.8}
                    x2={172}
                    y2={72.8}
                    stroke="#15803D"
                    strokeWidth={0.95}
                    strokeDasharray="3 2"
                  />
                  <text x={8} y={81.2} fontSize={6.2} fontWeight={900} fill="#15803D" opacity={0.4 + 0.6 * zoneReveal}>
                    ZONA BELI $3.500–$3.550
                  </text>

                  {renderCandleList(S1_CANDLES, 9.2, 10.5, 6.7, 12, 80, frame, fps, 6, 74, true, 97, 18)}

                  <rect x={4} y={1} width={66} height={10} rx={3} fill="rgba(17,24,21,0.84)" />
                  <text x={37} y={8} textAnchor="middle" fontSize={5.8} fontWeight={800} fill="#FFF">
                    XAU/USD • H4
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
 * SCENE 7 (32700ms – 38067ms): Community Poll Card (1.280 VOTE)
 * ========================================================================= */
export const B2D06G: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const optAP = momentumStep(frame, 24, 88, "whipInOut");
  const optBP = momentumStep(frame, 48, 112, "snapInOut");
  const voteCount = Math.round(1280 * optBP);
  const footPop = springStep(frame, 108, fps, STYLE_THEME.springs.pop);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.98, y: 10, curve: "snapInOut" },
        { frame: 85, zoom: 1.02, y: 0, curve: "snapInOut" },
        { frame: 165, zoom: 1.05, y: -6, curve: "snapInOut" },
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
        <DepthLayer depth={0.22}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: "#111815", letterSpacing: "-0.02em" }}>
              Menurut Lu Gimana?
            </div>
            <div
              style={{
                padding: "10px 22px",
                borderRadius: 999,
                background: "#BBF7D0",
                color: "#0E5A31",
                fontSize: 22,
                fontWeight: 900,
              }}
            >
              {voteCount.toLocaleString("id-ID")} VOTE
            </div>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.55}>
          <VoSyncedReveal triggerMs={33000} sceneStartMs={sceneStartMs} direction="up" distance={34}>
            <div style={{ ...crystalShell, padding: 28, display: "flex", flexDirection: "column", gap: 20 }}>
              <div style={{ ...tileRose, padding: 26 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 28, fontWeight: 900, color: "#991B1B" }}>
                  <span>A. JEBOL $3.500 DULU</span>
                  <span>{Math.round(62 * optAP)}% ({Math.round(794 * optAP)})</span>
                </div>
                <div style={{ fontSize: 22, fontWeight: 700, color: "#52635A", marginTop: 8 }}>
                  Sapu SL ritel sebelum 8 Jan
                </div>
                <div style={{ height: 18, borderRadius: 99, background: "rgba(220,38,38,0.15)", marginTop: 14, overflow: "hidden" }}>
                  <div
                    style={{
                      width: `${62 * optAP}%`,
                      height: "100%",
                      borderRadius: 99,
                      background: "linear-gradient(90deg, #F87171, #DC2626)",
                    }}
                  />
                </div>
              </div>

              <div style={{ ...tileMint, padding: 26 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 28, fontWeight: 900, color: "#0E5A31" }}>
                  <span>B. LANGSUNG TERBANG</span>
                  <span>{Math.round(38 * optBP)}% ({Math.round(486 * optBP)})</span>
                </div>
                <div style={{ fontSize: 22, fontWeight: 700, color: "#52635A", marginTop: 8 }}>
                  Front-run dana $5B
                </div>
                <div style={{ height: 18, borderRadius: 99, background: "rgba(21,128,61,0.15)", marginTop: 14, overflow: "hidden" }}>
                  <div
                    style={{
                      width: `${38 * optBP}%`,
                      height: "100%",
                      borderRadius: 99,
                      background: "linear-gradient(90deg, #4ADE80, #16A34A)",
                    }}
                  />
                </div>
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>

        <DepthLayer depth={0.7}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              fontSize: 24,
              fontWeight: 800,
              color: "#0E5A31",
              opacity: footPop,
              transform: `translateY(${(1 - footPop) * 10}px)`,
            }}
          >
            <MessageCircle size={26} />
            Tulis pilihanmu di kolom komentar
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* =========================================================================
 * SCENE 8 (38067ms – 42967ms): iPhone 9:19.5 @dupoinjkt2 CTA
 * ========================================================================= */
export const B2D06H: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const clickPulse = springStep(frame, 65, fps, STYLE_THEME.springs.pop);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.98, y: 10, curve: "snapInOut" },
        { frame: 82, zoom: 1.02, y: 0, curve: "snapInOut" },
        { frame: 155, zoom: 1.04, y: -4, curve: "snapInOut" },
      ]}
      drift={0}
      autoMotionBlur={0}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          top: 390,
          bottom: 340,
          left: 84,
          right: 84,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <VoSyncedReveal triggerMs={38150} sceneStartMs={sceneStartMs} direction="up" distance={36}>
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
                padding: "18px 20px 20px",
              }}
            >
              {/* Status Bar + Profile Header */}
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 16, fontWeight: 800, color: "#111815" }}>
                  <span>09:41</span>
                  <div style={{ width: 118, height: 26, borderRadius: 99, background: "#111815" }} />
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

              {/* Alert Banner */}
              <div
                style={{
                  background: "#FEE2E2",
                  border: "1.5px solid rgba(220,38,38,0.28)",
                  borderRadius: 14,
                  padding: "10px 14px",
                  fontSize: 16,
                  fontWeight: 900,
                  color: "#991B1B",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <AlertTriangle size={18} />
                ALERT: REBALANCING 8–14 JAN
              </div>

              {/* Mini Stat Tiles */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div style={{ ...tileRose, padding: "12px 14px", borderRadius: 16 }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#991B1B" }}>SUPPORT</div>
                  <div style={{ fontSize: 26, fontWeight: 900, color: "#111815" }}>$3.500</div>
                </div>
                <div style={{ ...tileMint, padding: "12px 14px", borderRadius: 16 }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#0E5A31" }}>DANA MASUK</div>
                  <div style={{ fontSize: 26, fontWeight: 900, color: "#111815" }}>+$5,0B</div>
                </div>
              </div>

              {/* Mini 16-Candle Chart */}
              <div style={{ ...crystalWell, padding: "10px 10px", borderRadius: 18 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15, fontWeight: 900, marginBottom: 4 }}>
                  <span style={{ color: "#0E5A31" }}>XAU/USD • H4</span>
                  <span style={{ color: "#111815" }}>$3.550</span>
                </div>
                <svg viewBox="0 0 212 118" style={{ width: "100%", height: 150, display: "block" }}>
                  {[4, 48, 92].map((gy) => (
                    <line
                      key={gy}
                      x1={4}
                      y1={gy}
                      x2={208}
                      y2={gy}
                      stroke="rgba(17,45,32,0.08)"
                      strokeWidth={0.7}
                      strokeDasharray="2.5 2.5"
                    />
                  ))}
                  {renderCandleList(S3_CANDLES, 10.4, 12.75, 8.2, 8, 84, frame, fps, 6, 48, true, 97, 18)}
                </svg>
              </div>

              {/* S1 / R1 Level Strip */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 15,
                  fontWeight: 800,
                  background: "#FFF",
                  padding: "10px 14px",
                  borderRadius: 14,
                  border: "1px solid rgba(17,45,32,0.08)",
                }}
              >
                <span style={{ color: "#0E5A31" }}>S1: $3.500</span>
                <span style={{ color: "#B91C1C" }}>R1: $3.640</span>
              </div>

              {/* CTA Follow Button */}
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
                  boxShadow: "0 12px 26px rgba(21, 128, 61, 0.28)",
                }}
              >
                Follow Sekarang <ArrowUpRight size={22} />
              </div>

              {/* Bottom Tab Bar */}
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
              toY={860}
              startFrame={10}
              clickFrame={65}
            />
          </div>
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};
