import React from "react";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Bot,
  Check,
  Cpu,
  Crosshair,
  Gauge,
  Globe,
  Moon,
  Radar,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Zap,
} from "lucide-react";
import { getLength, getPointAtLength } from "@remotion/paths";
import { STYLE_THEME } from "../theme";
import {
  CornerBrackets,
  FrostedCard,
  VirtualCursor,
  VoSyncedReveal,
} from "./MotionPrimitives";
import {
  CameraRig,
  DepthLayer,
  ExplodeSatellite,
  NullParent,
} from "./CameraRig";

function useCounter(
  from: number,
  to: number,
  startMs: number,
  endMs: number,
  sceneStartMs: number,
) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = sceneStartMs + (frame / fps) * 1000;
  return interpolate(currentMs, [startMs, endMs], [from, to], {
    easing: Easing.bezier(...STYLE_THEME.easings.quintOut),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

function useMsProgress(
  startMs: number,
  durationMs: number,
  sceneStartMs: number,
  curve: keyof typeof STYLE_THEME.easings = "expoOut",
) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = sceneStartMs + (frame / fps) * 1000;
  return interpolate(currentMs, [startMs, startMs + durationMs], [0, 1], {
    easing: Easing.bezier(...STYLE_THEME.easings[curve]),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

const BeatShell: React.FC<{
  children: React.ReactNode;
  durationInFrames: number;
  immediateStart?: boolean;
}> = ({ children, durationInFrames, immediateStart = false }) => {
  const frame = useCurrentFrame();
  const enterP = immediateStart
    ? 1
    : interpolate(frame, [0, 10], [0, 1], {
        easing: Easing.bezier(...STYLE_THEME.easings.expoOut),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

  const exitStart = Math.max(14, durationInFrames - 10);
  const exitP = interpolate(frame, [exitStart, durationInFrames], [0, 1], {
    easing: Easing.bezier(...STYLE_THEME.easings.easeInSmooth),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const opacity = enterP * (1 - exitP);
  const scale = 0.96 + 0.04 * enterP - exitP * 0.04;
  const blur = (1 - enterP) * 3 + exitP * 4;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity,
        transform: `scale(${scale})`,
        filter: blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : "none",
      }}
    >
      {children}
    </div>
  );
};

const STAGE_STYLE: React.CSSProperties = {
  position: "absolute",
  top: 460,
  bottom: 480,
  left: 0,
  right: 0,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

// -----------------------------------------------------------------------------
// BEAT 1 (0 - 6033ms): Hook — Oversized Kinetic Edge Metric + Sweeping Radar + Ticker
// Unique UI: Editorial backdrop stat ("+142%") + 2.5D tilted Radar Glass + Moving Ticker
// -----------------------------------------------------------------------------
const AI_TRAJECTORY =
  "M 16 160 C 120 154, 210 120, 320 78 C 415 42, 495 24, 584 14";

export const Beat1HookGap: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const frame = useCurrentFrame();
  const curveP = useMsProgress(700, 3200, sceneStartMs, "expoOut");
  const len = getLength(AI_TRAJECTORY);
  const tip = getPointAtLength(AI_TRAJECTORY, Math.max(1, curveP * len));
  const gapNum = useCounter(18, 142, 1100, 4600, sceneStartMs);
  const pulse = 0.65 + 0.35 * Math.sin(frame * 0.25);
  const tickerX = -((frame * 2.8) % 520);
  const radarSweep = (frame * 5.2) % 360;

  return (
    <BeatShell durationInFrames={durationInFrames} immediateStart>
      <CameraRig
        drift={0.32}
        autoMotionBlur={0.45}
        keyframes={[
          { ms: 0, x: -12, y: 8, zoom: 1.0, rotateY: -2.2, rotateX: 1.5, curve: "expoOut" },
          { ms: 2600, x: 16, y: -12, zoom: 1.07, rotateY: 1.8, rotateX: -0.5, curve: "appleFluid" },
          { ms: 5400, x: 0, y: 0, zoom: 1.11, rotate: -0.7, curve: "quintOut" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div
            style={{
              position: "relative",
              width: 920,
              height: 780,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {/* Background Kinetic Oversized Stat */}
            <DepthLayer depth={0.4} rackFocusBlur={1.2}>
              <div
                style={{
                  position: "absolute",
                  top: 30,
                  left: 36,
                  fontSize: 195,
                  fontWeight: 800,
                  letterSpacing: -8,
                  lineHeight: 0.9,
                  color: "rgba(21, 128, 61, 0.11)",
                  userSelect: "none",
                  pointerEvents: "none",
                }}
              >
                +{Math.round(gapNum)}%
              </div>
            </DepthLayer>

            {/* Main 2.5D Obsidian Glass Radar Surface */}
            <NullParent
              wiggle={{ freq: 0.08, ampX: 3.5, ampY: 4, ampRotate: 0.45 }}
            >
              <DepthLayer depth={1.0}>
                <FrostedCard variant="dark" width={780} padding="34px 38px" borderRadius={32}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: 18,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      {/* Live rotating radar emblem */}
                      <div
                        style={{
                          position: "relative",
                          width: 54,
                          height: 54,
                          borderRadius: 16,
                          background: "rgba(74, 222, 128, 0.14)",
                          border: "1px solid rgba(74, 222, 128, 0.35)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          overflow: "hidden",
                        }}
                      >
                        <div
                          style={{
                            position: "absolute",
                            inset: 0,
                            background:
                              "conic-gradient(from 0deg, rgba(74,222,128,0.45) 0deg, transparent 70deg)",
                            transform: `rotate(${radarSweep}deg)`,
                          }}
                        />
                        <Radar size={24} color="#4ADE80" style={{ position: "relative", zIndex: 1 }} />
                      </div>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: "#94A3B8", letterSpacing: 1.2 }}>
                          NEXT-GEN EXECUTION EDGE
                        </div>
                        <div style={{ fontSize: 28, fontWeight: 800, color: "#F8FAFC" }}>
                          Jangan Sampai Ketinggalan
                        </div>
                      </div>
                    </div>

                    <div
                      style={{
                        padding: "8px 16px",
                        borderRadius: 999,
                        background: "rgba(251, 191, 36, 0.16)",
                        border: "1px solid rgba(251, 191, 36, 0.38)",
                        color: "#FBBF24",
                        fontSize: 15,
                        fontWeight: 800,
                      }}
                    >
                      ⚡ AI ADVANTAGE
                    </div>
                  </div>

                  {/* Dual Curve Comparison */}
                  <svg width="100%" height="195" viewBox="0 0 600 185">
                    <defs>
                      <linearGradient id="scv2AiGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="rgba(74, 222, 128, 0.38)" />
                        <stop offset="100%" stopColor="rgba(74, 222, 128, 0)" />
                      </linearGradient>
                    </defs>
                    <path
                      d={`${AI_TRAJECTORY} L 584 185 L 16 185 Z`}
                      fill="url(#scv2AiGrad)"
                      opacity={curveP}
                    />
                    <path
                      d="M 16 160 C 140 162, 260 156, 390 164 C 480 168, 540 164, 584 168"
                      fill="none"
                      stroke="#F87171"
                      strokeWidth="4"
                      strokeDasharray="8 8"
                      opacity={0.72}
                    />
                    <path
                      d={AI_TRAJECTORY}
                      fill="none"
                      stroke="#4ADE80"
                      strokeWidth="6.5"
                      strokeLinecap="round"
                      strokeDasharray={len}
                      strokeDashoffset={len * (1 - curveP)}
                    />
                    {tip && curveP > 0.06 && (
                      <>
                        <circle
                          cx={tip.x}
                          cy={tip.y}
                          r={16 * pulse}
                          fill="rgba(74, 222, 128, 0.28)"
                        />
                        <circle
                          cx={tip.x}
                          cy={tip.y}
                          r={7.5}
                          fill="#4ADE80"
                          stroke="#0F172A"
                          strokeWidth="3"
                        />
                      </>
                    )}
                  </svg>

                  {/* Live Scrolling Macro Ticker Inside Card */}
                  <div
                    style={{
                      marginTop: 12,
                      padding: "10px 14px",
                      borderRadius: 12,
                      background: "rgba(255, 255, 255, 0.05)",
                      border: "1px solid rgba(255, 255, 255, 0.09)",
                      overflow: "hidden",
                      whiteSpace: "nowrap",
                    }}
                  >
                    <div
                      style={{
                        display: "inline-flex",
                        gap: 28,
                        transform: `translateX(${tickerX}px)`,
                        fontSize: 14,
                        fontWeight: 700,
                        color: "#CBD5E1",
                      }}
                    >
                      {[1, 2, 3].map((rep) => (
                        <React.Fragment key={rep}>
                          <span style={{ color: "#4ADE80" }}>● XAU/USD AI READY</span>
                          <span>•</span>
                          <span>SPEED +{Math.round(gapNum)}%</span>
                          <span>•</span>
                          <span style={{ color: "#F87171" }}>MANUAL LAG</span>
                          <span>•</span>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                </FrostedCard>
              </DepthLayer>
            </NullParent>

            {/* Foreground Floating Satellites */}
            <div style={{ position: "absolute", top: 44, right: 24 }}>
              <ExplodeSatellite
                triggerMs={1440}
                sceneStartMs={sceneStartMs}
                offsetX={16}
                offsetY={-14}
                curve="backSoft"
              >
                <FrostedCard variant="danger" width={290} padding="14px 20px" borderRadius={999}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "center" }}>
                    <Zap size={20} color="#DC2626" />
                    <span style={{ fontSize: 17, fontWeight: 800, color: "#991B1B" }}>
                      Kontroversial di Market
                    </span>
                  </div>
                </FrostedCard>
              </ExplodeSatellite>
            </div>

            <div style={{ position: "absolute", bottom: 32, left: 40 }}>
              <ExplodeSatellite
                triggerMs={3660}
                sceneStartMs={sceneStartMs}
                offsetX={-14}
                offsetY={12}
                curve="elasticGentle"
              >
                <FrostedCard variant="mint" width={360} padding="16px 24px" borderRadius={999}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontSize: 20, fontWeight: 800, color: "#14532D" }}>
                    <Sparkles size={20} color="#15803D" />
                    AMBIL POSISI SEKARANG
                  </div>
                </FrostedCard>
              </ExplodeSatellite>
            </div>
          </div>
        </div>
      </CameraRig>
    </BeatShell>
  );
};

// -----------------------------------------------------------------------------
// BEAT 2 (6033 - 14633ms): AI Gold Trading + Tanpa Biaya Member & Bagi Hasil
// Unique UI: VisionOS Neural Core Hub radiating energy conduits to 2 Zero-Fee Capsules
// -----------------------------------------------------------------------------
export const Beat2AiZeroFee: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const frame = useCurrentFrame();
  const conduitP = useMsProgress(8500, 1400, sceneStartMs, "expoOut");
  const ringSpin = (frame * 1.4) % 360;
  const dashFlow = -(frame * 2.5) % 32;

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.26}
        autoMotionBlur={0.35}
        keyframes={[
          { ms: 0, x: 0, y: -18, zoom: 1.0, curve: "expoOut" },
          { ms: 3500, x: 0, y: 10, zoom: 1.06, rotateY: 1.5, curve: "appleFluid" },
          { ms: 7000, x: 0, y: 24, zoom: 1.04, rotateY: -1.2, curve: "quintOut" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div style={{ width: 860, display: "flex", flexDirection: "column", alignItems: "center" }}>
            {/* Top VisionOS Neural Core Hub */}
            <VoSyncedReveal
              triggerMs={6200}
              sceneStartMs={sceneStartMs}
              direction="scale"
              durationFrames={15}
              curve="backSoft"
            >
              <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div
                  style={{
                    position: "relative",
                    width: 170,
                    height: 170,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: 14,
                  }}
                >
                  {/* Spinning dashed orbital halo */}
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      borderRadius: "50%",
                      border: "2.5px dashed rgba(22, 163, 74, 0.45)",
                      transform: `rotate(${ringSpin}deg)`,
                    }}
                  />
                  <div
                    style={{
                      width: 126,
                      height: 126,
                      borderRadius: 34,
                      background: "linear-gradient(145deg, #16A34A 0%, #14532D 100%)",
                      boxShadow: "0 24px 48px rgba(21, 128, 61, 0.34), inset 0 2px 0 rgba(255,255,255,0.45)",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#FFFFFF",
                      transform: "rotate(-6deg)",
                    }}
                  >
                    <Cpu size={44} />
                    <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: 1.2, marginTop: 4 }}>
                      XAU AI
                    </span>
                  </div>
                </div>

                <FrostedCard variant="mint" width={640} padding="18px 28px" borderRadius={999}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12 }}>
                    <Bot size={24} color="#15803D" />
                    <span style={{ fontSize: 25, fontWeight: 800, color: "#0F172A" }}>
                      Trading Emas • Kecerdasan Buatan
                    </span>
                  </div>
                </FrostedCard>
              </div>
            </VoSyncedReveal>

            {/* Forking SVG Energy Conduits */}
            <svg width="560" height="76" viewBox="0 0 560 76">
              <path
                d="M 280 0 C 280 38, 125 28, 125 76"
                fill="none"
                stroke="#16A34A"
                strokeWidth="4"
                strokeDasharray="8 6"
                strokeDashoffset={dashFlow}
                opacity={conduitP}
              />
              <path
                d="M 280 0 C 280 38, 435 28, 435 76"
                fill="none"
                stroke="#16A34A"
                strokeWidth="4"
                strokeDasharray="8 6"
                strokeDashoffset={dashFlow}
                opacity={conduitP}
              />
            </svg>

            {/* Dual Sleek Zero-Fee Pill Capsules */}
            <div style={{ width: 820, display: "flex", gap: 22, justifyContent: "center" }}>
              <VoSyncedReveal
                triggerMs={12100}
                sceneStartMs={sceneStartMs}
                direction="up"
                durationFrames={15}
                curve="elasticGentle"
              >
                <FrostedCard variant="dark" width={390} padding="28px 28px" borderRadius={30}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#94A3B8", letterSpacing: 1 }}>
                    TANPA BIAYA MEMBER
                  </div>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginTop: 6 }}>
                    <span style={{ fontSize: 58, fontWeight: 800, color: "#4ADE80", letterSpacing: -2 }}>
                      Rp 0
                    </span>
                    <span style={{ fontSize: 17, fontWeight: 700, color: "#CBD5E1" }}>
                      / selamanya
                    </span>
                  </div>
                  <div style={{ marginTop: 10, fontSize: 15, fontWeight: 600, color: "#94A3B8" }}>
                    ✓ Akses penuh tanpa langganan
                  </div>
                </FrostedCard>
              </VoSyncedReveal>

              <VoSyncedReveal
                triggerMs={13300}
                sceneStartMs={sceneStartMs}
                direction="up"
                durationFrames={15}
                curve="elasticGentle"
              >
                <FrostedCard variant="white" width={390} padding="28px 28px" borderRadius={30}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#64748B", letterSpacing: 1 }}>
                    TANPA BAGI HASIL
                  </div>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginTop: 6 }}>
                    <span style={{ fontSize: 58, fontWeight: 800, color: "#15803D", letterSpacing: -2 }}>
                      0%
                    </span>
                    <span style={{ fontSize: 17, fontWeight: 700, color: "#334155" }}>
                      fee share
                    </span>
                  </div>
                  <div style={{ marginTop: 10, fontSize: 15, fontWeight: 600, color: "#15803D" }}>
                    ✓ 100% profit murni milikmu
                  </div>
                </FrostedCard>
              </VoSyncedReveal>
            </div>
          </div>
        </div>
      </CameraRig>
    </BeatShell>
  );
};

// -----------------------------------------------------------------------------
// BEAT 3 (14633 - 19733ms): Dipercaya Puluhan Tahun Investor Seluruh Dunia
// Unique UI: 3D Fanned Wallet Deck + Rotating Orbital Constellation
// -----------------------------------------------------------------------------
export const Beat3GlobalTrust: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const frame = useCurrentFrame();
  const years = useCounter(1, 20, 15800, 17800, sceneStartMs);
  const fanP = useMsProgress(15000, 1200, sceneStartMs, "backSoft");
  const orbitDeg = frame * 1.1;

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.26}
        autoMotionBlur={0.3}
        keyframes={[
          { ms: 0, x: 0, y: 0, zoom: 1.0, rotateY: -2, curve: "expoOut" },
          { ms: 3400, x: 0, y: -6, zoom: 1.08, rotateY: 2, curve: "appleFluid" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div
            style={{
              position: "relative",
              width: 900,
              height: 740,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {/* Background Fanned Stacked Cards (3D Depth) */}
            <div
              style={{
                position: "absolute",
                transform: `translate(${-88 * fanP}px, ${22 * fanP}px) rotate(${-8 * fanP}deg) scale(0.92)`,
                opacity: 0.78 * fanP,
              }}
            >
              <FrostedCard variant="mint" width={540} padding="36px 36px" borderRadius={32}>
                <div style={{ height: 290 }} />
              </FrostedCard>
            </div>
            <div
              style={{
                position: "absolute",
                transform: `translate(${88 * fanP}px, ${22 * fanP}px) rotate(${8 * fanP}deg) scale(0.92)`,
                opacity: 0.78 * fanP,
              }}
            >
              <FrostedCard variant="dark" width={540} padding="36px 36px" borderRadius={32}>
                <div style={{ height: 290 }} />
              </FrostedCard>
            </div>

            {/* Center Hero Glass Authority Card */}
            <NullParent wiggle={{ freq: 0.06, ampX: 2.5, ampY: 3.5, ampRotate: 0.4 }}>
              <FrostedCard variant="white" width={600} padding="40px 42px" borderRadius={34}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 8,
                      padding: "7px 16px",
                      borderRadius: 999,
                      background: "#DCFCE7",
                      color: "#15803D",
                      fontSize: 15,
                      fontWeight: 800,
                      marginBottom: 14,
                    }}
                  >
                    <Globe size={17} /> GLOBAL INSTITUTIONAL TRACK RECORD
                  </div>

                  <div
                    style={{
                      fontSize: 108,
                      fontWeight: 800,
                      color: "#0F172A",
                      letterSpacing: -5,
                      lineHeight: 0.95,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {Math.round(years)}
                    <span style={{ color: "#16A34A" }}>+</span>
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: "#15803D", letterSpacing: 2, marginTop: 4 }}>
                    TAHUN DIPERCAYA
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 600, color: "#475569", marginTop: 12 }}>
                    Digunakan oleh investor di seluruh dunia
                  </div>

                  {/* Orbiting Global Hub Pills */}
                  <div
                    style={{
                      display: "flex",
                      gap: 12,
                      marginTop: 22,
                      transform: `translateY(${Math.sin(orbitDeg * 0.04) * 3}px)`,
                    }}
                  >
                    {["🇸🇬 APAC", "🇬🇧 LONDON", "🇺🇸 NEW YORK"].map((hub) => (
                      <span
                        key={hub}
                        style={{
                          padding: "8px 16px",
                          borderRadius: 999,
                          background: "rgba(15, 23, 42, 0.06)",
                          border: "1px solid rgba(15, 23, 42, 0.1)",
                          fontSize: 15,
                          fontWeight: 700,
                          color: "#0F172A",
                        }}
                      >
                        {hub}
                      </span>
                    ))}
                  </div>
                </div>
              </FrostedCard>
            </NullParent>
          </div>
        </div>
      </CameraRig>
    </BeatShell>
  );
};

// -----------------------------------------------------------------------------
// BEAT 4 (19733 - 26300ms): Entry Buy, Sell, SL & TP dalam 3 Detik
// Unique UI: Live Chart Canvas with 4 Snapping Horizontal Price-Level Laser Tags + 3.0s Ring
// -----------------------------------------------------------------------------
export const Beat4OrderLevels3Sec: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const timer = useCounter(0.0, 3.0, 24100, 25800, sceneStartMs);
  const chartP = useMsProgress(19900, 1400, sceneStartMs, "expoOut");

  const levelLines = [
    { id: "TP", label: "TARGET PROFIT • $2,676.80", y: 34, color: "#38BDF8", triggerMs: 23500 },
    { id: "SELL", label: "SELL ZONE • $2,668.50", y: 84, color: "#F87171", triggerMs: 22000 },
    { id: "BUY", label: "BUY ENTRY • $2,654.20", y: 158, color: "#4ADE80", triggerMs: 21100 },
    { id: "SL", label: "STOP LOSS • $2,648.00", y: 212, color: "#FBBF24", triggerMs: 22740 },
  ];

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.24}
        autoMotionBlur={0.35}
        keyframes={[
          { ms: 0, x: 0, y: 0, zoom: 1.0, curve: "expoOut" },
          { ms: 3400, x: 14, y: -10, zoom: 1.06, curve: "appleFluid" },
          { ms: 5800, x: -6, y: 6, zoom: 1.09, curve: "quintOut" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div style={{ width: 840, display: "flex", flexDirection: "column", alignItems: "center" }}>
            <FrostedCard variant="dark" width={810} padding="32px 36px" borderRadius={32}>
              {/* Header + Circular 3.0s Countdown Ring */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#94A3B8", letterSpacing: 1.1 }}>
                    AUTO PRICE LEVEL MAPPING
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 800, color: "#F8FAFC" }}>
                    Buy, Sell, SL &amp; TP Otomatis
                  </div>
                </div>

                {/* Circular 3.0s Precision Ring */}
                <div style={{ position: "relative", width: 84, height: 84, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <svg width="84" height="84" viewBox="0 0 84 84">
                    <circle cx="42" cy="42" r="35" fill="none" stroke="rgba(148,163,184,0.22)" strokeWidth="6" />
                    <circle
                      cx="42"
                      cy="42"
                      r="35"
                      fill="none"
                      stroke="#4ADE80"
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={220}
                      strokeDashoffset={220 * (1 - timer / 3.0)}
                      transform="rotate(-90 42 42)"
                    />
                  </svg>
                  <div style={{ position: "absolute", fontSize: 19, fontWeight: 800, color: "#4ADE80", fontVariantNumeric: "tabular-nums" }}>
                    {timer.toFixed(1)}s
                  </div>
                </div>
              </div>

              {/* Interactive Chart Canvas with Horizontal Laser Price Tags */}
              <div style={{ position: "relative", height: 255, background: "rgba(15, 23, 42, 0.45)", borderRadius: 20, border: "1px solid rgba(255,255,255,0.08)", overflow: "hidden" }}>
                <svg width="100%" height="255" viewBox="0 0 738 255">
                  <path
                    d="M 24 202 L 115 178 L 195 190 L 285 130 L 365 148 L 465 86 L 555 104 L 685 44"
                    fill="none"
                    stroke="#94A3B8"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray="820"
                    strokeDashoffset={820 * (1 - chartP)}
                    opacity={0.75}
                  />
                </svg>

                {levelLines.map((lv) => (
                  <VoSyncedReveal
                    key={lv.id}
                    triggerMs={lv.triggerMs}
                    sceneStartMs={sceneStartMs}
                    direction="right"
                    durationFrames={10}
                    curve="expoOut"
                    style={{
                      position: "absolute",
                      top: lv.y,
                      left: 16,
                      right: 16,
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    <div
                      style={{
                        flex: 1,
                        height: 2,
                        borderTop: `2.5px dashed ${lv.color}`,
                        opacity: 0.85,
                      }}
                    />
                    <div
                      style={{
                        padding: "6px 14px",
                        borderRadius: 999,
                        background: lv.color,
                        color: "#0F172A",
                        fontSize: 14,
                        fontWeight: 800,
                        letterSpacing: 0.4,
                        boxShadow: `0 6px 18px ${lv.color}55`,
                      }}
                    >
                      {lv.label}
                    </div>
                  </VoSyncedReveal>
                ))}
              </div>
            </FrostedCard>
          </div>
        </div>
      </CameraRig>
    </BeatShell>
  );
};

// -----------------------------------------------------------------------------
// BEAT 5 (26300 - 31900ms): Cuma 3 Detik — Naik Tajam atau Turun Dalam
// Unique UI: 3D Asymmetric Perspective Split (Active Side Tilts Forward Toward Camera)
// -----------------------------------------------------------------------------
export const Beat5BullBear3Sec: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = sceneStartMs + (frame / fps) * 1000;
  const focusBear = currentMs >= 30900;
  const bullP = useMsProgress(29900, 850, sceneStartMs, "expoOut");
  const bearP = useMsProgress(30900, 850, sceneStartMs, "expoOut");

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.28}
        autoMotionBlur={0.4}
        keyframes={[
          { ms: 0, x: 0, y: 0, zoom: 1.0, curve: "expoOut" },
          { ms: 3800, x: -34, y: 4, zoom: 1.07, rotateY: 2.2, curve: "appleFluid" },
          { ms: 4900, x: 34, y: 4, zoom: 1.07, rotateY: -2.2, curve: "quintOut" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div style={{ width: 880, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
            <VoSyncedReveal
              triggerMs={27600}
              sceneStartMs={sceneStartMs}
              direction="scale"
              durationFrames={12}
              curve="elasticGentle"
            >
              <FrostedCard variant="dark" width={420} padding="14px 28px" borderRadius={999}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontSize: 24, fontWeight: 800, color: "#4ADE80" }}>
                  <Zap size={23} color="#4ADE80" />
                  3 DETIK DI SEGALA ARAH
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            <div style={{ width: 860, display: "flex", gap: 24, justifyContent: "center", perspective: 1200 }}>
              {/* Left Tilted Card: Naik Tajam */}
              <div
                style={{
                  transform: `rotateY(${focusBear ? 8 : 2}deg) scale(${focusBear ? 0.94 : 1.03})`,
                  opacity: focusBear ? 0.84 : 1,
                }}
              >
                <FrostedCard variant="mint" width={410} padding="30px 30px" borderRadius={32}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                    <span style={{ fontSize: 26, fontWeight: 800, color: "#14532D" }}>Naik Tajam</span>
                    <ArrowUpRight size={30} color="#16A34A" />
                  </div>
                  <svg width="100%" height="155" viewBox="0 0 340 150">
                    <path
                      d="M 10 132 L 85 124 L 150 98 L 215 66 L 275 40 L 330 12"
                      fill="none"
                      stroke="#15803D"
                      strokeWidth="7"
                      strokeLinecap="round"
                      strokeDasharray="410"
                      strokeDashoffset={410 * (1 - bullP)}
                    />
                  </svg>
                  <div style={{ padding: "8px 14px", borderRadius: 999, background: "#15803D", color: "#FFFFFF", display: "inline-block", fontSize: 15, fontWeight: 800 }}>
                    ⚡ BUY SIGNAL 3s
                  </div>
                </FrostedCard>
              </div>

              {/* Right Tilted Card: Turun Dalam */}
              <div
                style={{
                  transform: `rotateY(${focusBear ? -2 : -8}deg) scale(${focusBear ? 1.03 : 0.94})`,
                  opacity: focusBear ? 1 : 0.84,
                }}
              >
                <FrostedCard variant="danger" width={410} padding="30px 30px" borderRadius={32}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                    <span style={{ fontSize: 26, fontWeight: 800, color: "#991B1B" }}>Turun Dalam</span>
                    <ArrowDownRight size={30} color="#DC2626" />
                  </div>
                  <svg width="100%" height="155" viewBox="0 0 340 150">
                    <path
                      d="M 10 16 L 85 28 L 150 58 L 215 96 L 275 118 L 330 138"
                      fill="none"
                      stroke="#DC2626"
                      strokeWidth="7"
                      strokeLinecap="round"
                      strokeDasharray="410"
                      strokeDashoffset={410 * (1 - bearP)}
                    />
                  </svg>
                  <div style={{ padding: "8px 14px", borderRadius: 999, background: "#DC2626", color: "#FFFFFF", display: "inline-block", fontSize: 15, fontWeight: 800 }}>
                    ⚡ SELL SIGNAL 3s
                  </div>
                </FrostedCard>
              </div>
            </div>
          </div>
        </div>
      </CameraRig>
    </BeatShell>
  );
};

// -----------------------------------------------------------------------------
// BEAT 6 (31900 - 36367ms): Analisa Chart Real-Time & Akurat
// Unique UI: Floating HUD Tooltip Riding Directly Along Curve Tip + Multi-Timeframe Pills
// -----------------------------------------------------------------------------
const SCAN_PATH = "M 15 180 L 105 148 L 185 162 L 285 95 L 385 112 L 495 48 L 625 22";

export const Beat6RealtimeScanner: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const trackP = useMsProgress(32200, 3200, sceneStartMs, "appleFluid");
  const bracketP = useMsProgress(34600, 600, sceneStartMs, "backSoft");
  const len = getLength(SCAN_PATH);
  const pt = getPointAtLength(SCAN_PATH, Math.max(1, trackP * len));
  const price = interpolate(trackP, [0, 1], [2641.2, 2678.6]);

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.22}
        autoMotionBlur={0.35}
        keyframes={[
          { ms: 0, x: -22, y: 14, zoom: 1.02, curve: "expoOut" },
          { ms: 3400, x: 24, y: -14, zoom: 1.11, curve: "quintOut" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div style={{ width: 830, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
            <FrostedCard variant="white" width={790} padding="34px 38px" borderRadius={32}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#64748B", letterSpacing: 1 }}>
                    NEURAL CHART SCANNER
                  </div>
                  <div style={{ fontSize: 30, fontWeight: 800, color: "#0F172A" }}>
                    Analisa Real-Time &amp; Akurat
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  {["M5", "M15", "H1"].map((tf, i) => (
                    <span
                      key={tf}
                      style={{
                        padding: "7px 14px",
                        borderRadius: 10,
                        background: i === 1 ? "#15803D" : "rgba(15,23,42,0.06)",
                        color: i === 1 ? "#FFFFFF" : "#334155",
                        fontSize: 15,
                        fontWeight: 800,
                      }}
                    >
                      {tf}
                    </span>
                  ))}
                </div>
              </div>

              <div style={{ position: "relative", height: 240 }}>
                <svg width="100%" height="240" viewBox="0 0 650 225">
                  <path
                    d={SCAN_PATH}
                    fill="none"
                    stroke="rgba(22, 163, 74, 0.22)"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                  <path
                    d={SCAN_PATH}
                    fill="none"
                    stroke="#16A34A"
                    strokeWidth="6.5"
                    strokeLinecap="round"
                    strokeDasharray={len}
                    strokeDashoffset={len * (1 - trackP)}
                  />
                  {pt && (
                    <>
                      <line
                        x1={pt.x}
                        y1={0}
                        x2={pt.x}
                        y2={225}
                        stroke="rgba(22, 163, 74, 0.45)"
                        strokeWidth="2"
                        strokeDasharray="5 5"
                      />
                      <circle cx={pt.x} cy={pt.y} r="9" fill="#16A34A" stroke="#FFFFFF" strokeWidth="3.5" />
                    </>
                  )}
                </svg>

                {/* Floating Price Tooltip riding along path point */}
                {pt && (
                  <div
                    style={{
                      position: "absolute",
                      left: Math.min(480, Math.max(20, pt.x - 55)),
                      top: Math.max(6, pt.y - 54),
                      padding: "8px 16px",
                      borderRadius: 999,
                      background: "#0F172A",
                      color: "#4ADE80",
                      fontSize: 16,
                      fontWeight: 800,
                      boxShadow: "0 12px 24px rgba(15, 23, 42, 0.22)",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    ${price.toFixed(2)} • AKURAT
                  </div>
                )}

                {/* Corner Brackets around peak */}
                <div style={{ position: "absolute", left: 465, top: 20, width: 120, height: 90, pointerEvents: "none" }}>
                  <CornerBrackets progress={bracketP} />
                </div>
              </div>
            </FrostedCard>
          </div>
        </div>
      </CameraRig>
    </BeatShell>
  );
};

// -----------------------------------------------------------------------------
// BEAT 7 (36367 - 43333ms): Eksekusi Otomatis, Sentimen Pasar, Adaptif Volatilitas
// Unique UI: Interactive Spotlight Focus Dock (Active Module Scales Up & Glows)
// -----------------------------------------------------------------------------
export const Beat7ThreeEngines: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = sceneStartMs + (frame / fps) * 1000;

  const activeIdx = currentMs < 39800 ? 0 : currentMs < 41450 ? 1 : 2;
  const mods = [
    {
      title: "Eksekusi Otomatis",
      badge: "AUTO ON",
      sub: "Entry & exit dieksekusi instan tanpa ragu",
      icon: Zap,
    },
    {
      title: "Sentimen Pasar",
      badge: "74% BULLISH",
      sub: "Membaca arah arus order & berita makro",
      icon: Gauge,
    },
    {
      title: "Adaptif Volatilitas",
      badge: "DYNAMIC ATR",
      sub: "Ukuran posisi menyesuaikan gejolak market",
      icon: Activity,
    },
  ];

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.22}
        autoMotionBlur={0.3}
        keyframes={[
          { ms: 0, x: 0, y: -22, zoom: 1.02, curve: "expoOut" },
          { ms: 3600, x: 0, y: 0, zoom: 1.04, curve: "appleFluid" },
          { ms: 5600, x: 0, y: 24, zoom: 1.06, curve: "quintOut" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div style={{ width: 830, display: "flex", flexDirection: "column", gap: 18, alignItems: "center" }}>
            {mods.map((m, idx) => {
              const Icon = m.icon;
              const isFocus = idx === activeIdx;
              const variant = isFocus ? "dark" : "white";
              return (
                <div
                  key={m.title}
                  style={{
                    transform: `scale(${isFocus ? 1.05 : 0.94})`,
                    opacity: isFocus ? 1 : 0.72,
                    transition: "transform 220ms ease",
                  }}
                >
                  <FrostedCard variant={variant} width={780} padding="26px 32px" borderRadius={28}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                        <div
                          style={{
                            width: 56,
                            height: 56,
                            borderRadius: 16,
                            background: isFocus ? "#16A34A" : "#DCFCE7",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Icon size={27} color={isFocus ? "#FFFFFF" : "#15803D"} />
                        </div>
                        <div>
                          <div style={{ fontSize: 27, fontWeight: 800, color: isFocus ? "#F8FAFC" : "#0F172A" }}>
                            {m.title}
                          </div>
                          <div style={{ fontSize: 16, fontWeight: 600, color: isFocus ? "#94A3B8" : "#64748B" }}>
                            {m.sub}
                          </div>
                        </div>
                      </div>

                      <div
                        style={{
                          padding: "8px 16px",
                          borderRadius: 999,
                          background: isFocus ? "rgba(74, 222, 128, 0.2)" : "rgba(15, 23, 42, 0.06)",
                          color: isFocus ? "#4ADE80" : "#334155",
                          fontSize: 15,
                          fontWeight: 800,
                        }}
                      >
                        {m.badge}
                      </div>
                    </div>
                  </FrostedCard>
                </div>
              );
            })}
          </div>
        </div>
      </CameraRig>
    </BeatShell>
  );
};

// -----------------------------------------------------------------------------
// BEAT 8 (43333 - 49200ms): Gak Perlu Mantengin 24 Jam & Anti-Panik
// Unique UI: Focus Moon Pill (24H Off -> Auto-Pilot) + Morphing Chaos-to-Calm Sine Wave
// -----------------------------------------------------------------------------
export const Beat8NoPanic24H: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const frame = useCurrentFrame();
  const calmMorph = useMsProgress(46600, 1400, sceneStartMs, "appleFluid");
  const autoP = useMsProgress(44600, 600, sceneStartMs, "backSoft");

  // Dynamically interpolate wave amplitude from chaotic spikes -> calm flat horizon
  const points: string[] = [];
  for (let i = 0; i <= 40; i++) {
    const x = 16 + (i / 40) * 628;
    const chaosAmp = (1 - calmMorph) * 46;
    const calmAmp = calmMorph * 5;
    const rawY =
      Math.sin(i * 1.45 + frame * 0.25) * chaosAmp +
      Math.sin(i * 0.35 + frame * 0.08) * calmAmp;
    const y = 68 + rawY;
    points.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  const wavePath = points.join(" ");

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.2}
        autoMotionBlur={0.28}
        keyframes={[
          { ms: 0, x: 0, y: 0, zoom: 1.0, curve: "expoOut" },
          { ms: 3800, x: 0, y: 10, zoom: 1.06, curve: "appleFluid" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div style={{ width: 820, display: "flex", flexDirection: "column", gap: 24, alignItems: "center" }}>
            {/* Top Apple Focus Pill */}
            <VoSyncedReveal
              triggerMs={43600}
              sceneStartMs={sceneStartMs}
              direction="scale"
              durationFrames={14}
              curve="backSoft"
            >
              <FrostedCard variant="dark" width={760} padding="28px 34px" borderRadius={32}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                    <div style={{ width: 56, height: 56, borderRadius: "50%", background: "rgba(56, 189, 248, 0.18)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Moon size={27} color="#38BDF8" />
                    </div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: "#94A3B8" }}>
                        BEBAS LAYAR 24 JAM
                      </div>
                      <div style={{ fontSize: 28, fontWeight: 800, color: "#F8FAFC" }}>
                        Gak Perlu Pantau Chart Terus
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      padding: "10px 18px",
                      borderRadius: 999,
                      background: autoP > 0.5 ? "#16A34A" : "rgba(255,255,255,0.1)",
                      color: "#FFFFFF",
                      fontSize: 15,
                      fontWeight: 800,
                    }}
                  >
                    AUTO-PILOT ON
                  </div>
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            {/* Morphing Chaos -> Calm Wave Card */}
            <VoSyncedReveal
              triggerMs={46400}
              sceneStartMs={sceneStartMs}
              direction="up"
              durationFrames={15}
              curve="quintOut"
            >
              <FrostedCard variant="mint" width={760} padding="30px 36px" borderRadius={32}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "#15803D" }}>
                      STABILITAS EMOSI TRADING
                    </div>
                    <div style={{ fontSize: 29, fontWeight: 800, color: "#14532D" }}>
                      Anti-Panik Saat Market Goyang
                    </div>
                  </div>
                  <ShieldCheck size={34} color="#15803D" />
                </div>

                <svg width="100%" height="136" viewBox="0 0 660 136">
                  <path
                    d={wavePath}
                    fill="none"
                    stroke={calmMorph > 0.55 ? "#15803D" : "#DC2626"}
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>

                <div style={{ fontSize: 16, fontWeight: 700, color: "#15803D" }}>
                  {calmMorph > 0.6 ? "✓ Terkendali otomatis oleh AI" : "Meredam volatilitas pasar..."}
                </div>
              </FrostedCard>
            </VoSyncedReveal>
          </div>
        </div>
      </CameraRig>
    </BeatShell>
  );
};

// -----------------------------------------------------------------------------
// BEAT 9 (49200 - 59000ms): Risk-Reward Ratio Bar + Connected 5-Day Stepper + CTA
// Unique UI: Visual 1:4.2 RR Meter + Connected Line Milestone Stepper + Tactile Pill CTA
// -----------------------------------------------------------------------------
export const Beat9Proof5Days: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = sceneStartMs + (frame / fps) * 1000;
  const rrP = useMsProgress(50200, 1400, sceneStartMs, "expoOut");
  const streakLineP = useMsProgress(55200, 1800, sceneStartMs, "quintOut");
  const clicked = currentMs >= 56800;
  const clickPop = spring({
    frame: Math.max(0, frame - Math.round(((56800 - sceneStartMs) / 1000) * fps)),
    fps,
    config: STYLE_THEME.springs.pop,
  });

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.22}
        autoMotionBlur={0.3}
        keyframes={[
          { ms: 0, x: 0, y: -12, zoom: 1.0, curve: "expoOut" },
          { ms: 4600, x: 0, y: 16, zoom: 1.06, curve: "appleFluid" },
          { ms: 8400, x: 0, y: 20, zoom: 1.09, curve: "quintOut" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div
            style={{
              position: "relative",
              width: 840,
              height: 760,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 24,
            }}
          >
            {/* Asymmetric 1 : 4.2 Risk-Reward Bar */}
            <VoSyncedReveal
              triggerMs={49600}
              sceneStartMs={sceneStartMs}
              direction="down"
              durationFrames={14}
              curve="expoOut"
            >
              <FrostedCard variant="white" width={780} padding="26px 32px" borderRadius={30}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                  <span style={{ fontSize: 22, fontWeight: 800, color: "#0F172A" }}>
                    Batasi Risiko • Profit Maksimal
                  </span>
                  <span style={{ padding: "6px 14px", borderRadius: 999, background: "#DCFCE7", color: "#15803D", fontSize: 15, fontWeight: 800 }}>
                    R : R 1 : 4.2
                  </span>
                </div>

                {/* Single Proportion Bar */}
                <div style={{ display: "flex", gap: 8, height: 34, width: "100%" }}>
                  <div
                    style={{
                      width: `${19 * rrP}%`,
                      height: "100%",
                      borderRadius: 10,
                      background: "#EF4444",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#FFFFFF",
                      fontSize: 14,
                      fontWeight: 800,
                    }}
                  >
                    -1%
                  </div>
                  <div
                    style={{
                      width: `${81 * rrP}%`,
                      height: "100%",
                      borderRadius: 10,
                      background: "linear-gradient(90deg, #16A34A 0%, #4ADE80 100%)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#FFFFFF",
                      fontSize: 16,
                      fontWeight: 800,
                    }}
                  >
                    +4.2% TARGET PROFIT
                  </div>
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            {/* Connected 5-Day Proof Stepper + CTA */}
            <VoSyncedReveal
              triggerMs={54600}
              sceneStartMs={sceneStartMs}
              direction="up"
              durationFrames={15}
              curve="backSoft"
            >
              <FrostedCard variant="mint" width={780} padding="32px 36px" borderRadius={34}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
                  <div style={{ fontSize: 30, fontWeight: 800, color: "#14532D" }}>
                    Buktikan Hasilnya Dalam 5 Hari
                  </div>

                  {/* Connected Milestone Stepper */}
                  <div style={{ position: "relative", width: 640, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    {/* Background Track */}
                    <div style={{ position: "absolute", left: 32, right: 32, top: 26, height: 6, borderRadius: 99, background: "rgba(21, 128, 61, 0.18)" }} />
                    {/* Animated Progress Track */}
                    <div style={{ position: "absolute", left: 32, width: `${576 * streakLineP}px`, top: 26, height: 6, borderRadius: 99, background: "#15803D" }} />

                    {[1, 2, 3, 4, 5].map((d, i) => {
                      const active = currentMs >= 55300 + i * 360;
                      return (
                        <div key={d} style={{ position: "relative", zIndex: 2, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                          <div
                            style={{
                              width: 56,
                              height: 56,
                              borderRadius: "50%",
                              background: active ? "#15803D" : "#FFFFFF",
                              border: "3px solid #15803D",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: active ? "#FFFFFF" : "#15803D",
                              boxShadow: active ? "0 10px 22px rgba(21, 128, 61, 0.32)" : "none",
                            }}
                          >
                            {active ? <Check size={24} strokeWidth={3} /> : <span style={{ fontWeight: 800 }}>{d}</span>}
                          </div>
                          <span style={{ fontSize: 15, fontWeight: 800, color: "#14532D" }}>Hari {d}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Interactive Shimmer CTA */}
                  <div
                    style={{
                      padding: "18px 48px",
                      borderRadius: 999,
                      background: clicked ? "#0F172A" : "linear-gradient(90deg, #15803D 0%, #16A34A 100%)",
                      color: "#FFFFFF",
                      fontSize: 25,
                      fontWeight: 800,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 12,
                      boxShadow: "0 18px 36px rgba(21, 128, 61, 0.30)",
                      transform: clicked ? `scale(${0.96 + 0.06 * clickPop})` : "scale(1)",
                    }}
                  >
                    <TrendingUp size={25} color={clicked ? "#4ADE80" : "#FFFFFF"} />
                    {clicked ? "Siap Mulai Sekarang ✓" : "Mulai Sekarang"}
                  </div>
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            <VirtualCursor
              fromX={640}
              fromY={660}
              toX={430}
              toY={605}
              startFrame={200}
              clickFrame={228}
            />
          </div>
        </div>
      </CameraRig>
    </BeatShell>
  );
};
