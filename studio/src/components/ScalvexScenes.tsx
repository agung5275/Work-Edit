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
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Bot,
  Calendar,
  CheckCircle2,
  Clock,
  Cpu,
  Flame,
  Lock,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Zap,
} from "lucide-react";
import { getLength, getPointAtLength } from "@remotion/paths";
import { STYLE_THEME } from "../theme";
import {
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
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

/**
 * Ensures outgoing scene cleanly settles/fades out across its final 10 frames
 * right as `<TransitionSeries>` transitions to the next scene, preventing visual collisions.
 */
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

  const exitStart = Math.max(12, durationInFrames - 10);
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
  top: 445,
  bottom: 465,
  left: 0,
  right: 0,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

// -----------------------------------------------------------------------------
// BEAT 1 (0 - 4100ms): Clean White Liquid Glass Audit + 3D Pop-Out Satellites
// -----------------------------------------------------------------------------
export const Beat1RiskAudit: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const drawdown = useCounter(0, -18.4, 700, 3500, sceneStartMs);
  const frame = useCurrentFrame();

  return (
    <BeatShell durationInFrames={durationInFrames} immediateStart>
      <CameraRig
        drift={0.28}
        autoMotionBlur={0.3}
        keyframes={[
          { ms: 0, x: 0, y: 0, zoom: 1.0, rotateY: -1.5, curve: "expoOut" },
          { ms: 2000, x: 10, y: -8, zoom: 1.04, rotateY: 1.2, curve: "appleFluid" },
          { ms: 3800, x: -6, y: 8, zoom: 1.06, rotate: -0.6, curve: "quintOut" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div
            style={{
              position: "relative",
              width: 880,
              height: 680,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <NullParent
              wiggle={{ freq: 0.08, ampX: 3, ampY: 4, ampRotate: 0.5 }}
            >
              <DepthLayer depth={0.9} rackFocusBlur={frame > 48 ? 0.6 : 0}>
                <FrostedCard variant="white" width={690} padding="34px 38px">
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: 18,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div
                        style={{
                          width: 46,
                          height: 46,
                          borderRadius: 14,
                          background: "#FEE2E2",
                          border: "1px solid rgba(220, 38, 38, 0.25)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <AlertTriangle size={23} color="#DC2626" />
                      </div>
                      <div>
                        <div style={{ fontSize: 16, color: "#64748B", fontWeight: 700 }}>
                          XAU/USD • GOLD SPOT
                        </div>
                        <div style={{ fontSize: 27, color: "#0F172A", fontWeight: 800 }}>
                          Trader Risk Audit
                        </div>
                      </div>
                    </div>
                    <div
                      style={{
                        padding: "8px 16px",
                        borderRadius: 999,
                        background: "#FEE2E2",
                        border: "1px solid rgba(220, 38, 38, 0.22)",
                        color: "#DC2626",
                        fontSize: 17,
                        fontWeight: 800,
                      }}
                    >
                      3 ERRORS
                    </div>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "baseline",
                      justifyContent: "space-between",
                      marginBottom: 14,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 17, color: "#64748B", fontWeight: 600 }}>
                        Rata-rata Drawdown Manual
                      </div>
                      <div
                        style={{
                          fontSize: 64,
                          fontWeight: 800,
                          color: "#DC2626",
                          letterSpacing: -2,
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {drawdown.toFixed(1)}%
                      </div>
                    </div>
                    <TrendingDown size={40} color="#DC2626" />
                  </div>

                  <svg width="100%" height="115" viewBox="0 0 600 115">
                    <defs>
                      <linearGradient id="lossGradLight" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="rgba(220, 38, 38, 0.22)" />
                        <stop offset="100%" stopColor="rgba(220, 38, 38, 0)" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M 0 22 C 110 26, 165 18, 245 48 C 325 76, 405 42, 485 88 L 600 100 L 600 115 L 0 115 Z"
                      fill="url(#lossGradLight)"
                    />
                    <path
                      d="M 0 22 C 110 26, 165 18, 245 48 C 325 76, 405 42, 485 88 L 600 100"
                      fill="none"
                      stroke="#DC2626"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                  </svg>
                </FrostedCard>
              </DepthLayer>
            </NullParent>

            {/* 3 Pop-Out Satellite Pills */}
            <div style={{ position: "absolute", top: 44, left: 24 }}>
              <ExplodeSatellite
                triggerMs={420}
                sceneStartMs={sceneStartMs}
                offsetX={-14}
                offsetY={-18}
                curve="backSoft"
              >
                <FrostedCard variant="white" width={270} padding="15px 18px" borderRadius={22}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 11,
                        background: "#F1F5F9",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: 800,
                        color: "#0F172A",
                        fontSize: 17,
                      }}
                    >
                      01
                    </div>
                    <div>
                      <div style={{ fontSize: 19, fontWeight: 800, color: "#0F172A" }}>
                        Takut Entry
                      </div>
                      <div style={{ fontSize: 14, color: "#64748B", fontWeight: 500 }}>
                        Ragu saat sinyal
                      </div>
                    </div>
                  </div>
                </FrostedCard>
              </ExplodeSatellite>
            </div>

            <div style={{ position: "absolute", top: 44, right: 18 }}>
              <ExplodeSatellite
                triggerMs={1500}
                sceneStartMs={sceneStartMs}
                offsetX={16}
                offsetY={-14}
                curve="elasticGentle"
              >
                <FrostedCard variant="danger" width={275} padding="15px 18px" borderRadius={22}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 11,
                        background: "#DC2626",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: 800,
                        color: "#FFFFFF",
                        fontSize: 17,
                      }}
                    >
                      02
                    </div>
                    <div>
                      <div style={{ fontSize: 19, fontWeight: 800, color: "#991B1B" }}>
                        Berharap
                      </div>
                      <div style={{ fontSize: 14, color: "#B91C1C", fontWeight: 600 }}>
                        Tanpa Stop Loss
                      </div>
                    </div>
                  </div>
                </FrostedCard>
              </ExplodeSatellite>
            </div>

            <div style={{ position: "absolute", bottom: 38, right: 56 }}>
              <ExplodeSatellite
                triggerMs={2600}
                sceneStartMs={sceneStartMs}
                offsetX={14}
                offsetY={16}
                curve="expoOut"
              >
                <FrostedCard variant="mint" width={295} padding="16px 20px" borderRadius={22}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 12,
                        background: "#16A34A",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: 800,
                        color: "#FFFFFF",
                        fontSize: 17,
                      }}
                    >
                      03
                    </div>
                    <div>
                      <div style={{ fontSize: 20, fontWeight: 800, color: "#0F172A" }}>
                        Serakah Lot
                      </div>
                      <div style={{ fontSize: 14, color: "#15803D", fontWeight: 700 }}>
                        Ingin cepat cuan
                      </div>
                    </div>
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
// BEAT 2 (4100 - 11700ms): 3 Clean Bright Glass Diagnostic Cards + AE Camera Pan
// -----------------------------------------------------------------------------
export const Beat2ThreeFactors: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const greedLot = useCounter(1.0, 10.0, 9200, 11200, sceneStartMs);

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.22}
        autoMotionBlur={0.3}
        keyframes={[
          { ms: 4100, x: -16, y: -44, zoom: 1.05, rotate: 0.6, curve: "expoOut" },
          { ms: 6200, x: 16, y: 0, zoom: 1.04, rotate: -0.5, curve: "appleFluid" },
          { ms: 9200, x: -10, y: 48, zoom: 1.07, rotate: 0.4, curve: "quintOut" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 22,
              width: 820,
              alignItems: "center",
            }}
          >
            {/* Factor 1 - immediate anchor */}
            <VoSyncedReveal
              triggerMs={sceneStartMs}
              sceneStartMs={sceneStartMs}
              direction="left"
              curve="expoOut"
              durationFrames={12}
            >
              <FrostedCard variant="white" width={800} padding="26px 32px" borderRadius={28}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                    <div
                      style={{
                        width: 54,
                        height: 54,
                        borderRadius: 17,
                        background: "#F1F5F9",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 25,
                        fontWeight: 800,
                        color: "#0F172A",
                      }}
                    >
                      1
                    </div>
                    <div>
                      <div style={{ fontSize: 28, fontWeight: 800, color: "#0F172A" }}>
                        Takut Masuk Pasar
                      </div>
                      <div style={{ fontSize: 18, color: "#64748B", fontWeight: 500 }}>
                        Ragu eksekusi saat setup emas valid
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      padding: "10px 18px",
                      borderRadius: 999,
                      background: "#F1F5F9",
                      border: "1px solid rgba(15,23,42,0.10)",
                      fontSize: 17,
                      fontWeight: 700,
                      color: "#475569",
                    }}
                  >
                    MISSED +42 PIPS
                  </div>
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            {/* Factor 2 */}
            <VoSyncedReveal
              triggerMs={5720}
              sceneStartMs={sceneStartMs}
              direction="right"
              curve="quintOut"
              durationFrames={14}
            >
              <FrostedCard variant="danger" width={800} padding="26px 32px" borderRadius={28}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                    <div
                      style={{
                        width: 54,
                        height: 54,
                        borderRadius: 17,
                        background: "#DC2626",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 25,
                        fontWeight: 800,
                        color: "#FFFFFF",
                      }}
                    >
                      2
                    </div>
                    <div>
                      <div style={{ fontSize: 28, fontWeight: 800, color: "#7F1D1D" }}>
                        Berharap Harga Berbalik
                      </div>
                      <div style={{ fontSize: 18, color: "#991B1B", fontWeight: 600 }}>
                        Floating minus ditahan tanpa batas
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      padding: "10px 18px",
                      borderRadius: 999,
                      background: "rgba(220, 38, 38, 0.14)",
                      border: "1px solid rgba(220, 38, 38, 0.28)",
                      fontSize: 17,
                      fontWeight: 800,
                      color: "#DC2626",
                    }}
                  >
                    NO STOP LOSS
                  </div>
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            {/* Factor 3 - Bright Mint & Coral (no dark muddy green!) */}
            <VoSyncedReveal
              triggerMs={9040}
              sceneStartMs={sceneStartMs}
              direction="up"
              curve="backSoft"
              durationFrames={14}
            >
              <FrostedCard variant="mint" width={800} padding="26px 32px" borderRadius={28}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                    <div
                      style={{
                        width: 54,
                        height: 54,
                        borderRadius: 17,
                        background: "#FEE2E2",
                        border: "1px solid rgba(220,38,38,0.22)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Flame size={27} color="#DC2626" />
                    </div>
                    <div>
                      <div style={{ fontSize: 28, fontWeight: 800, color: "#0F172A" }}>
                        Serakah Cepat Cuan
                      </div>
                      <div style={{ fontSize: 18, color: "#334155", fontWeight: 600 }}>
                        Over-leverage bikin akun rentan MC
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      padding: "10px 20px",
                      borderRadius: 18,
                      background: "#DC2626",
                      color: "#FFFFFF",
                      fontSize: 21,
                      fontWeight: 800,
                      boxShadow: "0 10px 20px rgba(220, 38, 38, 0.25)",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {greedLot.toFixed(1)}x LOT
                  </div>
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
// BEAT 3 (11700 - 18280ms): Multi-Layered 3D Liquid Glass Stress Monitor (Non-Flat!)
// -----------------------------------------------------------------------------
export const Beat3MarginTrap: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const equity = useCounter(10000, 420, 12200, 16800, sceneStartMs);
  const mcRisk = useCounter(38, 98, 12200, 16800, sceneStartMs);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = sceneStartMs + (frame / fps) * 1000;
  const drawP = interpolate(currentMs, [11900, 16800], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Exact SVG path evaluated via @remotion/paths so dot + stroke + fill stay 100% locked together
  const lossPath =
    "M 30 45 C 120 35, 155 110, 230 92 C 305 74, 345 168, 435 148 C 515 130, 560 215, 660 218";
  const lossLen = getLength(lossPath);
  const lossPt = getPointAtLength(lossPath, lossLen * drawP) ?? { x: 30, y: 45 };
  const lossClipRight = Math.max(0, ((660 - lossPt.x) / (660 - 30)) * 100);

  const trapList = [
    { label: "Takut", ms: 11800 },
    { label: "Berharap", ms: 12350 },
    { label: "Serakah", ms: 12900 },
  ];

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.24}
        autoMotionBlur={0.35}
        keyframes={[
          { ms: 11700, x: -18, y: 0, zoom: 1.0, rotateY: 1.8, curve: "expoOut" },
          { ms: 15200, x: 22, y: 12, zoom: 1.08, rotateY: -1.6, curve: "appleFluid" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div
            style={{
              position: "relative",
              width: 880,
              height: 700,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {/* Primary White Liquid Glass Equity Stress Card */}
            <NullParent
              wiggle={{ freq: 0.08, ampX: 2, ampY: 4, ampRotate: 0.4 }}
              style={{ marginTop: 48 }}
            >
              <FrostedCard variant="white" width={760} padding="34px 38px" borderRadius={34}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 16,
                  }}
                >
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: "#DC2626" }}>
                      SIMULASI AKUN MANUAL
                    </div>
                    <div style={{ fontSize: 30, fontWeight: 800, color: "#0F172A" }}>
                      Ekuitas Tergerus Emosi
                    </div>
                  </div>
                  <div
                    style={{
                      padding: "10px 18px",
                      borderRadius: 16,
                      background: "#FEE2E2",
                      border: "1px solid rgba(220,38,38,0.22)",
                      color: "#DC2626",
                      fontSize: 22,
                      fontWeight: 800,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    RISK {Math.round(mcRisk)}%
                  </div>
                </div>

                {/* Volatile multi-step SVG area wave over subtle watermark */}
                <div style={{ position: "relative", height: 265, marginBottom: 18 }}>
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 122,
                      fontWeight: 800,
                      color: "rgba(15, 23, 42, 0.06)",
                      letterSpacing: -4,
                      fontVariantNumeric: "tabular-nums",
                      pointerEvents: "none",
                    }}
                  >
                    ${Math.round(equity).toLocaleString("en-US")}
                  </div>

                  <svg width="680" height="255" viewBox="0 0 680 255" style={{ position: "relative", zIndex: 2 }}>
                    <defs>
                      <linearGradient id="volatileLossFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="rgba(220, 38, 38, 0.25)" />
                        <stop offset="100%" stopColor="rgba(220, 38, 38, 0.0)" />
                      </linearGradient>
                    </defs>
                    {[65, 130, 195].map((y) => (
                      <line
                        key={y}
                        x1="0"
                        y1={y}
                        x2="680"
                        y2={y}
                        stroke="rgba(15,23,42,0.07)"
                        strokeDasharray="6 6"
                        strokeWidth="2"
                      />
                    ))}
                    <path
                      d="M 30 45 C 120 35, 155 110, 230 92 C 305 74, 345 168, 435 148 C 515 130, 560 215, 660 218 L 660 255 L 30 255 Z"
                      fill="url(#volatileLossFill)"
                      style={{
                        clipPath: `inset(0 ${lossClipRight}% 0 0)`,
                      }}
                    />
                    <path
                      d={lossPath}
                      fill="none"
                      stroke="#DC2626"
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={lossLen}
                      strokeDashoffset={lossLen * (1 - drawP)}
                    />
                    <circle cx={lossPt.x} cy={lossPt.y} r={10} fill="#DC2626" />
                    <circle cx={lossPt.x} cy={lossPt.y} r={19} fill="rgba(220, 38, 38, 0.22)" />
                  </svg>
                </div>

                {/* Progress bar */}
                <div
                  style={{
                    height: 12,
                    borderRadius: 99,
                    background: "#F1F5F9",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${mcRisk}%`,
                      height: "100%",
                      borderRadius: 99,
                      background: "linear-gradient(90deg, #F97316 0%, #DC2626 100%)",
                    }}
                  />
                </div>
              </FrostedCard>
            </NullParent>

            {/* Detached Top Horizontal Trap Lock Bar (Zero overlap with title) */}
            <div style={{ position: "absolute", top: -6, left: 32 }}>
              <ExplodeSatellite
                triggerMs={11750}
                sceneStartMs={sceneStartMs}
                offsetX={-8}
                offsetY={-8}
                curve="backSoft"
              >
                <FrostedCard variant="white" width="auto" padding="12px 18px" borderRadius={20}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 13, fontWeight: 800, color: "#DC2626", marginRight: 4 }}>
                      AKTIF:
                    </span>
                    {trapList.map((t) => {
                      const active = currentMs >= t.ms;
                      return (
                        <div
                          key={t.label}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                            padding: "6px 12px",
                            borderRadius: 12,
                            background: active ? "#FEE2E2" : "#F8FAFC",
                          }}
                        >
                          <Lock size={13} color={active ? "#DC2626" : "#94A3B8"} />
                          <span style={{ fontSize: 15, fontWeight: 700, color: active ? "#991B1B" : "#64748B" }}>
                            {t.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </FrostedCard>
              </ExplodeSatellite>
            </div>

            {/* Detached Bottom-Right Floating Balance Alert Pill */}
            <div style={{ position: "absolute", bottom: 32, right: 20 }}>
              <ExplodeSatellite
                triggerMs={14800}
                sceneStartMs={sceneStartMs}
                offsetX={12}
                offsetY={10}
                curve="expoOut"
              >
                <FrostedCard variant="danger" width={290} padding="18px 22px" borderRadius={24}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#991B1B" }}>
                    Saldo Tersisa
                  </div>
                  <div
                    style={{
                      fontSize: 38,
                      fontWeight: 800,
                      color: "#DC2626",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    ${Math.round(equity).toLocaleString("en-US")}
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#B91C1C" }}>
                    Susah profit konsisten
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
// BEAT 4 (18280 - 29460ms): Dead-Centered EA Scalvex Bento Hero (Immediate Entrance!)
// -----------------------------------------------------------------------------
export const Beat4ScalvexHero: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const toggleFrame = Math.round(((22200 - sceneStartMs) / 1000) * fps);
  const toggleP = spring({
    frame: Math.max(0, frame - toggleFrame),
    fps,
    config: STYLE_THEME.springs.pop,
  });

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.25}
        autoMotionBlur={0.3}
        keyframes={[
          { ms: 18280, x: 0, y: 0, zoom: 0.98, curve: "expoOut" },
          { ms: 22200, x: 0, y: 0, zoom: 1.06, rotateY: 1.4, curve: "appleFluid" },
          { ms: 26500, x: 0, y: 0, zoom: 1.04, rotateY: -1.2, curve: "quintOut" },
        ]}
      >
        <div style={STAGE_STYLE}>
          {/* Centered vertical cluster with balanced gaps */}
          <div
            style={{
              position: "relative",
              width: 820,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 20,
            }}
          >
            {/* Top Pill */}
            <VoSyncedReveal
              triggerMs={sceneStartMs}
              sceneStartMs={sceneStartMs}
              direction="down"
              curve="expoOut"
              durationFrames={12}
            >
              <div
                style={{
                  padding: "10px 24px",
                  borderRadius: 999,
                  background: "rgba(255,255,255,0.94)",
                  border: "1.5px solid rgba(22, 163, 74, 0.24)",
                  boxShadow: STYLE_THEME.shadows.floatingPill,
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  fontSize: 19,
                  fontWeight: 700,
                  color: STYLE_THEME.colors.mintAccent,
                }}
              >
                <Sparkles size={19} /> SOLUSI OTOMATIS GOLD
              </div>
            </VoSyncedReveal>

            {/* Hero Card enters immediately at frame 0 so there is zero awkward delay */}
            <NullParent wiggle={{ freq: 0.08, ampX: 2, ampY: 4, ampRotate: 0.4 }}>
              <FrostedCard variant="mint" width={790} padding="34px 38px" borderRadius={34}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: 22,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                    <div
                      style={{
                        width: 64,
                        height: 64,
                        borderRadius: 20,
                        background: "linear-gradient(135deg, #16A34A 0%, #15803D 100%)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow: "0 12px 26px rgba(22, 163, 74, 0.28)",
                      }}
                    >
                      <Bot size={32} color="#FFFFFF" />
                    </div>
                    <div>
                      <div style={{ fontSize: 16, fontWeight: 700, color: "#15803D" }}>
                        EXPERT ADVISOR • XAU/USD
                      </div>
                      <div style={{ fontSize: 44, fontWeight: 800, color: "#0F172A", letterSpacing: -1.4 }}>
                        EA Scalvex
                      </div>
                    </div>
                  </div>

                  {/* Interactive Liquid Toggle */}
                  <div
                    style={{
                      width: 108,
                      height: 54,
                      borderRadius: 999,
                      background:
                        toggleP > 0.5
                          ? "linear-gradient(135deg, #16A34A 0%, #22C55E 100%)"
                          : "#CBD5E1",
                      padding: 6,
                      display: "flex",
                      alignItems: "center",
                      boxShadow: "inset 0 2px 6px rgba(0,0,0,0.14)",
                    }}
                  >
                    <div
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: "50%",
                        backgroundColor: "#FFFFFF",
                        boxShadow: "0 4px 12px rgba(15,23,42,0.20)",
                        transform: `translateX(${toggleP * 54}px)`,
                      }}
                    />
                  </div>
                </div>

                {/* Inner 2-column bright SaaS Bento tiles */}
                <div style={{ display: "flex", gap: 18 }}>
                  <div
                    style={{
                      flex: 1,
                      padding: "20px 22px",
                      borderRadius: 22,
                      background: "rgba(255,255,255,0.88)",
                      border: "1px solid rgba(255,255,255,0.98)",
                      boxShadow: "0 8px 20px rgba(15,23,42,0.05)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#15803D", fontWeight: 700, fontSize: 17 }}>
                      <ShieldCheck size={20} /> Anti-MC Guard
                    </div>
                    <div style={{ fontSize: 27, fontWeight: 800, color: "#0F172A", marginTop: 6 }}>
                      Active 24/7
                    </div>
                  </div>
                  <div
                    style={{
                      flex: 1,
                      padding: "20px 22px",
                      borderRadius: 22,
                      background: "rgba(255,255,255,0.88)",
                      border: "1px solid rgba(22,163,74,0.18)",
                      boxShadow: "0 8px 20px rgba(15,23,42,0.05)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#15803D", fontWeight: 700, fontSize: 17 }}>
                      <Cpu size={20} /> Market Mode
                    </div>
                    <div style={{ fontSize: 27, fontWeight: 800, color: "#0F172A", marginTop: 6 }}>
                      All Conditions
                    </div>
                  </div>
                </div>
              </FrostedCard>
            </NullParent>

            {/* Centered Bottom Badges Row */}
            <div style={{ display: "flex", gap: 20, width: 790, justifyContent: "center" }}>
              <VoSyncedReveal
                triggerMs={25180}
                sceneStartMs={sceneStartMs}
                direction="up"
                curve="backSoft"
                style={{ flex: 1 }}
              >
                <FrostedCard variant="white" width="100%" padding="16px 22px" borderRadius={22}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
                    <ShieldCheck size={22} color="#16A34A" />
                    <span style={{ fontSize: 19, fontWeight: 700, color: "#0F172A" }}>
                      Anti Margin Call
                    </span>
                  </div>
                </FrostedCard>
              </VoSyncedReveal>

              <VoSyncedReveal
                triggerMs={27380}
                sceneStartMs={sceneStartMs}
                direction="up"
                curve="elasticGentle"
                style={{ flex: 1 }}
              >
                <FrostedCard variant="white" width="100%" padding="16px 22px" borderRadius={22}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
                    <Zap size={22} color="#16A34A" />
                    <span style={{ fontSize: 19, fontWeight: 700, color: "#0F172A" }}>
                      Khusus Gold XAU
                    </span>
                  </div>
                </FrostedCard>
              </VoSyncedReveal>
            </div>

            <VirtualCursor
              fromX={740}
              fromY={360}
              toX={695}
              toY={135}
              startFrame={Math.max(0, toggleFrame - 14)}
              clickFrame={toggleFrame}
            />
          </div>
        </div>
      </CameraRig>
    </BeatShell>
  );
};

// -----------------------------------------------------------------------------
// BEAT 5 (29460 - 39340ms): Bull & Bear Adaptive Market Chart (Tooltips Properly Placed)
// -----------------------------------------------------------------------------
export const Beat5AdaptiveMarket: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = sceneStartMs + (frame / fps) * 1000;

  const bullP = interpolate(currentMs, [29800, 31600], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const bearP = interpolate(currentMs, [31800, 33400], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const bullPath = "M 30 220 C 140 210, 210 68, 340 58";
  const bearPath = "M 340 58 C 450 60, 505 262, 615 256 C 675 252, 710 155, 740 136";
  const bullLen = getLength(bullPath);
  const bearLen = getLength(bearPath);
  const bullPt = getPointAtLength(bullPath, bullLen * bullP) ?? { x: 30, y: 220 };
  const bearPt = getPointAtLength(bearPath, bearLen * bearP) ?? { x: 340, y: 58 };
  const bullClipRight = Math.max(0, ((340 - bullPt.x) / (340 - 30)) * 100);
  const winrate = useCounter(82.0, 94.6, 33600, 38200, sceneStartMs);

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.22}
        autoMotionBlur={0.3}
        keyframes={[
          { ms: 29460, x: 0, y: 0, zoom: 1.0, curve: "expoOut" },
          { ms: 30600, x: -24, y: -32, zoom: 1.08, rotate: -0.8, curve: "quintOut" },
          { ms: 32200, x: 26, y: 34, zoom: 1.08, rotate: 0.8, curve: "appleFluid" },
          { ms: 35000, x: 0, y: 0, zoom: 1.0, rotate: 0, curve: "expoOut" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <FrostedCard variant="white" width={840} padding="34px 38px" borderRadius={34}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700, color: "#15803D" }}>
                  ADAPTIVE ENGINE
                </div>
                <div style={{ fontSize: 31, fontWeight: 800, color: "#0F172A" }}>
                  Bull & Bear Market Sync
                </div>
              </div>
              <Activity size={32} color="#16A34A" />
            </div>

            <div style={{ position: "relative", height: 320, marginBottom: 20 }}>
              <svg width="760" height="310" viewBox="0 0 760 310">
                <defs>
                  <linearGradient id="bullFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgba(22, 163, 74, 0.20)" />
                    <stop offset="100%" stopColor="rgba(22, 163, 74, 0)" />
                  </linearGradient>
                </defs>
                {[80, 160, 240].map((y) => (
                  <line
                    key={y}
                    x1="0"
                    y1={y}
                    x2="760"
                    y2={y}
                    stroke="rgba(15,23,42,0.07)"
                    strokeDasharray="6 6"
                    strokeWidth="2"
                  />
                ))}

                <path
                  d="M 30 220 C 140 210, 210 68, 340 58 L 340 310 L 30 310 Z"
                  fill="url(#bullFill)"
                  style={{ clipPath: `inset(0 ${bullClipRight}% 0 0)` }}
                />

                <path
                  d={bullPath}
                  fill="none"
                  stroke="#16A34A"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={bullLen}
                  strokeDashoffset={bullLen * (1 - bullP)}
                />
                {bullP > 0 && bearP === 0 && (
                  <>
                    <circle cx={bullPt.x} cy={bullPt.y} r={9} fill="#16A34A" />
                    <circle cx={bullPt.x} cy={bullPt.y} r={17} fill="rgba(22, 163, 74, 0.25)" />
                  </>
                )}

                <path
                  d={bearPath}
                  fill="none"
                  stroke="#334155"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={bearLen}
                  strokeDashoffset={bearLen * (1 - bearP)}
                />
                {bearP > 0 && (
                  <>
                    <circle cx={bearPt.x} cy={bearPt.y} r={9} fill="#334155" />
                    <circle cx={bearPt.x} cy={bearPt.y} r={17} fill="rgba(51, 65, 85, 0.22)" />
                  </>
                )}
              </svg>

              {/* Bull Mode Badge positioned right beside the green peak */}
              <VoSyncedReveal
                triggerMs={30100}
                sceneStartMs={sceneStartMs}
                direction="down"
                curve="backSoft"
                style={{ position: "absolute", top: 10, left: 155 }}
              >
                <div
                  style={{
                    padding: "10px 18px",
                    borderRadius: 16,
                    background: "#16A34A",
                    color: "#FFFFFF",
                    fontWeight: 800,
                    fontSize: 18,
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    boxShadow: "0 12px 24px rgba(22, 163, 74, 0.30)",
                  }}
                >
                  <ArrowUpRight size={20} /> TERBANG: BUY MODE
                </div>
              </VoSyncedReveal>

              {/* Bear Mode Badge positioned cleanly beside the dip */}
              <VoSyncedReveal
                triggerMs={32000}
                sceneStartMs={sceneStartMs}
                direction="up"
                curve="backSoft"
                style={{ position: "absolute", bottom: 16, right: 64 }}
              >
                <div
                  style={{
                    padding: "10px 18px",
                    borderRadius: 16,
                    background: "#334155",
                    color: "#FFFFFF",
                    fontWeight: 800,
                    fontSize: 18,
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    boxShadow: "0 12px 24px rgba(15, 23, 42, 0.22)",
                  }}
                >
                  <ArrowDownRight size={20} color="#4ADE80" /> TURUN: HEDGE LOCK
                </div>
              </VoSyncedReveal>
            </div>

            <VoSyncedReveal
              triggerMs={34600}
              sceneStartMs={sceneStartMs}
              direction="up"
              curve="expoOut"
            >
              <div
                style={{
                  padding: "20px 26px",
                  borderRadius: 24,
                  background: "linear-gradient(135deg, #DCFCE7 0%, #BBF7D0 100%)",
                  border: "1px solid rgba(22, 163, 74, 0.22)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#14532D" }}>
                    Konsistensi Kinerja Sistem
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: "#0F172A" }}>
                    Adaptasi Otomatis Real-Time
                  </div>
                </div>
                <div
                  style={{
                    fontSize: 44,
                    fontWeight: 800,
                    color: "#15803D",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {winrate.toFixed(1)}%
                </div>
              </div>
            </VoSyncedReveal>
          </FrostedCard>
        </div>
      </CameraRig>
    </BeatShell>
  );
};

// -----------------------------------------------------------------------------
// BEAT 6 (39340 - 51060ms): Bright White Shield Gauge + Mint Profit Tracker
// -----------------------------------------------------------------------------
export const Beat6SecurityAndProfit: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const shield = useCounter(0, 99.2, 39600, 43400, sceneStartMs);
  const profit = useCounter(1200, 8450, 45000, 50200, sceneStartMs);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = sceneStartMs + (frame / fps) * 1000;
  const curveP = interpolate(currentMs, [44800, 50200], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const profitPath =
    "M 20 180 C 180 175, 320 150, 445 108 C 555 70, 640 38, 710 20";
  const profitLen = getLength(profitPath);
  const profitPt = getPointAtLength(profitPath, profitLen * curveP) ?? { x: 20, y: 180 };

  const arcLen = 2 * Math.PI * 50;
  const shieldProgress = shield / 100;

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.22}
        autoMotionBlur={0.3}
        keyframes={[
          { ms: 39340, x: 0, y: -32, zoom: 1.05, curve: "expoOut" },
          { ms: 45400, x: 0, y: 36, zoom: 1.06, curve: "appleFluid" },
        ]}
      >
        <div
          style={{
            ...STAGE_STYLE,
            flexDirection: "column",
            gap: 22,
          }}
        >
          {/* Top Card: Crisp White Glass Protection Shield (No Dark Green!) */}
          <FrostedCard variant="white" width={820} padding="26px 34px" borderRadius={30}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
                <div style={{ position: "relative", width: 116, height: 116 }}>
                  <svg width="116" height="116" viewBox="0 0 116 116">
                    <circle
                      cx="58"
                      cy="58"
                      r="50"
                      fill="none"
                      stroke="#E2E8F0"
                      strokeWidth="11"
                    />
                    <circle
                      cx="58"
                      cy="58"
                      r="50"
                      fill="none"
                      stroke="#16A34A"
                      strokeWidth="11"
                      strokeLinecap="round"
                      strokeDasharray={arcLen}
                      strokeDashoffset={arcLen * (1 - shieldProgress)}
                      transform="rotate(-90 58 58)"
                    />
                  </svg>
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 23,
                      fontWeight: 800,
                      color: "#0F172A",
                    }}
                  >
                    {shield.toFixed(0)}%
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#15803D" }}>
                    KEAMANAN TINGGI
                  </div>
                  <div style={{ fontSize: 29, fontWeight: 800, color: "#0F172A" }}>
                    Drawdown Protection
                  </div>
                  <div style={{ fontSize: 17, color: "#64748B", marginTop: 4 }}>
                    Menekan risiko rugi per transaksi
                  </div>
                </div>
              </div>
              <div
                style={{
                  padding: "10px 18px",
                  borderRadius: 16,
                  background: "#DCFCE7",
                  border: "1px solid rgba(22, 163, 74, 0.25)",
                  color: "#15803D",
                  fontWeight: 800,
                  fontSize: 17,
                }}
              >
                RISK ≤ 1.5%
              </div>
            </div>
          </FrostedCard>

          {/* Bottom Card enters smoothly right after top card settles, animates on VO */}
          <VoSyncedReveal
            triggerMs={41800}
            sceneStartMs={sceneStartMs}
            direction="up"
            curve="quintOut"
            durationFrames={16}
          >
            <FrostedCard variant="mint" width={820} padding="28px 36px" borderRadius={32}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#15803D" }}>
                    POTENSI PROFIT MAKSIMAL
                  </div>
                  <div style={{ fontSize: 29, fontWeight: 800, color: "#0F172A" }}>
                    Pantau Real-Time 24 Jam
                  </div>
                </div>
                <div
                  style={{
                    padding: "8px 16px",
                    borderRadius: 999,
                    background: "#16A34A",
                    color: "#FFFFFF",
                    fontSize: 16,
                    fontWeight: 700,
                  }}
                >
                  LIVE TRACKER
                </div>
              </div>

              <div style={{ position: "relative", height: 215 }}>
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 112,
                    fontWeight: 800,
                    color: "rgba(21, 128, 61, 0.12)",
                    letterSpacing: -4,
                    fontVariantNumeric: "tabular-nums",
                    pointerEvents: "none",
                  }}
                >
                  +${Math.round(profit).toLocaleString("en-US")}
                </div>

                <svg width="740" height="205" viewBox="0 0 740 205" style={{ position: "relative", zIndex: 2 }}>
                  <path
                    d={profitPath}
                    fill="none"
                    stroke="#15803D"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={profitLen}
                    strokeDashoffset={profitLen * (1 - curveP)}
                  />
                  {curveP > 0 && (
                    <>
                      <circle cx={profitPt.x} cy={profitPt.y} r={9} fill="#15803D" />
                      <circle cx={profitPt.x} cy={profitPt.y} r={18} fill="rgba(21, 128, 61, 0.24)" />
                    </>
                  )}
                </svg>

                <div
                  style={{
                    position: "absolute",
                    right: 14,
                    top: 10,
                    padding: "10px 20px",
                    borderRadius: 18,
                    background: "rgba(255,255,255,0.95)",
                    border: "1.5px solid rgba(22, 163, 74, 0.28)",
                    boxShadow: STYLE_THEME.shadows.floatingPill,
                    fontSize: 27,
                    fontWeight: 800,
                    color: "#15803D",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  +${Math.round(profit).toLocaleString("en-US")}
                </div>
              </div>
            </FrostedCard>
          </VoSyncedReveal>
        </div>
      </CameraRig>
    </BeatShell>
  );
};

// -----------------------------------------------------------------------------
// BEAT 7 (51060 - 63040ms): Bright White + Vibrant Mint 24/7 AI Desk Bento
// -----------------------------------------------------------------------------
export const Beat7Team247: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = sceneStartMs + (frame / fps) * 1000;
  const days = ["SEN", "SEL", "RAB", "KAM", "JUM", "SAB", "MIN"];

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.22}
        autoMotionBlur={0.3}
        keyframes={[
          { ms: 51060, x: 0, y: 0, zoom: 0.99, curve: "expoOut" },
          { ms: 57560, x: 18, y: 28, zoom: 1.07, rotate: -0.7, curve: "appleFluid" },
          { ms: 61200, x: 0, y: 8, zoom: 1.02, rotate: 0, curve: "quintOut" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div style={{ width: 830, display: "flex", flexDirection: "column", gap: 22 }}>
            <div style={{ display: "flex", gap: 22 }}>
              <FrostedCard variant="white" width="100%" padding="28px 30px" borderRadius={28} style={{ flex: 1.25 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
                  <div
                    style={{
                      width: 50,
                      height: 50,
                      borderRadius: 16,
                      background: "#DCFCE7",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <TrendingUp size={26} color="#15803D" />
                  </div>
                  <div style={{ fontSize: 17, fontWeight: 700, color: "#15803D" }}>
                    AI CONSULTANT DESK
                  </div>
                </div>
                <div style={{ fontSize: 29, fontWeight: 800, color: "#0F172A", lineHeight: 1.2 }}>
                  Tim Konsultan Keuangan Pribadi
                </div>
              </FrostedCard>

              <VoSyncedReveal
                triggerMs={56200}
                sceneStartMs={sceneStartMs}
                direction="right"
                curve="backSoft"
                style={{ flex: 0.9 }}
              >
                <FrostedCard
                  variant="mint"
                  width="100%"
                  padding="28px 26px"
                  borderRadius={28}
                  style={{
                    background: "linear-gradient(145deg, #16A34A 0%, #22C55E 100%)",
                    border: "1.5px solid rgba(255,255,255,0.45)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#DCFCE7", fontSize: 16, fontWeight: 700 }}>
                    <Clock size={19} /> NON-STOP
                  </div>
                  <div style={{ fontSize: 52, fontWeight: 800, color: "#FFFFFF", marginTop: 8, letterSpacing: -1.5 }}>
                    24/7
                  </div>
                  <div style={{ fontSize: 17, color: "#ECFDF5", fontWeight: 600 }}>
                    Kerja tanpa lelah
                  </div>
                </FrostedCard>
              </VoSyncedReveal>
            </div>

            <VoSyncedReveal
              triggerMs={57800}
              sceneStartMs={sceneStartMs}
              direction="up"
              curve="quintOut"
            >
              <FrostedCard variant="white" width={830} padding="28px 32px" borderRadius={30}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 22, fontWeight: 800, color: "#0F172A" }}>
                    <Calendar size={24} color="#16A34A" /> Jadwal Profit Mingguan
                  </div>
                  <div style={{ fontSize: 17, fontWeight: 700, color: "#15803D" }}>
                    7 Hari Penuh
                  </div>
                </div>
                <div style={{ display: "flex", gap: 12, justifyContent: "space-between" }}>
                  {days.map((d, idx) => {
                    const activeAtMs = 58800 + idx * 180;
                    const active = currentMs >= activeAtMs;
                    return (
                      <div
                        key={d}
                        style={{
                          flex: 1,
                          padding: "16px 8px",
                          borderRadius: 20,
                          background: active
                            ? "linear-gradient(155deg, #16A34A 0%, #15803D 100%)"
                            : "#F8FAFC",
                          border: active
                            ? "1.5px solid #22C55E"
                            : "1px solid rgba(15,23,42,0.08)",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          gap: 8,
                          transform: active ? "scale(1.04)" : "scale(0.97)",
                          boxShadow: active
                            ? "0 12px 22px rgba(22, 163, 74, 0.26)"
                            : "none",
                        }}
                      >
                        <span
                          style={{
                            fontSize: 15,
                            fontWeight: 700,
                            color: active ? "#FFFFFF" : "#64748B",
                          }}
                        >
                          {d}
                        </span>
                        <CheckCircle2
                          size={24}
                          color={active ? "#FFFFFF" : "#CBD5E1"}
                        />
                      </div>
                    );
                  })}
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
// BEAT 8 (63040 - 74500ms): Bright White Apple Titanium Phone UI + 5-Day CTA
// -----------------------------------------------------------------------------
export const Beat8MobileCta: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = sceneStartMs + (frame / fps) * 1000;
  const clickFrame = Math.round(((68400 - sceneStartMs) / 1000) * fps);
  const clicked = frame >= clickFrame;

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.22}
        autoMotionBlur={0.3}
        keyframes={[
          { ms: 63040, x: 0, y: 0, zoom: 1.0, rotateY: -1.5, curve: "expoOut" },
          { ms: 67700, x: 0, y: 0, zoom: 1.06, rotateY: 1, curve: "appleFluid" },
          { ms: 70600, x: 0, y: 0, zoom: 1.08, rotateY: 0, curve: "quintOut" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div
            style={{
              position: "relative",
              width: 820,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 20,
            }}
          >
            <NullParent wiggle={{ freq: 0.08, ampX: 2, ampY: 4, ampRotate: 0.4 }}>
              <FrostedCard variant="white" width={550} padding="28px 32px" borderRadius={40}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 16,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <Smartphone size={22} color="#16A34A" />
                    <span style={{ fontSize: 17, fontWeight: 800, color: "#334155" }}>
                      SCALVEX MOBILE
                    </span>
                  </div>
                  <span
                    style={{
                      padding: "6px 14px",
                      borderRadius: 999,
                      background: "#DCFCE7",
                      color: "#15803D",
                      fontSize: 14,
                      fontWeight: 800,
                    }}
                  >
                    AUTO ON
                  </span>
                </div>

                <div
                  style={{
                    padding: "20px 24px",
                    borderRadius: 24,
                    background: "linear-gradient(145deg, #F0FDF4 0%, #DCFCE7 100%)",
                    border: "1px solid rgba(22, 163, 74, 0.20)",
                    marginBottom: 18,
                  }}
                >
                  <div style={{ fontSize: 16, color: "#15803D", fontWeight: 700 }}>
                    Profit Gold Minggu Ini
                  </div>
                  <div style={{ fontSize: 50, fontWeight: 800, color: "#0F172A", letterSpacing: -1.5 }}>
                    +$1,420.50
                  </div>
                </div>

                <VoSyncedReveal
                  triggerMs={67500}
                  sceneStartMs={sceneStartMs}
                  direction="up"
                  curve="backSoft"
                >
                  <div style={{ marginBottom: 18 }}>
                    <div style={{ fontSize: 16, fontWeight: 700, color: "#334155", marginBottom: 10 }}>
                      Buktikan Dalam 5 Hari
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      {[1, 2, 3, 4, 5].map((day) => {
                        const on = currentMs >= 67800 + day * 220;
                        return (
                          <div
                            key={day}
                            style={{
                              flex: 1,
                              height: 40,
                              borderRadius: 12,
                              background: on ? "#16A34A" : "#F1F5F9",
                              color: on ? "#FFFFFF" : "#64748B",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: 16,
                              fontWeight: 800,
                            }}
                          >
                            H-{day}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </VoSyncedReveal>

                <div
                  style={{
                    width: "100%",
                    padding: "18px 24px",
                    borderRadius: 20,
                    background: clicked
                      ? "linear-gradient(135deg, #22C55E 0%, #16A34A 100%)"
                      : "linear-gradient(135deg, #16A34A 0%, #15803D 100%)",
                    color: "#FFFFFF",
                    textAlign: "center",
                    fontSize: 22,
                    fontWeight: 800,
                    boxShadow: "0 14px 30px rgba(22, 163, 74, 0.34)",
                    transform: clicked ? "scale(0.98)" : "scale(1)",
                  }}
                >
                  EA Scalvex Anti-MC
                </div>
              </FrostedCard>
            </NullParent>

            <VoSyncedReveal
              triggerMs={70460}
              sceneStartMs={sceneStartMs}
              direction="scale"
              curve="expoOut"
              durationFrames={14}
            >
              <FrostedCard variant="mint" width={660} padding="18px 28px" borderRadius={24}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ fontSize: 24, fontWeight: 800, color: "#0F172A" }}>
                    EA Scalvex
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: "#15803D" }}>
                    Robot Trading Canggih Anti-MC
                  </div>
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            <VirtualCursor
              fromX={560}
              fromY={470}
              toX={435}
              toY={365}
              startFrame={Math.max(0, clickFrame - 14)}
              clickFrame={clickFrame}
            />
          </div>
        </div>
      </CameraRig>
    </BeatShell>
  );
};
