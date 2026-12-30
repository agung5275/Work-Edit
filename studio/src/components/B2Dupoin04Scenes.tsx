import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AlertTriangle,
  BarChart3,
  Clock,
  Globe,
  ShieldAlert,
  ShieldCheck,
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

type Candle = { o: number; h: number; l: number; c: number };

// S1: 16-candle Spread Wide spike (normal tight range -> sudden NYE spread expansion)
const S1_CANDLES: Candle[] = [
  { o: 49, h: 55, l: 44, c: 52 },
  { o: 52, h: 57, l: 46, c: 48 },
  { o: 48, h: 59, l: 47, c: 56 },
  { o: 56, h: 58, l: 45, c: 47 },
  { o: 47, h: 53, l: 43, c: 51 },
  { o: 51, h: 56, l: 46, c: 54 },
  { o: 54, h: 55, l: 42, c: 45 },
  { o: 45, h: 51, l: 40, c: 49 },
  { o: 49, h: 54, l: 41, c: 43 },
  { o: 43, h: 48, l: 38, c: 46 },
  { o: 46, h: 52, l: 39, c: 41 },
  { o: 41, h: 82, l: 34, c: 63 },
  { o: 63, h: 72, l: 12, c: 32 },
  { o: 32, h: 79, l: 22, c: 58 },
  { o: 58, h: 64, l: 10, c: 28 },
  { o: 28, h: 46, l: 16, c: 39 },
];

// S7: 16-candle Stop-Hunt Sweep (SL TOP & SL BOT swept by thin liquidity wicks)
const S7_CANDLES: Candle[] = [
  { o: 50, h: 61, l: 46, c: 56 },
  { o: 56, h: 59, l: 44, c: 47 },
  { o: 47, h: 62, l: 45, c: 58 },
  { o: 58, h: 60, l: 43, c: 45 },
  { o: 45, h: 54, l: 41, c: 51 },
  { o: 51, h: 58, l: 45, c: 55 },
  { o: 55, h: 57, l: 40, c: 43 },
  { o: 43, h: 90, l: 40, c: 67 },
  { o: 67, h: 70, l: 14, c: 38 },
  { o: 38, h: 50, l: 31, c: 46 },
  { o: 46, h: 52, l: 35, c: 40 },
  { o: 40, h: 48, l: 34, c: 45 },
  { o: 45, h: 50, l: 36, c: 42 },
  { o: 42, h: 48, l: 35, c: 46 },
  { o: 46, h: 49, l: 33, c: 39 },
  { o: 39, h: 45, l: 34, c: 43 },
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
    const prog = graphStagger(frame, startFrame, durationFrames, idx, candles.length, fps, "snapInOut");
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
    const bodyH = Math.max(5, Math.abs(yClose - yOpen)) * prog;
    const wickTop = yOpen - (yOpen - yHigh) * prog;
    const wickBot = yOpen + (yLow - yOpen) * prog;
    const curBodyTop = isBull ? yOpen - bodyH : yOpen;

    return (
      <g key={idx} opacity={Math.min(1, prog * 1.4)}>
        <line x1={cx} y1={wickTop} x2={cx} y2={wickBot} stroke={color} strokeWidth={3.4} strokeLinecap="round" />
        <rect x={cx - bodyW / 2} y={Math.min(bodyTop, curBodyTop)} width={bodyW} height={bodyH} rx={3.5} fill={fill} />
      </g>
    );
  });
}

// SCENE 1 (0ms - 10067ms): Hari Terakhir 2026 + Full-Width 16-Candle Spread Wide
export const B2D04A: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const badgeRecoil = impactRecoil(frame, 224, fps);
  const spreadZoneProg = momentumStep(frame, 120, 175, "whipInOut");
  const pipCount = (
    interpolate(momentumStep(frame, 125, 220, "whipInOut"), [0, 1], [14, 92]) / 10
  )
    .toFixed(1)
    .replace(".", ",");
  const pulse = 1 + 0.09 * Math.sin(frame * 0.16);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.96, y: 20, curve: "snapInOut" },
        { frame: 140, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 290, zoom: 1.08, y: -10, curve: "whipInOut" },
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
        <DepthLayer depth={0.9} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", padding: "0 6px" }}>
          <VoSyncedReveal triggerMs={150} sceneStartMs={sceneStartMs} direction="up" distance={24}>
            <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: "0.08em", color: "#15803D" }}>
              KAMIS • TUTUP BUKU
            </div>
            <div style={{ fontSize: 82, fontWeight: 900, color: "#111815", lineHeight: 1.0, letterSpacing: "-0.03em" }}>
              31 DES 2026
            </div>
          </VoSyncedReveal>
          <VoSyncedReveal triggerMs={4200} sceneStartMs={sceneStartMs} direction="up" distance={18}>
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
                <AlertTriangle size={22} strokeWidth={2.8} />
                SPREAD MELEBAR
              </div>
              <div style={{ fontSize: 22, fontWeight: 700, color: "#64748B" }}>
                Bid-Ask: {pipCount} pip
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>

        <DepthLayer depth={1.0}>
          <VoSyncedReveal triggerMs={450} sceneStartMs={sceneStartMs} direction="up" distance={28}>
            <div style={{ ...crystalShell, padding: 28 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <span style={{ fontSize: 21, fontWeight: 900, color: "#15803D", letterSpacing: "0.06em" }}>
                  LONJAKAN SPREAD • 16 CANDLE
                </span>
                <span style={{ background: "#DCFCE7", color: "#15803D", padding: "7px 18px", borderRadius: 999, fontSize: 20, fontWeight: 800 }}>
                  NYE SESSION
                </span>
              </div>
              <div style={{ ...crystalWell, padding: "18px 14px" }}>
                <svg viewBox="0 0 820 430" width="100%" height="430" style={{ display: "block" }}>
                  <rect
                    x="434"
                    y="16"
                    width={230 * spreadZoneProg}
                    height="392"
                    rx="16"
                    fill="rgba(239, 68, 68, 0.10)"
                  />
                  {spreadZoneProg > 0.45 && (
                    <text x="549" y="52" textAnchor="middle" fontSize="22" fontWeight="900" fill="#DC2626">
                      SPREAD WIDE
                    </text>
                  )}

                  <line x1="0" y1="88" x2="672" y2="88" stroke="#EF4444" strokeDasharray="10 6" strokeWidth="3" />
                  <line x1="0" y1="226" x2="672" y2="226" stroke="#CBD5E1" strokeDasharray="6 6" strokeWidth="2.2" />

                  <rect x="680" y="64" width="134" height="46" rx="12" fill="#EF4444" />
                  <text x="747" y="95" textAnchor="middle" fontSize="24" fontWeight="900" fill="#FFFFFF">
                    9,2 PIP
                  </text>
                  <text x="686" y="234" fontSize="24" fontWeight="800" fill="#15803D">
                    1,4 PIP
                  </text>

                  {renderCandles(S1_CANDLES, frame, fps, 12, 165, 24, 41, 24, 34, 360)}

                  <circle cx={24 + 15 * 41} cy={34 + 360 * (1 - 0.39)} r={14 * pulse} fill="rgba(239,68,68,0.28)" />
                  <circle cx={24 + 15 * 41} cy={34 + 360 * (1 - 0.39)} r={7} fill="#EF4444" />
                </svg>
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

// SCENE 2 (10067ms - 14967ms): Timeline 3 Sesi Global (Tokyo kosong, London separuh, NY penuh)
export const B2D04B: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 10067 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const londonPct = interpolate(momentumStep(frame, 18, 64, "whipInOut"), [0, 1], [0, 45]);
  const nyPct = interpolate(momentumStep(frame, 36, 92, "snapInOut"), [0, 1], [0, 100]);
  const nyRecoil = impactRecoil(frame, 88, fps);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.97, x: -16, curve: "snapInOut" },
        { frame: 75, zoom: 1.03, x: 0, curve: "snapInOut" },
        { frame: 148, zoom: 1.08, x: 10, curve: "whipInOut" },
      ]}
      drift={3.5}
    >
      <CameraParallaxBackdrop />
      <div style={{ position: "absolute", left: 84, right: 84, top: 430, bottom: 340, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <DepthLayer depth={1.0}>
          <VoSyncedReveal triggerMs={10200} sceneStartMs={sceneStartMs} direction="up" distance={28}>
            <div style={{ ...crystalShell, padding: 34, display: "flex", flexDirection: "column", gap: 26 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
                <div
                  style={{
                    width: 82,
                    height: 82,
                    borderRadius: 24,
                    background: "linear-gradient(135deg, #1B9150 0%, #0E6937 100%)",
                    boxShadow: "0 14px 28px rgba(14, 105, 55, 0.28), inset 0 2px 3px rgba(255,255,255,0.45)",
                    color: "#FFFFFF",
                    fontSize: 44,
                    fontWeight: 900,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  ?
                </div>
                <div>
                  <div style={{ fontSize: 21, fontWeight: 900, color: "#15803D", letterSpacing: "0.06em" }}>
                    TIMELINE SESI GLOBAL 31 DES
                  </div>
                  <div style={{ fontSize: 38, fontWeight: 900, color: "#111815", marginTop: 4 }}>
                    Jam Tidak Sinkron
                  </div>
                </div>
              </div>

              <div style={{ ...crystalWell, padding: 28, display: "flex", flexDirection: "column", gap: 22 }}>
                <VoSyncedReveal triggerMs={10750} sceneStartMs={sceneStartMs} direction="up" distance={16}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 23, fontWeight: 800, marginBottom: 10 }}>
                    <span style={{ color: "#111815" }}>TOKYO (ASIA)</span>
                    <span style={{ color: "#DC2626" }}>LIBUR PENUH</span>
                  </div>
                  <div style={{ height: 24, background: "#E2E8F0", borderRadius: 999 }} />
                </VoSyncedReveal>

                <VoSyncedReveal triggerMs={11500} sceneStartMs={sceneStartMs} direction="up" distance={16}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 23, fontWeight: 800, marginBottom: 10 }}>
                    <span style={{ color: "#111815" }}>LONDON (EROPA)</span>
                    <span style={{ color: "#64748B" }}>TUTUP CEPAT</span>
                  </div>
                  <div style={{ height: 24, background: "#E2E8F0", borderRadius: 999, overflow: "hidden" }}>
                    <div style={{ width: `${londonPct}%`, height: "100%", background: "#86EFAC", borderRadius: 999 }} />
                  </div>
                </VoSyncedReveal>

                <VoSyncedReveal triggerMs={12300} sceneStartMs={sceneStartMs} direction="up" distance={16}>
                  <div style={{ transform: `scale(${nyRecoil.scale}) translateY(${nyRecoil.y}px)` }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 23, fontWeight: 800, marginBottom: 10 }}>
                      <span style={{ color: "#111815" }}>NEW YORK (AS)</span>
                      <span style={{ color: "#15803D" }}>BUKA PENUH</span>
                    </div>
                    <div style={{ height: 24, background: "#E2E8F0", borderRadius: 999, overflow: "hidden" }}>
                      <div
                        style={{
                          width: `${nyPct}%`,
                          height: "100%",
                          background: "linear-gradient(90deg, #16A34A, #22C55E)",
                          borderRadius: 999,
                        }}
                      />
                    </div>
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

// SCENE 3 (14967ms - 21933ms): Holiday Mode + Histogram Volatilitas Datar
export const B2D04C: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 14967 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const toggleSpring = springStep(frame, 20, fps, STYLE_THEME.springs.snappy);
  const flatBars = [22, 20, 24, 19, 21, 18, 23, 20];

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.96, y: 18, curve: "snapInOut" },
        { frame: 95, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 205, zoom: 1.07, y: -8, curve: "whipInOut" },
      ]}
      drift={3.5}
    >
      <CameraParallaxBackdrop />
      <div style={{ position: "absolute", left: 84, right: 84, top: 430, bottom: 340, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <DepthLayer depth={1.0}>
          <VoSyncedReveal triggerMs={15150} sceneStartMs={sceneStartMs} direction="up" distance={28}>
            <div style={{ ...tileMint, padding: 34, display: "flex", flexDirection: "column", gap: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 22, fontWeight: 900, color: "#15803D", letterSpacing: "0.06em" }}>
                  ASUMSI TRADER RITEL
                </span>
                <span style={{ background: "#16A34A", color: "#FFFFFF", padding: "9px 22px", borderRadius: 999, fontSize: 21, fontWeight: 900 }}>
                  HOLIDAY MODE
                </span>
              </div>

              <VoSyncedReveal triggerMs={16200} sceneStartMs={sceneStartMs} direction="up" distance={20}>
                <div style={{ ...tileNeutral, padding: "26px 28px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ paddingRight: 16 }}>
                    <div style={{ fontSize: 34, fontWeight: 900, color: "#111815" }}>Pasar Berhenti Bergerak</div>
                    <div style={{ fontSize: 22, fontWeight: 700, color: "#15803D", marginTop: 6 }}>
                      Mengira semua bursa kompak libur
                    </div>
                  </div>
                  <div
                    style={{
                      width: 96,
                      height: 52,
                      borderRadius: 999,
                      background: "#22C55E",
                      padding: 6,
                      display: "flex",
                      alignItems: "center",
                      flexShrink: 0,
                    }}
                  >
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: "50%",
                        background: "#FFFFFF",
                        boxShadow: "0 4px 10px rgba(17,45,32,0.18)",
                        transform: `translateX(${44 * toggleSpring}px)`,
                      }}
                    />
                  </div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={18000} sceneStartMs={sceneStartMs} direction="up" distance={20}>
                <div style={{ ...crystalWell, padding: "24px 22px", display: "flex", flexDirection: "column", gap: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 20, fontWeight: 800, color: "#15803D" }}>
                    <span>VOLATILITAS (EKSPEKTASI)</span>
                    <span>DATAR</span>
                  </div>
                  <div style={{ height: 150, display: "flex", alignItems: "flex-end", gap: 14 }}>
                    {flatBars.map((h, i) => {
                      const p = graphStagger(frame, 55, 65, i, flatBars.length, fps, "snapInOut");
                      return (
                        <div
                          key={i}
                          style={{
                            flex: 1,
                            height: `${h * p}%`,
                            background: "#86EFAC",
                            borderRadius: 10,
                          }}
                        />
                      );
                    })}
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

// SCENE 4 (21933ms - 27267ms): 2x2 Global Exchange Board
export const B2D04D: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 21933 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const claimsRecoil = impactRecoil(frame, 128, fps);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.97, x: 14, curve: "snapInOut" },
        { frame: 85, zoom: 1.03, x: 0, curve: "snapInOut" },
        { frame: 165, zoom: 1.08, x: -8, curve: "whipInOut" },
      ]}
      drift={3.5}
    >
      <CameraParallaxBackdrop />
      <div style={{ position: "absolute", left: 84, right: 84, top: 430, bottom: 340, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <DepthLayer depth={1.0}>
          <VoSyncedReveal triggerMs={22050} sceneStartMs={sceneStartMs} direction="up" distance={26}>
            <div style={{ ...crystalShell, padding: 34, display: "flex", flexDirection: "column", gap: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 22, fontWeight: 900, color: "#15803D", letterSpacing: "0.06em" }}>
                  <Globe size={24} strokeWidth={2.6} />
                  FAKTA JADWAL • 31 DES
                </div>
                <span style={{ background: "#FEE2E2", color: "#DC2626", padding: "9px 22px", borderRadius: 999, fontSize: 21, fontWeight: 900 }}>
                  TIMPANG
                </span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                <VoSyncedReveal triggerMs={22800} sceneStartMs={sceneStartMs} direction="up" distance={20}>
                  <div style={{ ...tileNeutral, padding: "28px 24px", height: 220, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <div style={{ fontSize: 20, fontWeight: 800, color: "#64748B" }}>TOKYO (TSE)</div>
                    <div style={{ fontSize: 40, fontWeight: 900, color: "#DC2626" }}>LIBUR</div>
                  </div>
                </VoSyncedReveal>

                <VoSyncedReveal triggerMs={24200} sceneStartMs={sceneStartMs} direction="up" distance={20}>
                  <div style={{ ...tileNeutral, padding: "28px 24px", height: 220, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <div style={{ fontSize: 20, fontWeight: 800, color: "#64748B" }}>LONDON / HK</div>
                    <div style={{ fontSize: 36, fontWeight: 900, color: "#64748B" }}>TUTUP CEPAT</div>
                  </div>
                </VoSyncedReveal>

                <VoSyncedReveal triggerMs={25300} sceneStartMs={sceneStartMs} direction="up" distance={20}>
                  <div style={{ ...tileMint, padding: "28px 24px", height: 220, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <div style={{ fontSize: 20, fontWeight: 800, color: "#15803D" }}>NYSE &amp; NASDAQ</div>
                    <div style={{ fontSize: 38, fontWeight: 900, color: "#15803D" }}>BUKA PENUH</div>
                  </div>
                </VoSyncedReveal>

                <VoSyncedReveal triggerMs={26000} sceneStartMs={sceneStartMs} direction="up" distance={20}>
                  <div
                    style={{
                      ...tileRose,
                      padding: "28px 24px",
                      height: 220,
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      transform: `scale(${claimsRecoil.scale}) translateY(${claimsRecoil.y}px)`,
                    }}
                  >
                    <div style={{ fontSize: 20, fontWeight: 800, color: "#DC2626" }}>JOBLESS CLAIMS</div>
                    <div style={{ fontSize: 38, fontWeight: 900, color: "#DC2626" }}>20:30 WIB</div>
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

// SCENE 5 (27267ms - 33333ms): Trigonometric 31% Gauge + Spread Table
export const B2D04E: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 27267 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const gaugeRatio = interpolate(momentumStep(frame, 18, 90, "whipInOut"), [0, 1], [0, 0.31]);
  const spreadRecoil = impactRecoil(frame, 95, fps);

  // Exact trigonometric gauge geometry (240 deg sweep: 150 deg -> 390 deg)
  const cx = 175;
  const cy = 165;
  const r = 120;
  const needleLen = 90;
  const startDeg = 150;
  const totalSweep = 240;
  const curDeg = startDeg + totalSweep * gaugeRatio;
  const toRad = (deg: number) => (deg * Math.PI) / 180;

  const bgEndX = cx + r * Math.cos(toRad(startDeg + totalSweep));
  const bgEndY = cy + r * Math.sin(toRad(startDeg + totalSweep));
  const bgStartX = cx + r * Math.cos(toRad(startDeg));
  const bgStartY = cy + r * Math.sin(toRad(startDeg));

  const fgEndX = cx + r * Math.cos(toRad(curDeg));
  const fgEndY = cy + r * Math.sin(toRad(curDeg));
  const largeArcFg = totalSweep * gaugeRatio > 180 ? 1 : 0;

  const tipX = cx + needleLen * Math.cos(toRad(curDeg));
  const tipY = cy + needleLen * Math.sin(toRad(curDeg));

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.96, y: 18, curve: "snapInOut" },
        { frame: 90, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 180, zoom: 1.08, y: -8, curve: "whipInOut" },
      ]}
      drift={3.5}
    >
      <CameraParallaxBackdrop />
      <div style={{ position: "absolute", left: 84, right: 84, top: 430, bottom: 340, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <DepthLayer depth={1.0}>
          <VoSyncedReveal triggerMs={27400} sceneStartMs={sceneStartMs} direction="up" distance={26}>
            <div style={{ ...crystalShell, padding: 34, display: "flex", flexDirection: "column", gap: 26 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 22, fontWeight: 900, color: "#15803D", letterSpacing: "0.06em" }}>
                  DEPTH vs SPREAD
                </span>
                <span style={{ background: "#FEE2E2", color: "#DC2626", padding: "9px 22px", borderRadius: 999, fontSize: 21, fontWeight: 900 }}>
                  RAWAN SLIPPAGE
                </span>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
                <div style={{ ...crystalWell, padding: "18px 12px", width: 350, flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <svg viewBox="0 0 350 260" width="320" height="240" style={{ display: "block" }}>
                    <path
                      d={`M ${bgStartX.toFixed(1)} ${bgStartY.toFixed(1)} A ${r} ${r} 0 1 1 ${bgEndX.toFixed(1)} ${bgEndY.toFixed(1)}`}
                      fill="none"
                      stroke="#FEE2E2"
                      strokeWidth="26"
                      strokeLinecap="round"
                    />
                    {gaugeRatio > 0.005 && (
                      <path
                        d={`M ${bgStartX.toFixed(1)} ${bgStartY.toFixed(1)} A ${r} ${r} 0 ${largeArcFg} 1 ${fgEndX.toFixed(1)} ${fgEndY.toFixed(1)}`}
                        fill="none"
                        stroke="#EF4444"
                        strokeWidth="26"
                        strokeLinecap="round"
                      />
                    )}
                    <line
                      x1={cx}
                      y1={cy}
                      x2={tipX}
                      y2={tipY}
                      stroke="#111815"
                      strokeWidth="8"
                      strokeLinecap="round"
                    />
                    <circle cx={cx} cy={cy} r="13" fill="#111815" />
                    <text x={cx} y="242" textAnchor="middle" fontSize="38" fontWeight="900" fill="#DC2626">
                      {Math.round(gaugeRatio * 100)}%
                    </text>
                  </svg>
                </div>

                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 16 }}>
                  <VoSyncedReveal triggerMs={28100} sceneStartMs={sceneStartMs} direction="right" distance={18}>
                    <div style={{ ...tileNeutral, padding: "22px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: 24, fontWeight: 800, color: "#111815" }}>Spread Normal</span>
                      <span style={{ fontSize: 26, fontWeight: 900, color: "#15803D" }}>1,4 pip</span>
                    </div>
                  </VoSyncedReveal>

                  <VoSyncedReveal triggerMs={29400} sceneStartMs={sceneStartMs} direction="right" distance={18}>
                    <div
                      style={{
                        ...tileRose,
                        padding: "22px 24px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        transform: `scale(${spreadRecoil.scale}) translateY(${spreadRecoil.y}px)`,
                      }}
                    >
                      <span style={{ fontSize: 24, fontWeight: 800, color: "#111815" }}>Spread NYE</span>
                      <span style={{ fontSize: 26, fontWeight: 900, color: "#DC2626" }}>9,2 pip</span>
                    </div>
                  </VoSyncedReveal>

                  <VoSyncedReveal triggerMs={30800} sceneStartMs={sceneStartMs} direction="right" distance={18}>
                    <div style={{ ...tileNeutral, padding: "22px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: 24, fontWeight: 800, color: "#111815" }}>Asia Book</span>
                      <span style={{ fontSize: 26, fontWeight: 900, color: "#DC2626" }}>Kosong</span>
                    </div>
                  </VoSyncedReveal>
                </div>
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

// SCENE 6 (33333ms - 38133ms): 20:30 WIB Jobless Claims + Institutional Rebalancing Bars
export const B2D04F: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 33333 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const alertRecoil = impactRecoil(frame, 48, fps);
  const rebalBars = [
    { h: 26, c: "#86EFAC" },
    { h: 38, c: "#4ADE80" },
    { h: 94, c: "#EF4444" },
    { h: 80, c: "#F87171" },
    { h: 46, c: "#FCA5A5" },
    { h: 30, c: "#86EFAC" },
  ];

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.97, x: -14, curve: "snapInOut" },
        { frame: 75, zoom: 1.03, x: 0, curve: "snapInOut" },
        { frame: 148, zoom: 1.08, x: 10, curve: "whipInOut" },
      ]}
      drift={3.5}
    >
      <CameraParallaxBackdrop />
      <div style={{ position: "absolute", left: 84, right: 84, top: 430, bottom: 340, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <DepthLayer depth={1.0}>
          <VoSyncedReveal triggerMs={33450} sceneStartMs={sceneStartMs} direction="up" distance={28}>
            <div style={{ ...crystalShell, padding: 34, display: "flex", flexDirection: "column", gap: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 22, fontWeight: 900, color: "#15803D", letterSpacing: "0.06em" }}>
                  <BarChart3 size={24} strokeWidth={2.6} />
                  DATA TERAKHIR 2026
                </div>
                <span style={{ background: "#FEE2E2", color: "#DC2626", padding: "9px 22px", borderRadius: 999, fontSize: 21, fontWeight: 900, display: "flex", alignItems: "center", gap: 8 }}>
                  <Clock size={20} strokeWidth={2.8} />
                  20:30 WIB
                </span>
              </div>

              <VoSyncedReveal triggerMs={34200} sceneStartMs={sceneStartMs} direction="up" distance={20}>
                <div
                  style={{
                    ...tileRose,
                    padding: "28px 30px",
                    border: "2.5px solid rgba(239, 68, 68, 0.42)",
                    transform: `scale(${alertRecoil.scale}) translateY(${alertRecoil.y}px)`,
                  }}
                >
                  <div style={{ fontSize: 20, fontWeight: 900, color: "#DC2626", letterSpacing: "0.05em" }}>
                    US INITIAL JOBLESS CLAIMS
                  </div>
                  <div style={{ fontSize: 36, fontWeight: 900, color: "#111815", marginTop: 6 }}>
                    Rilis Terakhir + Rebalancing AS
                  </div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={35400} sceneStartMs={sceneStartMs} direction="up" distance={20}>
                <div style={{ ...crystalWell, padding: "24px 24px", display: "flex", flexDirection: "column", gap: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20, fontWeight: 800, color: "#64748B" }}>
                    <span>ARUS ORDER INSTITUSI AS</span>
                    <span style={{ color: "#DC2626", display: "flex", alignItems: "center", gap: 6 }}>
                      <TrendingUp size={20} strokeWidth={2.8} /> LONJAKAN VOLATILITAS
                    </span>
                  </div>
                  <div style={{ height: 185, display: "flex", alignItems: "flex-end", gap: 18 }}>
                    {rebalBars.map((b, i) => {
                      const p = graphStagger(frame, 35, 58, i, rebalBars.length, fps, "snapInOut");
                      return (
                        <div
                          key={i}
                          style={{
                            flex: 1,
                            height: `${b.h * p}%`,
                            background: b.c,
                            borderRadius: 12,
                          }}
                        />
                      );
                    })}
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

// SCENE 7 (38133ms - 43333ms): Full-Width 16-Candle Stop-Hunt Sweep + 3 Protection Cards
export const B2D04G: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 38133 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sweepRecoil = impactRecoil(frame, 75, fps);

  const rules = [
    { tag: "ATURAN 1", title: "Kecilkan Lot", cls: tileNeutral, txt: "#111815", accent: "#15803D", icon: ShieldCheck },
    { tag: "ATURAN 2", title: "Jaga Margin", cls: tileNeutral, txt: "#111815", accent: "#15803D", icon: ShieldCheck },
    { tag: "ATURAN 3", title: "Hindari Hold", cls: { ...tileRose, border: "2px solid rgba(220,38,38,0.34)" }, txt: "#DC2626", accent: "#DC2626", icon: ShieldAlert },
  ];

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.96, y: 18, curve: "snapInOut" },
        { frame: 80, zoom: 1.04, y: 0, curve: "snapInOut" },
        { frame: 160, zoom: 1.09, y: -8, curve: "whipInOut" },
      ]}
      drift={4}
    >
      <CameraParallaxBackdrop />
      <div style={{ position: "absolute", left: 84, right: 84, top: 430, bottom: 340, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <DepthLayer depth={1.0}>
          <VoSyncedReveal triggerMs={38250} sceneStartMs={sceneStartMs} direction="up" distance={26}>
            <div
              style={{
                ...crystalShell,
                padding: 30,
                display: "flex",
                flexDirection: "column",
                gap: 20,
                transform: `scale(${sweepRecoil.scale}) translateY(${sweepRecoil.y}px)`,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 21, fontWeight: 900, color: "#15803D", letterSpacing: "0.06em" }}>
                  RISIKO TUTUP TAHUN
                </span>
                <span style={{ background: "#DCFCE7", color: "#15803D", padding: "8px 20px", borderRadius: 999, fontSize: 20, fontWeight: 900 }}>
                  1 JAN LIBUR
                </span>
              </div>

              <div style={{ ...crystalWell, padding: "16px 14px" }}>
                <svg viewBox="0 0 820 380" width="100%" height="380" style={{ display: "block" }}>
                  <line x1="0" y1="62" x2="668" y2="62" stroke="#DC2626" strokeDasharray="10 6" strokeWidth="3" />
                  <line x1="0" y1="322" x2="668" y2="322" stroke="#DC2626" strokeDasharray="10 6" strokeWidth="3" />

                  <rect x="676" y="38" width="136" height="46" rx="12" fill="#DC2626" />
                  <text x="744" y="69" textAnchor="middle" fontSize="23" fontWeight="900" fill="#FFFFFF">
                    SL TOP
                  </text>

                  <rect x="676" y="298" width="136" height="46" rx="12" fill="#DC2626" />
                  <text x="744" y="329" textAnchor="middle" fontSize="23" fontWeight="900" fill="#FFFFFF">
                    SL BOT
                  </text>

                  {renderCandles(S7_CANDLES, frame, fps, 10, 95, 24, 41, 24, 28, 326)}
                </svg>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
                {rules.map((r, i) => {
                  const Icon = r.icon;
                  return (
                    <VoSyncedReveal key={r.tag} triggerMs={39800 + i * 700} sceneStartMs={sceneStartMs} direction="up" distance={18}>
                      <div style={{ ...r.cls, padding: "20px 14px", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                        <Icon size={24} color={r.accent} strokeWidth={2.6} />
                        <div style={{ fontSize: 17, fontWeight: 800, color: r.accent }}>{r.tag}</div>
                        <div style={{ fontSize: 25, fontWeight: 900, color: r.txt }}>{r.title}</div>
                      </div>
                    </VoSyncedReveal>
                  );
                })}
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

// SCENE 8 (43333ms - 47967ms): iPhone 9:19.5 Mockup CTA
export const B2D04H: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 43333 }) => {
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
      <div style={{ position: "absolute", left: 84, right: 84, top: 410, bottom: 320, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <VoSyncedReveal triggerMs={43400} sceneStartMs={sceneStartMs} direction="up" distance={36}>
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
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                {/* Status Bar */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 19, fontWeight: 800, color: "#111815" }}>
                  <span>09:00</span>
                  <div style={{ width: 108, height: 26, background: "#111815", borderRadius: 99 }} />
                  <span>5G</span>
                </div>

                {/* Account Header */}
                <div style={{ ...tileNeutral, padding: "18px 20px", display: "flex", alignItems: "center", gap: 16 }}>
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
                    <div style={{ fontSize: 25, fontWeight: 900, color: "#111815" }}>@dupoinjkt2</div>
                    <div style={{ fontSize: 19, fontWeight: 700, color: "#15803D" }}>Update Level Harian</div>
                  </div>
                </div>

                {/* Agenda 31 Des Card */}
                <div style={{ ...tileNeutral, padding: 22, border: "1.5px solid rgba(22,163,74,0.20)", display: "flex", flexDirection: "column", gap: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, fontWeight: 800, color: "#15803D" }}>
                    <span>AGENDA 31 DES</span>
                    <span>20:30 WIB</span>
                  </div>
                  <div style={{ background: "#F0FDF4", padding: "14px 16px", borderRadius: 14, display: "flex", justifyContent: "space-between", fontSize: 21, fontWeight: 800 }}>
                    <span>NYSE</span>
                    <span style={{ color: "#15803D" }}>Buka Penuh</span>
                  </div>
                  <div style={{ background: "#F8FAFC", padding: "14px 16px", borderRadius: 14, display: "flex", justifyContent: "space-between", fontSize: 21, fontWeight: 800 }}>
                    <span>TOKYO</span>
                    <span style={{ color: "#64748B" }}>Libur</span>
                  </div>
                  <div style={{ background: "#FFF1F2", padding: "14px 16px", borderRadius: 14, display: "flex", justifyContent: "space-between", fontSize: 21, fontWeight: 800, color: "#DC2626" }}>
                    <span>CLAIMS</span>
                    <span>20:30 WIB</span>
                  </div>
                </div>

                {/* Follow Button */}
                <div
                  style={{
                    background: isClicked ? "#111815" : "linear-gradient(135deg, #15803D, #22C55E)",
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
              toY={825}
              startFrame={25}
              clickFrame={62}
            />
          </div>
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};
