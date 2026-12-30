import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AlertTriangle,
  BarChart3,
  Clock,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { CameraParallaxBackdrop, CameraRig, DepthLayer } from "./CameraRig";
import {
  graphStagger,
  impactRecoil,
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
  boxShadow:
    "inset 0 2px 9px rgba(17, 45, 32, 0.06), 0 2px 0 rgba(255, 255, 255, 0.92)",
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
  boxShadow:
    "0 16px 34px rgba(15, 108, 58, 0.09), inset 0 2px 2px rgba(255, 255, 255, 0.95)",
};

const tileRose: React.CSSProperties = {
  background: "linear-gradient(180deg, #FFF2F3 0%, #FFE4E6 100%)",
  borderRadius: 24,
  border: "1.5px solid rgba(239, 68, 68, 0.28)",
  boxShadow:
    "0 16px 34px rgba(220, 38, 38, 0.09), inset 0 2px 2px rgba(255, 255, 255, 0.95)",
};

type Candle = { o: number; h: number; l: number; c: number };

// 18 organic candles: breakdown from $3.600 supply zone down to $3.540
const S1_CANDLES: Candle[] = [
  { o: 82, h: 90, l: 78, c: 88 },
  { o: 88, h: 91, l: 72, c: 75 },
  { o: 75, h: 77, l: 58, c: 61 },
  { o: 61, h: 66, l: 56, c: 64 },
  { o: 64, h: 72, l: 61, c: 70 },
  { o: 70, h: 71, l: 49, c: 53 },
  { o: 53, h: 56, l: 41, c: 44 },
  { o: 44, h: 48, l: 40, c: 46 },
  { o: 46, h: 54, l: 43, c: 51 },
  { o: 51, h: 53, l: 30, c: 34 },
  { o: 34, h: 38, l: 23, c: 26 },
  { o: 26, h: 32, l: 22, c: 30 },
  { o: 30, h: 36, l: 27, c: 34 },
  { o: 34, h: 35, l: 19, c: 22 },
  { o: 22, h: 25, l: 14, c: 17 },
  { o: 17, h: 21, l: 15, c: 19 },
  { o: 19, h: 22, l: 11, c: 14 },
  { o: 14, h: 17, l: 8, c: 11 },
];

// 16 organic candles: retail bounce expectation from $3.540 toward TP $3.590
const S3_CANDLES: Candle[] = [
  { o: 64, h: 68, l: 50, c: 53 },
  { o: 53, h: 56, l: 37, c: 40 },
  { o: 40, h: 43, l: 24, c: 27 },
  { o: 27, h: 31, l: 18, c: 22 },
  { o: 22, h: 28, l: 16, c: 25 },
  { o: 25, h: 38, l: 23, c: 35 },
  { o: 35, h: 47, l: 32, c: 44 },
  { o: 44, h: 54, l: 41, c: 51 },
  { o: 51, h: 53, l: 43, c: 46 },
  { o: 46, h: 50, l: 42, c: 48 },
  { o: 48, h: 62, l: 46, c: 59 },
  { o: 59, h: 69, l: 56, c: 67 },
  { o: 67, h: 70, l: 60, c: 63 },
  { o: 63, h: 76, l: 61, c: 74 },
  { o: 74, h: 83, l: 71, c: 81 },
  { o: 81, h: 90, l: 78, c: 88 },
];

// 16 organic candles: hawkish FOMC breakdown from $3.565 through $3.540 to $3.520
const S7_CANDLES: Candle[] = [
  { o: 80, h: 88, l: 76, c: 85 },
  { o: 85, h: 89, l: 71, c: 74 },
  { o: 74, h: 77, l: 59, c: 63 },
  { o: 63, h: 68, l: 57, c: 66 },
  { o: 66, h: 72, l: 62, c: 69 },
  { o: 69, h: 71, l: 52, c: 55 },
  { o: 55, h: 60, l: 49, c: 58 },
  { o: 58, h: 61, l: 42, c: 45 },
  { o: 45, h: 48, l: 33, c: 36 },
  { o: 36, h: 42, l: 32, c: 39 },
  { o: 39, h: 41, l: 25, c: 28 },
  { o: 28, h: 33, l: 24, c: 31 },
  { o: 31, h: 32, l: 18, c: 21 },
  { o: 21, h: 25, l: 13, c: 16 },
  { o: 16, h: 20, l: 12, c: 18 },
  { o: 18, h: 19, l: 8, c: 11 },
];

function renderCandles(
  candles: Candle[],
  frame: number,
  fps: number,
  startFrame: number,
  durationFrames: number,
  xStart: number,
  xStep: number,
  bodyW: number,
  plotTop: number,
  plotHeight: number,
) {
  const yOf = (val: number) => plotTop + plotHeight * (1 - val / 100);
  return candles.map((c, idx) => {
    const prog = graphStagger(
      frame,
      startFrame,
      durationFrames,
      idx,
      candles.length,
      fps,
      "snapInOut",
    );
    if (prog <= 0.001) return null;
    const isBull = c.c >= c.o;
    const color = isBull ? "#16A34A" : "#DC2626";
    const fill = isBull ? "#22C55E" : "#EF4444";
    const cx = xStart + idx * xStep;
    const yOpen = yOf(c.o);
    const yClose = yOf(c.c);
    const yHigh = yOf(c.h);
    const yLow = yOf(c.l);
    const bodyTop = Math.min(yOpen, yClose);
    const bodyH = Math.max(4, Math.abs(yClose - yOpen)) * prog;
    const wickTop = yOpen - (yOpen - yHigh) * prog;
    const wickBot = yOpen + (yLow - yOpen) * prog;
    const curBodyTop = isBull ? yOpen - bodyH : yOpen;

    return (
      <g key={idx} opacity={Math.min(1, prog * 1.4)}>
        <line
          x1={cx}
          y1={wickTop}
          x2={cx}
          y2={wickBot}
          stroke={color}
          strokeWidth={3.2}
          strokeLinecap="round"
        />
        <rect
          x={cx - bodyW / 2}
          y={Math.min(bodyTop, curBodyTop)}
          width={bodyW}
          height={bodyH}
          rx={3}
          fill={fill}
        />
      </g>
    );
  });
}

// SCENE 1 (0ms - 10233ms): Emas Jebol $3.540 + 18-Candle Edge-to-Edge OHLC + FOMC Watch
export const B2D02A: React.FC<{ sceneStartMs?: number }> = ({
  sceneStartMs = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const priceCount = Math.round(
    interpolate(momentumStep(frame, 6, 62, "whipInOut"), [0, 1], [3600, 3540]),
  );
  const pulse = 1 + 0.09 * Math.sin(frame * 0.16);
  const badgeRecoil = impactRecoil(frame, 68, fps);
  const fomcRecoil = impactRecoil(frame, 232, fps);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.96, y: 22, curve: "snapInOut" },
        { frame: 90, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 200, zoom: 1.06, x: -8, y: -6, curve: "whipInOut" },
        { frame: 300, zoom: 1.09, x: 0, y: -12, curve: "snapInOut" },
      ]}
      drift={3.5}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          left: 84,
          right: 84,
          top: 425,
          bottom: 335,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 22,
        }}
      >
        <DepthLayer
          depth={0.9}
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            padding: "0 6px",
          }}
        >
          <VoSyncedReveal
            triggerMs={120}
            sceneStartMs={sceneStartMs}
            direction="up"
            distance={24}
          >
            <div
              style={{
                fontSize: 22,
                fontWeight: 900,
                letterSpacing: "0.08em",
                color: "#15803D",
              }}
            >
              XAU / USD • BREAKDOWN
            </div>
            <div
              style={{
                fontSize: 94,
                fontWeight: 900,
                color: "#111815",
                lineHeight: 0.98,
                letterSpacing: "-0.03em",
              }}
            >
              ${priceCount.toLocaleString("id-ID")}
            </div>
          </VoSyncedReveal>

          <VoSyncedReveal
            triggerMs={1750}
            sceneStartMs={sceneStartMs}
            direction="up"
            distance={18}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-end",
                gap: 10,
                transform: `scale(${badgeRecoil.scale}) translateY(${badgeRecoil.y}px)`,
              }}
            >
              <div
                style={{
                  background: "#FEE2E2",
                  color: "#DC2626",
                  padding: "10px 22px",
                  borderRadius: 999,
                  fontSize: 23,
                  fontWeight: 900,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <TrendingDown size={22} strokeWidth={2.8} />
                JEBOL $3.600
              </div>
              <div style={{ fontSize: 21, fontWeight: 700, color: "#64748B" }}>
                -17% YTD • 4 Bulan Merah
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>

        <DepthLayer depth={1.0}>
          <VoSyncedReveal
            triggerMs={350}
            sceneStartMs={sceneStartMs}
            direction="up"
            distance={30}
          >
            <div style={{ ...crystalShell, padding: 26 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 14,
                }}
              >
                <span
                  style={{
                    fontSize: 21,
                    fontWeight: 900,
                    color: "#15803D",
                    letterSpacing: "0.06em",
                  }}
                >
                  M15 BREAKDOWN • 18 CANDLE
                </span>
                <span
                  style={{
                    background: "#DCFCE7",
                    color: "#15803D",
                    padding: "7px 18px",
                    borderRadius: 999,
                    fontSize: 20,
                    fontWeight: 800,
                    transform: `scale(${fomcRecoil.scale})`,
                  }}
                >
                  FOMC WATCH
                </span>
              </div>

              <div style={{ ...crystalWell, padding: "16px 14px" }}>
                <svg
                  viewBox="0 0 820 430"
                  width="100%"
                  height="430"
                  style={{ display: "block" }}
                >
                  <rect
                    x="8"
                    y="24"
                    width="670"
                    height="64"
                    rx="10"
                    fill="rgba(239,68,68,0.10)"
                  />
                  <line
                    x1="8"
                    y1="56"
                    x2="678"
                    y2="56"
                    stroke="#94A3B8"
                    strokeDasharray="6 6"
                    strokeWidth="2"
                  />
                  <line
                    x1="8"
                    y1="204"
                    x2="678"
                    y2="204"
                    stroke="#CBD5E1"
                    strokeDasharray="6 6"
                    strokeWidth="2"
                  />
                  <line
                    x1="8"
                    y1="354"
                    x2="678"
                    y2="354"
                    stroke="#EF4444"
                    strokeDasharray="10 6"
                    strokeWidth="3.5"
                  />
                  <text
                    x="694"
                    y="64"
                    fontSize="24"
                    fontWeight="800"
                    fill="#64748B"
                  >
                    3.600
                  </text>
                  <text
                    x="694"
                    y="212"
                    fontSize="24"
                    fontWeight="800"
                    fill="#64748B"
                  >
                    3.570
                  </text>
                  <rect
                    x="688"
                    y="332"
                    width="124"
                    height="44"
                    rx="12"
                    fill="#EF4444"
                  />
                  <text
                    x="706"
                    y="362"
                    fontSize="25"
                    fontWeight="900"
                    fill="#FFFFFF"
                  >
                    3.540
                  </text>

                  {renderCandles(
                    S1_CANDLES,
                    frame,
                    fps,
                    12,
                    118,
                    24,
                    37,
                    22,
                    24,
                    365,
                  )}

                  <circle
                    cx={24 + 17 * 37}
                    cy={24 + 365 * (1 - 0.11)}
                    r={14 * pulse}
                    fill="rgba(239,68,68,0.28)"
                  />
                  <circle
                    cx={24 + 17 * 37}
                    cy={24 + 365 * (1 - 0.11)}
                    r={7}
                    fill="#EF4444"
                  />
                </svg>
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>

        <DepthLayer depth={0.95}>
          <VoSyncedReveal
            triggerMs={6350}
            sceneStartMs={sceneStartMs}
            direction="up"
            distance={20}
          >
            <div
              style={{
                ...tileRose,
                padding: "18px 24px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                transform: `scale(${fomcRecoil.scale}) translateY(${fomcRecoil.y}px)`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <Clock size={24} color="#DC2626" strokeWidth={2.8} />
                <span
                  style={{ fontSize: 23, fontWeight: 900, color: "#111815" }}
                >
                  Dini Hari • Risalah Rapat The Fed
                </span>
              </div>
              <span
                style={{
                  background: "#EF4444",
                  color: "#FFF",
                  padding: "6px 16px",
                  borderRadius: 999,
                  fontSize: 19,
                  fontWeight: 900,
                }}
              >
                02:00 WIB
              </span>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

// SCENE 2 (10233ms - 15167ms): Big Question + 2-Day Drawdown Bars + 2 Scenarios
export const B2D02B: React.FC<{ sceneStartMs?: number }> = ({
  sceneStartMs = 10233,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bar1Pct = interpolate(
    momentumStep(frame, 14, 52, "whipInOut"),
    [0, 1],
    [0, 55],
  );
  const bar2Pct = interpolate(
    momentumStep(frame, 24, 66, "whipInOut"),
    [0, 1],
    [0, 74],
  );
  const jebolRecoil = impactRecoil(frame, 96, fps);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.96, x: -16, curve: "snapInOut" },
        { frame: 75, zoom: 1.03, x: 0, curve: "snapInOut" },
        { frame: 148, zoom: 1.08, x: 10, curve: "whipInOut" },
      ]}
      drift={3.5}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          left: 84,
          right: 84,
          top: 430,
          bottom: 340,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <DepthLayer depth={1.0}>
          <VoSyncedReveal
            triggerMs={10350}
            sceneStartMs={sceneStartMs}
            direction="up"
            distance={28}
          >
            <div
              style={{
                ...crystalShell,
                padding: 34,
                display: "flex",
                flexDirection: "column",
                gap: 24,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                <div
                  style={{
                    width: 82,
                    height: 82,
                    borderRadius: 24,
                    background: "linear-gradient(135deg, #15803D, #22C55E)",
                    color: "#FFFFFF",
                    fontSize: 46,
                    fontWeight: 900,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow:
                      "0 14px 28px rgba(21, 128, 61, 0.25), inset 0 2px 4px rgba(255,255,255,0.45)",
                  }}
                >
                  ?
                </div>
                <div>
                  <div
                    style={{
                      fontSize: 21,
                      fontWeight: 900,
                      color: "#15803D",
                      letterSpacing: "0.06em",
                    }}
                  >
                    2 SESI MERAH BERTURUT
                  </div>
                  <div
                    style={{
                      fontSize: 36,
                      fontWeight: 900,
                      color: "#111815",
                      marginTop: 4,
                    }}
                  >
                    Titik Beli atau Awal Runtuh?
                  </div>
                </div>
              </div>

              <div
                style={{
                  ...crystalWell,
                  padding: 24,
                  display: "flex",
                  flexDirection: "column",
                  gap: 16,
                }}
              >
                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 23,
                      fontWeight: 800,
                      marginBottom: 10,
                    }}
                  >
                    <span>Senin 28 Des</span>
                    <span style={{ color: "#DC2626" }}>-1,15% ($3.595)</span>
                  </div>
                  <div
                    style={{
                      height: 22,
                      background: "#E2E8F0",
                      borderRadius: 999,
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${bar1Pct}%`,
                        height: "100%",
                        background: "#FCA5A5",
                        borderRadius: 999,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 23,
                      fontWeight: 800,
                      marginBottom: 10,
                    }}
                  >
                    <span>Selasa 29 Des</span>
                    <span style={{ color: "#DC2626" }}>-1,35% ($3.540)</span>
                  </div>
                  <div
                    style={{
                      height: 22,
                      background: "#E2E8F0",
                      borderRadius: 999,
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${bar2Pct}%`,
                        height: "100%",
                        background: "linear-gradient(90deg, #EF4444, #DC2626)",
                        borderRadius: 999,
                      }}
                    />
                  </div>
                </div>
              </div>

              <VoSyncedReveal
                triggerMs={12600}
                sceneStartMs={sceneStartMs}
                direction="up"
                distance={20}
              >
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 18,
                  }}
                >
                  <div style={{ ...tileMint, padding: "22px 24px" }}>
                    <div
                      style={{
                        fontSize: 19,
                        fontWeight: 900,
                        color: "#15803D",
                      }}
                    >
                      SKENARIO PANTUL
                    </div>
                    <div
                      style={{
                        fontSize: 31,
                        fontWeight: 900,
                        color: "#111815",
                        marginTop: 6,
                      }}
                    >
                      Uji Ulang $3.580
                    </div>
                  </div>
                  <div
                    style={{
                      ...tileRose,
                      padding: "22px 24px",
                      transform: `scale(${jebolRecoil.scale}) translateY(${jebolRecoil.y}px)`,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 19,
                        fontWeight: 900,
                        color: "#DC2626",
                      }}
                    >
                      SKENARIO JEBOL
                    </div>
                    <div
                      style={{
                        fontSize: 31,
                        fontWeight: 900,
                        color: "#DC2626",
                        marginTop: 6,
                      }}
                    >
                      Turun ke $3.520
                    </div>
                  </div>
                </div>
              </VoSyncedReveal>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

// SCENE 3 (15167ms - 20867ms): Head Fake Setup — Retail Order Ticket + 16-Candle Bounce Chart
export const B2D02C: React.FC<{ sceneStartMs?: number }> = ({
  sceneStartMs = 15167,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pulse = 1 + 0.08 * Math.sin(frame * 0.16);
  const pillRecoil = impactRecoil(frame, 48, fps);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.96, y: 18, curve: "snapInOut" },
        { frame: 85, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 175, zoom: 1.08, y: -8, curve: "whipInOut" },
      ]}
      drift={3.5}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          left: 84,
          right: 84,
          top: 430,
          bottom: 340,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <DepthLayer depth={1.0}>
          <VoSyncedReveal
            triggerMs={15300}
            sceneStartMs={sceneStartMs}
            direction="up"
            distance={28}
          >
            <div
              style={{
                ...crystalShell,
                padding: 30,
                display: "flex",
                flexDirection: "column",
                gap: 20,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: 21,
                      fontWeight: 900,
                      color: "#15803D",
                      letterSpacing: "0.06em",
                    }}
                  >
                    ORDER TICKET • RITEL
                  </div>
                  <div
                    style={{
                      fontSize: 36,
                      fontWeight: 900,
                      color: "#111815",
                      marginTop: 4,
                    }}
                  >
                    Ekspektasi Rebound
                  </div>
                </div>
                <span
                  style={{
                    background: "#16A34A",
                    color: "#FFFFFF",
                    padding: "10px 22px",
                    borderRadius: 999,
                    fontSize: 21,
                    fontWeight: 900,
                    transform: `scale(${pillRecoil.scale})`,
                  }}
                >
                  78% BUY DIP
                </span>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: 14,
                }}
              >
                <div
                  style={{
                    ...tileNeutral,
                    padding: "16px 14px",
                    textAlign: "center",
                  }}
                >
                  <div
                    style={{ fontSize: 18, fontWeight: 800, color: "#64748B" }}
                  >
                    ENTRY
                  </div>
                  <div
                    style={{
                      fontSize: 32,
                      fontWeight: 900,
                      color: "#111815",
                      marginTop: 2,
                    }}
                  >
                    $3.540
                  </div>
                </div>
                <div
                  style={{
                    ...tileRose,
                    padding: "16px 14px",
                    textAlign: "center",
                  }}
                >
                  <div
                    style={{ fontSize: 18, fontWeight: 800, color: "#DC2626" }}
                  >
                    SL
                  </div>
                  <div
                    style={{
                      fontSize: 32,
                      fontWeight: 900,
                      color: "#DC2626",
                      marginTop: 2,
                    }}
                  >
                    $3.525
                  </div>
                </div>
                <div
                  style={{
                    ...tileMint,
                    padding: "16px 14px",
                    textAlign: "center",
                  }}
                >
                  <div
                    style={{ fontSize: 18, fontWeight: 800, color: "#15803D" }}
                  >
                    TP
                  </div>
                  <div
                    style={{
                      fontSize: 32,
                      fontWeight: 900,
                      color: "#15803D",
                      marginTop: 2,
                    }}
                  >
                    $3.590
                  </div>
                </div>
              </div>

              <div style={{ ...crystalWell, padding: "16px 14px" }}>
                <svg
                  viewBox="0 0 820 340"
                  width="100%"
                  height="340"
                  style={{ display: "block" }}
                >
                  <line
                    x1="8"
                    y1="56"
                    x2="660"
                    y2="56"
                    stroke="#16A34A"
                    strokeDasharray="8 6"
                    strokeWidth="3"
                  />
                  <line
                    x1="8"
                    y1="286"
                    x2="660"
                    y2="286"
                    stroke="#EF4444"
                    strokeDasharray="8 6"
                    strokeWidth="3"
                  />
                  <rect
                    x="670"
                    y="34"
                    width="142"
                    height="42"
                    rx="11"
                    fill="#16A34A"
                  />
                  <text
                    x="685"
                    y="62"
                    fontSize="22"
                    fontWeight="900"
                    fill="#FFFFFF"
                  >
                    TP 3.590
                  </text>
                  <rect
                    x="670"
                    y="264"
                    width="142"
                    height="42"
                    rx="11"
                    fill="#EF4444"
                  />
                  <text
                    x="685"
                    y="292"
                    fontSize="22"
                    fontWeight="900"
                    fill="#FFFFFF"
                  >
                    SL 3.525
                  </text>

                  {renderCandles(
                    S3_CANDLES,
                    frame,
                    fps,
                    16,
                    108,
                    26,
                    41,
                    24,
                    24,
                    286,
                  )}

                  <circle
                    cx={26 + 15 * 41}
                    cy={24 + 286 * (1 - 0.88)}
                    r={13 * pulse}
                    fill="rgba(22,163,74,0.28)"
                  />
                  <circle
                    cx={26 + 15 * 41}
                    cy={24 + 286 * (1 - 0.88)}
                    r={6.5}
                    fill="#16A34A"
                  />
                </svg>
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

// SCENE 4 (20867ms - 28733ms): Twin Macro Pressure (US10Y Area-Fill 5,07% + DXY Histogram 106,85)
export const B2D02D: React.FC<{ sceneStartMs?: number }> = ({
  sceneStartMs = 20867,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const yieldVal = interpolate(
    momentumStep(frame, 18, 86, "whipInOut"),
    [0, 1],
    [4.93, 5.07],
  );
  const dxyVal = interpolate(
    momentumStep(frame, 95, 168, "whipInOut"),
    [0, 1],
    [104.2, 106.85],
  );
  const barComparePct = interpolate(
    momentumStep(frame, 130, 195, "snapInOut"),
    [0, 1],
    [0, 86],
  );
  const areaReveal = momentumStep(frame, 20, 92, "snapInOut");
  const dxyBars = [40, 55, 72, 86, 100];
  const yieldRecoil = impactRecoil(frame, 88, fps);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.96, y: 18, curve: "snapInOut" },
        { frame: 110, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 235, zoom: 1.08, y: -10, curve: "whipInOut" },
      ]}
      drift={3.5}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          left: 84,
          right: 84,
          top: 430,
          bottom: 340,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 24,
        }}
      >
        <DepthLayer
          depth={1.0}
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}
        >
          <VoSyncedReveal
            triggerMs={21050}
            sceneStartMs={sceneStartMs}
            direction="up"
            distance={26}
          >
            <div
              style={{
                ...tileNeutral,
                padding: 28,
                height: 395,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                transform: `scale(${yieldRecoil.scale}) translateY(${yieldRecoil.y}px)`,
              }}
            >
              <div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span
                    style={{
                      fontSize: 21,
                      fontWeight: 900,
                      color: "#DC2626",
                      letterSpacing: "0.06em",
                    }}
                  >
                    US 10Y
                  </span>
                  <span
                    style={{
                      background: "#FEE2E2",
                      color: "#DC2626",
                      padding: "6px 14px",
                      borderRadius: 999,
                      fontSize: 18,
                      fontWeight: 900,
                    }}
                  >
                    +14 BPS
                  </span>
                </div>
                <div
                  style={{
                    fontSize: 68,
                    fontWeight: 900,
                    color: "#DC2626",
                    lineHeight: 1.04,
                    marginTop: 10,
                  }}
                >
                  {yieldVal.toFixed(2).replace(".", ",")}%
                </div>
              </div>

              <svg
                viewBox="0 0 340 155"
                width="100%"
                height="155"
                style={{ display: "block" }}
              >
                <defs>
                  <linearGradient id="us10yGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#EF4444" stopOpacity="0.38" />
                    <stop
                      offset="100%"
                      stopColor="#EF4444"
                      stopOpacity="0.02"
                    />
                  </linearGradient>
                  <clipPath id="us10yClip">
                    <rect
                      x="0"
                      y="0"
                      width={340 * areaReveal}
                      height="155"
                    />
                  </clipPath>
                </defs>
                <g clipPath="url(#us10yClip)">
                  <polygon
                    points="8,145 8,118 72,96 136,104 200,64 264,42 328,16 328,145"
                    fill="url(#us10yGrad)"
                  />
                  <polyline
                    points="8,118 72,96 136,104 200,64 264,42 328,16"
                    fill="none"
                    stroke="#DC2626"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="328" cy="16" r="10" fill="#DC2626" />
                </g>
              </svg>
            </div>
          </VoSyncedReveal>

          <VoSyncedReveal
            triggerMs={25500}
            sceneStartMs={sceneStartMs}
            direction="up"
            distance={26}
          >
            <div
              style={{
                ...tileMint,
                padding: 28,
                height: 395,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span
                    style={{
                      fontSize: 21,
                      fontWeight: 900,
                      color: "#15803D",
                      letterSpacing: "0.06em",
                    }}
                  >
                    DXY
                  </span>
                  <span
                    style={{
                      background: "#16A34A",
                      color: "#FFF",
                      padding: "6px 14px",
                      borderRadius: 999,
                      fontSize: 18,
                      fontWeight: 900,
                    }}
                  >
                    21M HIGH
                  </span>
                </div>
                <div
                  style={{
                    fontSize: 64,
                    fontWeight: 900,
                    color: "#111815",
                    lineHeight: 1.04,
                    marginTop: 10,
                  }}
                >
                  {dxyVal.toFixed(2).replace(".", ",")}
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "flex-end",
                  gap: 12,
                  height: 140,
                }}
              >
                {dxyBars.map((h, i) => {
                  const p = graphStagger(
                    frame,
                    92,
                    58,
                    i,
                    dxyBars.length,
                    fps,
                    "snapInOut",
                  );
                  const shades = [
                    "#86EFAC",
                    "#4ADE80",
                    "#22C55E",
                    "#16A34A",
                    "#15803D",
                  ];
                  return (
                    <div
                      key={i}
                      style={{
                        flex: 1,
                        height: `${h * p}%`,
                        background: shades[i],
                        borderRadius: 10,
                      }}
                    />
                  );
                })}
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>

        <DepthLayer depth={0.95}>
          <VoSyncedReveal
            triggerMs={24500}
            sceneStartMs={sceneStartMs}
            direction="up"
            distance={20}
          >
            <div style={{ ...crystalShell, padding: 28 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 23,
                  fontWeight: 800,
                  marginBottom: 14,
                }}
              >
                <span style={{ color: "#111815" }}>
                  Imbal Hasil Obligasi vs Emas
                </span>
                <span style={{ color: "#DC2626" }}>5,07% vs 0%</span>
              </div>
              <div
                style={{
                  height: 26,
                  background: "#E2E8F0",
                  borderRadius: 999,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${barComparePct}%`,
                    height: "100%",
                    background: "linear-gradient(90deg, #F87171, #DC2626)",
                    borderRadius: 999,
                  }}
                />
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

// SCENE 5 (28733ms - 32900ms): Full-Width Horizontal Probability Bar (84% vs 16%)
export const B2D02E: React.FC<{ sceneStartMs?: number }> = ({
  sceneStartMs = 28733,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const probPct = Math.round(
    interpolate(momentumStep(frame, 10, 62, "whipInOut"), [0, 1], [0, 84]),
  );
  const probBarW = interpolate(
    momentumStep(frame, 12, 66, "whipInOut"),
    [0, 1],
    [0, 84],
  );
  const hikeRecoil = impactRecoil(frame, 64, fps);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.96, y: 16, curve: "snapInOut" },
        { frame: 65, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 130, zoom: 1.08, y: -8, curve: "whipInOut" },
      ]}
      drift={3.5}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          left: 84,
          right: 84,
          top: 430,
          bottom: 340,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <DepthLayer depth={1.0}>
          <VoSyncedReveal
            triggerMs={28850}
            sceneStartMs={sceneStartMs}
            direction="up"
            distance={28}
          >
            <div
              style={{
                ...crystalShell,
                padding: 36,
                display: "flex",
                flexDirection: "column",
                gap: 26,
                transform: `scale(${hikeRecoil.scale}) translateY(${hikeRecoil.y}px)`,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span
                  style={{
                    fontSize: 21,
                    fontWeight: 900,
                    color: "#15803D",
                    letterSpacing: "0.06em",
                  }}
                >
                  CME FEDWATCH • JANUARI
                </span>
                <span
                  style={{
                    background: "#FEE2E2",
                    color: "#DC2626",
                    padding: "9px 20px",
                    borderRadius: 999,
                    fontSize: 21,
                    fontWeight: 900,
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <TrendingUp size={20} strokeWidth={2.8} />
                  +25 BPS HIKE
                </span>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                }}
              >
                <div
                  style={{
                    fontSize: 108,
                    fontWeight: 900,
                    color: "#15803D",
                    lineHeight: 0.95,
                    letterSpacing: "-0.03em",
                  }}
                >
                  {probPct}%
                </div>
                <div
                  style={{ fontSize: 24, fontWeight: 800, color: "#64748B" }}
                >
                  Target Rate:{" "}
                  <span style={{ color: "#DC2626", fontWeight: 900 }}>
                    4,25% → 4,50%
                  </span>
                </div>
              </div>

              <div
                style={{
                  height: 38,
                  background: "#FEE2E2",
                  borderRadius: 999,
                  overflow: "hidden",
                  display: "flex",
                  border: "2px solid rgba(255,255,255,0.95)",
                }}
              >
                <div
                  style={{
                    width: `${probBarW}%`,
                    height: "100%",
                    background: "linear-gradient(90deg, #22C55E, #15803D)",
                    borderRadius: 999,
                  }}
                />
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 18,
                }}
              >
                <div style={{ ...tileMint, padding: "24px 26px" }}>
                  <div
                    style={{ fontSize: 19, fontWeight: 900, color: "#15803D" }}
                  >
                    NAIK +25 BPS
                  </div>
                  <div
                    style={{
                      fontSize: 36,
                      fontWeight: 900,
                      color: "#111815",
                      marginTop: 6,
                    }}
                  >
                    84% Pasar
                  </div>
                </div>
                <div style={{ ...tileNeutral, padding: "24px 26px" }}>
                  <div
                    style={{ fontSize: 19, fontWeight: 900, color: "#64748B" }}
                  >
                    TAHAN TETAP
                  </div>
                  <div
                    style={{
                      fontSize: 36,
                      fontWeight: 900,
                      color: "#64748B",
                      marginTop: 6,
                    }}
                  >
                    16% Pasar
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

// SCENE 6 (32900ms - 38300ms): 3-Event Economic Calendar (Chicago PMI, EIA, FOMC Minutes)
export const B2D02F: React.FC<{ sceneStartMs?: number }> = ({
  sceneStartMs = 32900,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fomcRecoil = impactRecoil(frame, 112, fps);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.97, x: -14, curve: "snapInOut" },
        { frame: 85, zoom: 1.03, x: 0, curve: "snapInOut" },
        { frame: 170, zoom: 1.08, x: 8, curve: "whipInOut" },
      ]}
      drift={3.5}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          left: 84,
          right: 84,
          top: 430,
          bottom: 340,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <DepthLayer depth={1.0}>
          <VoSyncedReveal
            triggerMs={33000}
            sceneStartMs={sceneStartMs}
            direction="up"
            distance={28}
          >
            <div
              style={{
                ...crystalShell,
                padding: 34,
                display: "flex",
                flexDirection: "column",
                gap: 20,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span
                  style={{
                    fontSize: 21,
                    fontWeight: 900,
                    color: "#15803D",
                    letterSpacing: "0.06em",
                  }}
                >
                  KALENDER RABU 30 DES • WIB
                </span>
                <span
                  style={{
                    background: "#FEE2E2",
                    color: "#DC2626",
                    padding: "9px 20px",
                    borderRadius: 999,
                    fontSize: 20,
                    fontWeight: 900,
                  }}
                >
                  VOLATILITAS
                </span>
              </div>

              <VoSyncedReveal
                triggerMs={33450}
                sceneStartMs={sceneStartMs}
                direction="up"
                distance={18}
              >
                <div
                  style={{
                    ...tileNeutral,
                    padding: "24px 26px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: 20,
                        fontWeight: 800,
                        color: "#64748B",
                      }}
                    >
                      21:45 WIB • USD
                    </div>
                    <div
                      style={{
                        fontSize: 31,
                        fontWeight: 900,
                        color: "#111815",
                        marginTop: 4,
                      }}
                    >
                      Chicago PMI
                    </div>
                  </div>
                  <div
                    style={{
                      textAlign: "right",
                      fontSize: 22,
                      fontWeight: 800,
                    }}
                  >
                    <div style={{ color: "#111815" }}>Est: 56,1</div>
                    <div style={{ color: "#64748B", marginTop: 2 }}>
                      Prev: 57,4
                    </div>
                  </div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal
                triggerMs={35600}
                sceneStartMs={sceneStartMs}
                direction="up"
                distance={18}
              >
                <div
                  style={{
                    ...tileNeutral,
                    padding: "24px 26px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: 20,
                        fontWeight: 800,
                        color: "#64748B",
                      }}
                    >
                      22:30 WIB • WTI
                    </div>
                    <div
                      style={{
                        fontSize: 31,
                        fontWeight: 900,
                        color: "#111815",
                        marginTop: 4,
                      }}
                    >
                      Stok Minyak EIA
                    </div>
                  </div>
                  <div
                    style={{
                      textAlign: "right",
                      fontSize: 22,
                      fontWeight: 800,
                    }}
                  >
                    <div style={{ color: "#111815" }}>Est: +0,6M</div>
                    <div style={{ color: "#64748B", marginTop: 2 }}>
                      Prev: +0,8M
                    </div>
                  </div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal
                triggerMs={36800}
                sceneStartMs={sceneStartMs}
                direction="up"
                distance={22}
              >
                <div
                  style={{
                    ...tileRose,
                    padding: "26px 26px",
                    border: "2.5px solid rgba(239,68,68,0.48)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    transform: `scale(${fomcRecoil.scale}) translateY(${fomcRecoil.y}px)`,
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: 20,
                        fontWeight: 900,
                        color: "#DC2626",
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                      }}
                    >
                      <BarChart3 size={21} strokeWidth={2.8} />
                      02:00 WIB • TRIGGER UTAMA
                    </div>
                    <div
                      style={{
                        fontSize: 33,
                        fontWeight: 900,
                        color: "#111815",
                        marginTop: 6,
                      }}
                    >
                      FOMC Meeting Minutes
                    </div>
                  </div>
                  <div
                    style={{
                      background: "#EF4444",
                      color: "#FFF",
                      padding: "12px 22px",
                      borderRadius: 16,
                      fontSize: 22,
                      fontWeight: 900,
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      boxShadow: "0 12px 24px rgba(239,68,68,0.3)",
                    }}
                  >
                    <AlertTriangle size={22} strokeWidth={2.8} />
                    HIGH
                  </div>
                </div>
              </VoSyncedReveal>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

// SCENE 7 (38300ms - 44067ms): Full-Width 16-Candle Hawkish Breakdown ($3.520) + 3-Column Dock
export const B2D02G: React.FC<{ sceneStartMs?: number }> = ({
  sceneStartMs = 38300,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const targetPulse = 1 + 0.08 * Math.sin(frame * 0.18);
  const arrowProg = momentumStep(frame, 88, 136, "snapInOut");
  const targetRecoil = impactRecoil(frame, 125, fps);

  const levels = [
    { label: "ATAP", price: "$3.565", style: tileNeutral, txt: "#111815" },
    { label: "SPOT", price: "$3.540", style: tileNeutral, txt: "#15803D" },
    {
      label: "TARGET",
      price: "$3.520",
      style: { ...tileRose, border: "2px solid rgba(220,38,38,0.38)" },
      txt: "#DC2626",
    },
  ];

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.96, y: 18, curve: "snapInOut" },
        { frame: 95, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 180, zoom: 1.09, y: -8, curve: "whipInOut" },
      ]}
      drift={3.5}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          left: 84,
          right: 84,
          top: 430,
          bottom: 340,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <DepthLayer depth={1.0}>
          <VoSyncedReveal
            triggerMs={38450}
            sceneStartMs={sceneStartMs}
            direction="up"
            distance={28}
          >
            <div
              style={{
                ...crystalShell,
                padding: 30,
                display: "flex",
                flexDirection: "column",
                gap: 20,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span
                  style={{
                    fontSize: 21,
                    fontWeight: 900,
                    color: "#15803D",
                    letterSpacing: "0.06em",
                  }}
                >
                  SKENARIO HAWKISH
                </span>
                <span
                  style={{
                    background: "#FEE2E2",
                    color: "#DC2626",
                    padding: "8px 20px",
                    borderRadius: 999,
                    fontSize: 20,
                    fontWeight: 900,
                  }}
                >
                  TARGET -200 PIPS
                </span>
              </div>

              <div style={{ ...crystalWell, padding: "16px 14px" }}>
                <svg
                  viewBox="0 0 820 380"
                  width="100%"
                  height="380"
                  style={{ display: "block" }}
                >
                  <line
                    x1="8"
                    y1="58"
                    x2="672"
                    y2="58"
                    stroke="#94A3B8"
                    strokeDasharray="6 6"
                    strokeWidth="2"
                  />
                  <line
                    x1="8"
                    y1="190"
                    x2="672"
                    y2="190"
                    stroke="#16A34A"
                    strokeDasharray="8 6"
                    strokeWidth="2.8"
                  />
                  <line
                    x1="8"
                    y1="334"
                    x2="672"
                    y2="334"
                    stroke="#DC2626"
                    strokeDasharray="8 6"
                    strokeWidth="3.2"
                  />
                  <text
                    x="690"
                    y="66"
                    fontSize="24"
                    fontWeight="800"
                    fill="#64748B"
                  >
                    3.565
                  </text>
                  <text
                    x="690"
                    y="198"
                    fontSize="24"
                    fontWeight="800"
                    fill="#15803D"
                  >
                    3.540
                  </text>
                  <rect
                    x="684"
                    y="312"
                    width="128"
                    height="44"
                    rx="12"
                    fill="#DC2626"
                  />
                  <text
                    x="702"
                    y="342"
                    fontSize="25"
                    fontWeight="900"
                    fill="#FFFFFF"
                  >
                    3.520
                  </text>

                  {renderCandles(
                    S7_CANDLES,
                    frame,
                    fps,
                    10,
                    92,
                    26,
                    41,
                    24,
                    24,
                    328,
                  )}

                  <line
                    x1="600"
                    y1="312"
                    x2={600 + 56 * arrowProg}
                    y2={312 + 22 * arrowProg}
                    stroke="#DC2626"
                    strokeWidth="5"
                    strokeDasharray="8 6"
                    strokeLinecap="round"
                  />
                  {arrowProg > 0.85 && (
                    <circle
                      cx="656"
                      cy="334"
                      r={12 * targetPulse}
                      fill="#DC2626"
                    />
                  )}
                </svg>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: 14,
                }}
              >
                {levels.map((lv, i) => (
                  <VoSyncedReveal
                    key={lv.label}
                    triggerMs={39800 + i * 950}
                    sceneStartMs={sceneStartMs}
                    direction="up"
                    distance={16}
                  >
                    <div
                      style={{
                        ...lv.style,
                        padding: "18px 14px",
                        textAlign: "center",
                        transform:
                          i === 2
                            ? `scale(${targetRecoil.scale}) translateY(${targetRecoil.y}px)`
                            : undefined,
                      }}
                    >
                      <div
                        style={{
                          fontSize: 18,
                          fontWeight: 800,
                          color: i === 2 ? "#DC2626" : "#64748B",
                        }}
                      >
                        {lv.label}
                      </div>
                      <div
                        style={{
                          fontSize: 34,
                          fontWeight: 900,
                          color: lv.txt,
                          marginTop: 4,
                        }}
                      >
                        {lv.price}
                      </div>
                    </div>
                  </VoSyncedReveal>
                ))}
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

// SCENE 8 (44067ms - 48700ms): iPhone 9:19.5 Mockup CTA
export const B2D02H: React.FC<{ sceneStartMs?: number }> = ({
  sceneStartMs = 44067,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const phoneSpring = springStep(frame, 0, fps, STYLE_THEME.springs.snappy);
  const isClicked = frame >= 64;
  const btnScale = frame >= 62 && frame <= 72 ? 0.94 : 1;

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.96, y: 20, curve: "snapInOut" },
        { frame: 65, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 140, zoom: 1.06, y: -6, curve: "whipInOut" },
      ]}
      drift={3}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          left: 84,
          right: 84,
          top: 410,
          bottom: 320,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <VoSyncedReveal
          triggerMs={44150}
          sceneStartMs={sceneStartMs}
          direction="up"
          distance={36}
        >
          <div
            style={{
              width: 515,
              aspectRatio: "9 / 19.5",
              background: "#111815",
              borderRadius: 68,
              padding: 18,
              boxShadow: "0 36px 80px rgba(17, 45, 32, 0.25)",
              display: "flex",
              transform: `scale(${0.92 + 0.08 * phoneSpring})`,
              position: "relative",
            }}
          >
            <div
              style={{
                flex: 1,
                background: "linear-gradient(160deg, #FFFFFF 0%, #ECFDF5 100%)",
                borderRadius: 52,
                padding: "28px 24px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div
                style={{ display: "flex", flexDirection: "column", gap: 18 }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    fontSize: 19,
                    fontWeight: 800,
                    color: "#111815",
                  }}
                >
                  <span>09:00</span>
                  <div
                    style={{
                      width: 108,
                      height: 26,
                      background: "#111815",
                      borderRadius: 99,
                    }}
                  />
                  <span>5G</span>
                </div>

                <div
                  style={{
                    ...tileNeutral,
                    padding: "18px 20px",
                    display: "flex",
                    alignItems: "center",
                    gap: 16,
                  }}
                >
                  <div
                    style={{
                      width: 62,
                      height: 62,
                      borderRadius: 18,
                      background: "linear-gradient(135deg, #15803D, #22C55E)",
                      color: "#FFF",
                      fontSize: 30,
                      fontWeight: 900,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    D
                  </div>
                  <div>
                    <div
                      style={{
                        fontSize: 25,
                        fontWeight: 900,
                        color: "#111815",
                      }}
                    >
                      @dupoinjkt2
                    </div>
                    <div
                      style={{
                        fontSize: 19,
                        fontWeight: 700,
                        color: "#15803D",
                      }}
                    >
                      Update Level Harian
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    ...tileNeutral,
                    padding: 22,
                    border: "1.5px solid rgba(22,163,74,0.20)",
                    display: "flex",
                    flexDirection: "column",
                    gap: 14,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 18,
                      fontWeight: 800,
                      color: "#15803D",
                    }}
                  >
                    <span>WATCHLIST FOMC</span>
                    <span>02:00 WIB</span>
                  </div>
                  <div
                    style={{
                      background: "#F0FDF4",
                      padding: "14px 16px",
                      borderRadius: 14,
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 21,
                      fontWeight: 800,
                    }}
                  >
                    <span>XAU / USD</span>
                    <span style={{ color: "#15803D" }}>$3.540</span>
                  </div>
                  <div
                    style={{
                      background: "#F8FAFC",
                      padding: "14px 16px",
                      borderRadius: 14,
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 21,
                      fontWeight: 800,
                    }}
                  >
                    <span>US10Y</span>
                    <span>5,07%</span>
                  </div>
                  <div
                    style={{
                      background: "#FFF1F2",
                      padding: "14px 16px",
                      borderRadius: 14,
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 21,
                      fontWeight: 800,
                      color: "#DC2626",
                    }}
                  >
                    <span>TARGET</span>
                    <span>$3.520</span>
                  </div>
                </div>

                <div
                  style={{
                    background: isClicked
                      ? "#111815"
                      : "linear-gradient(135deg, #15803D, #22C55E)",
                    color: "#FFFFFF",
                    textAlign: "center",
                    padding: "22px",
                    borderRadius: 22,
                    fontSize: 26,
                    fontWeight: 900,
                    boxShadow: "0 14px 28px rgba(21,128,61,0.28)",
                    transform: `scale(${btnScale})`,
                  }}
                >
                  {isClicked ? "Following ✓" : "Follow Sekarang"}
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-around",
                  paddingTop: 14,
                  borderTop: "1px solid rgba(17,45,32,0.08)",
                  fontSize: 17,
                  fontWeight: 800,
                  color: "#64748B",
                }}
              >
                <span>Home</span>
                <span style={{ color: "#15803D" }}>Market</span>
                <span>Alert</span>
                <span>Profil</span>
              </div>
            </div>

            <VirtualCursor
              fromX={430}
              fromY={980}
              toX={258}
              toY={805}
              startFrame={25}
              clickFrame={62}
            />
          </div>
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};
