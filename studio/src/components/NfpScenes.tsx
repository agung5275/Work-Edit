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
  ArrowLeftRight,
  ArrowUpRight,
  BellRing,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  Flame,
  Gauge,
  Globe,
  Landmark,
  Lock,
  ShieldAlert,
  Sparkles,
  TrendingDown,
  TrendingUp,
  UserCheck,
  Users,
  Wallet,
  XCircle,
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
  top: 465,
  bottom: 485,
  left: 0,
  right: 0,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

// -----------------------------------------------------------------------------
// BEAT 1 (0 - 7233ms): Hook — Data Penggerak Emas Dalam Hitungan Detik (NFP)
// Concept: Dark Obsidian Volatility Terminal + Live XAU/USD Flash Spike + Satellites
// -----------------------------------------------------------------------------
const GOLD_SPIKE_PATH =
  "M 0 155 L 75 152 L 135 160 L 200 144 L 255 150 L 305 148 L 350 92 L 395 110 L 455 34 L 520 46 L 600 16";

export const Beat1NfpHook: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const frame = useCurrentFrame();
  const goldPrice = useCounter(2642.4, 2698.8, 2800, 5600, sceneStartMs);
  const pathProgress = useMsProgress(1800, 3400, sceneStartMs, "expoOut");
  const pathLen = getLength(GOLD_SPIKE_PATH);
  const tip = getPointAtLength(
    GOLD_SPIKE_PATH,
    Math.max(1, pathProgress * pathLen),
  );
  const pulse = 0.65 + 0.35 * Math.sin(frame * 0.25);

  return (
    <BeatShell durationInFrames={durationInFrames} immediateStart>
      <CameraRig
        drift={0.28}
        autoMotionBlur={0.35}
        keyframes={[
          { ms: 0, x: 0, y: 0, zoom: 1.0, rotateY: -1.5, curve: "expoOut" },
          { ms: 3200, x: 14, y: -10, zoom: 1.05, rotateY: 1.4, curve: "appleFluid" },
          { ms: 6200, x: -6, y: 6, zoom: 1.08, rotate: -0.6, curve: "quintOut" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div
            style={{
              position: "relative",
              width: 900,
              height: 760,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <NullParent wiggle={{ freq: 0.075, ampX: 3, ampY: 4, ampRotate: 0.45 }}>
              <DepthLayer depth={0.95}>
                <FrostedCard variant="dark" width={760} padding="36px 40px">
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: 20,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      <div
                        style={{
                          width: 50,
                          height: 50,
                          borderRadius: 15,
                          background: "rgba(250, 204, 21, 0.16)",
                          border: "1.5px solid rgba(250, 204, 21, 0.38)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <TrendingUp size={25} color="#FACC15" />
                      </div>
                      <div>
                        <div
                          style={{
                            fontSize: 16,
                            fontWeight: 700,
                            color: "#94A3B8",
                            letterSpacing: 1,
                          }}
                        >
                          XAU / USD • GOLD SPOT
                        </div>
                        <div
                          style={{
                            fontSize: 28,
                            fontWeight: 800,
                            color: "#F8FAFC",
                          }}
                        >
                          Lonjakan Volatilitas Pasar
                        </div>
                      </div>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        padding: "8px 16px",
                        borderRadius: 999,
                        background: "rgba(34, 197, 94, 0.16)",
                        border: "1px solid rgba(74, 222, 128, 0.42)",
                        color: "#4ADE80",
                        fontSize: 16,
                        fontWeight: 800,
                      }}
                    >
                      <span
                        style={{
                          width: 9,
                          height: 9,
                          borderRadius: "50%",
                          background: "#4ADE80",
                          opacity: pulse,
                        }}
                      />
                      HIGH IMPACT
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
                    <div
                      style={{
                        fontSize: 66,
                        fontWeight: 800,
                        color: "#F8FAFC",
                        letterSpacing: -2,
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      ${goldPrice.toFixed(2)}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        padding: "8px 18px",
                        borderRadius: 14,
                        background: "rgba(74, 222, 128, 0.16)",
                        color: "#4ADE80",
                        fontSize: 22,
                        fontWeight: 800,
                      }}
                    >
                      <ArrowUpRight size={22} />
                      +56.4 Pips
                    </div>
                  </div>

                  <svg width="100%" height="190" viewBox="0 0 600 185">
                    <defs>
                      <linearGradient id="goldAreaDark" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="rgba(74, 222, 128, 0.34)" />
                        <stop offset="100%" stopColor="rgba(74, 222, 128, 0)" />
                      </linearGradient>
                    </defs>
                    <line
                      x1="0"
                      y1="148"
                      x2="600"
                      y2="148"
                      stroke="rgba(148, 163, 184, 0.25)"
                      strokeDasharray="6 6"
                      strokeWidth="1.5"
                    />
                    <path
                      d={`${GOLD_SPIKE_PATH} L 600 185 L 0 185 Z`}
                      fill="url(#goldAreaDark)"
                      opacity={pathProgress}
                    />
                    <path
                      d={GOLD_SPIKE_PATH}
                      fill="none"
                      stroke="#4ADE80"
                      strokeWidth="5.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray={pathLen}
                      strokeDashoffset={pathLen * (1 - pathProgress)}
                    />
                    {tip && pathProgress > 0.05 && (
                      <>
                        <circle
                          cx={tip.x}
                          cy={tip.y}
                          r={14 * pulse}
                          fill="rgba(74, 222, 128, 0.28)"
                        />
                        <circle
                          cx={tip.x}
                          cy={tip.y}
                          r={7}
                          fill="#4ADE80"
                          stroke="#0F172A"
                          strokeWidth="3"
                        />
                      </>
                    )}
                  </svg>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginTop: 10,
                      fontSize: 15,
                      fontWeight: 600,
                      color: "#94A3B8",
                    }}
                  >
                    <span>Pre-Release</span>
                    <span style={{ color: "#FACC15", fontWeight: 700 }}>
                      ⚡ 19:30 WIB Release Spike
                    </span>
                    <span>+15 Detik</span>
                  </div>
                </FrostedCard>
              </DepthLayer>
            </NullParent>

            {/* Satellite 1: US Economy */}
            <div style={{ position: "absolute", top: 38, left: 26 }}>
              <ExplodeSatellite
                triggerMs={1100}
                sceneStartMs={sceneStartMs}
                offsetX={-14}
                offsetY={-14}
                curve="backSoft"
              >
                <FrostedCard variant="white" width={295} padding="15px 20px" borderRadius={22}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 12,
                        background: "#DCFCE7",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Globe size={21} color="#15803D" />
                    </div>
                    <div>
                      <div style={{ fontSize: 18, fontWeight: 800, color: "#0F172A" }}>
                        Data Ekonomi AS
                      </div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: "#64748B" }}>
                        USD Macro Catalyst
                      </div>
                    </div>
                  </div>
                </FrostedCard>
              </ExplodeSatellite>
            </div>

            {/* Satellite 2: Seconds flash */}
            <div style={{ position: "absolute", top: 38, right: 26 }}>
              <ExplodeSatellite
                triggerMs={4700}
                sceneStartMs={sceneStartMs}
                offsetX={16}
                offsetY={-14}
                curve="elasticGentle"
              >
                <FrostedCard variant="danger" width={285} padding="15px 20px" borderRadius={22}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 12,
                        background: "#DC2626",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Zap size={21} color="#FFFFFF" />
                    </div>
                    <div>
                      <div style={{ fontSize: 18, fontWeight: 800, color: "#991B1B" }}>
                        Hitungan Detik
                      </div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: "#B91C1C" }}>
                        Reaksi Harga Instan
                      </div>
                    </div>
                  </div>
                </FrostedCard>
              </ExplodeSatellite>
            </div>

            {/* Satellite 3: NFP Hero Reveal Pill */}
            <div style={{ position: "absolute", bottom: 30, left: "50%", transform: "translateX(-50%)" }}>
              <VoSyncedReveal
                triggerMs={6100}
                sceneStartMs={sceneStartMs}
                direction="scale"
                durationFrames={14}
                curve="elasticGentle"
              >
                <FrostedCard variant="mint" width={470} padding="18px 28px" borderRadius={999}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 14,
                    }}
                  >
                    <Sparkles size={24} color="#15803D" />
                    <span
                      style={{
                        fontSize: 28,
                        fontWeight: 800,
                        color: "#14532D",
                        letterSpacing: 0.4,
                      }}
                    >
                      NAMANYA: NFP
                    </span>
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
// BEAT 2 (7233 - 15767ms): Definisi — Non-Farm Payrolls (Bento 2-Column + Excluded)
// Concept: Top Mint Definition Banner + Split Bento (Labor Counter vs Farm Excluded)
// -----------------------------------------------------------------------------
export const Beat2DefinitionBento: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const jobsCount = useCounter(165, 228, 10960, 13800, sceneStartMs);
  const slashProgress = useMsProgress(14460, 450, sceneStartMs, "expoOut");

  const sectors = [
    { label: "Teknologi & Jasa", val: "+84K", w: 86 },
    { label: "Kesehatan", val: "+62K", w: 68 },
    { label: "Manufaktur & Ritel", val: "+52K", w: 56 },
  ];

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.25}
        autoMotionBlur={0.3}
        keyframes={[
          { ms: 0, x: 0, y: 0, zoom: 1.0, rotateY: 1.5, curve: "expoOut" },
          { ms: 3800, x: -12, y: 6, zoom: 1.04, rotateY: -1.0, curve: "appleFluid" },
          { ms: 7200, x: 14, y: 12, zoom: 1.06, rotateY: -1.6, curve: "quintOut" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div
            style={{
              width: 880,
              display: "flex",
              flexDirection: "column",
              gap: 24,
              alignItems: "center",
            }}
          >
            {/* Header Bento Tile */}
            <VoSyncedReveal
              triggerMs={7320}
              sceneStartMs={sceneStartMs}
              direction="down"
              durationFrames={14}
              curve="expoOut"
            >
              <FrostedCard variant="mint" width={860} padding="28px 34px">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                    <div
                      style={{
                        width: 56,
                        height: 56,
                        borderRadius: 16,
                        background: "#15803D",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#FFFFFF",
                      }}
                    >
                      <Landmark size={28} />
                    </div>
                    <div>
                      <div style={{ fontSize: 16, fontWeight: 700, color: "#15803D" }}>
                        US BUREAU OF LABOR STATISTICS
                      </div>
                      <div style={{ fontSize: 38, fontWeight: 800, color: "#0F172A" }}>
                        Non-Farm Payrolls (NFP)
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      padding: "10px 18px",
                      borderRadius: 14,
                      background: "rgba(255,255,255,0.7)",
                      border: "1px solid rgba(22, 163, 74, 0.25)",
                      fontSize: 18,
                      fontWeight: 800,
                      color: "#14532D",
                    }}
                  >
                    🇺🇸 USA
                  </div>
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            {/* Bottom 2-Column Bento Split */}
            <div
              style={{
                width: 860,
                display: "flex",
                gap: 22,
                alignItems: "stretch",
              }}
            >
              {/* Left: Included Non-Farm Labor */}
              <VoSyncedReveal
                triggerMs={10960}
                sceneStartMs={sceneStartMs}
                direction="left"
                durationFrames={15}
                curve="quintOut"
              >
                <FrostedCard variant="white" width={475} padding="28px 30px">
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: 14,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <Users size={22} color="#15803D" />
                      <span style={{ fontSize: 18, fontWeight: 800, color: "#0F172A" }}>
                        Perubahan Tenaga Kerja
                      </span>
                    </div>
                    <CheckCircle2 size={22} color="#16A34A" />
                  </div>

                  <div
                    style={{
                      fontSize: 54,
                      fontWeight: 800,
                      color: "#15803D",
                      letterSpacing: -1.5,
                      fontVariantNumeric: "tabular-nums",
                      marginBottom: 18,
                    }}
                  >
                    +{Math.round(jobsCount)},000{" "}
                    <span style={{ fontSize: 22, color: "#475569", fontWeight: 700 }}>
                      Jobs
                    </span>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    {sectors.map((sec, idx) => {
                      const barScale = spring({
                        frame: Math.max(0, frame - (38 + idx * 8)),
                        fps,
                        config: STYLE_THEME.springs.snappy,
                      });
                      return (
                        <div key={sec.label}>
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              fontSize: 15,
                              fontWeight: 700,
                              color: "#334155",
                              marginBottom: 5,
                            }}
                          >
                            <span>{sec.label}</span>
                            <span style={{ color: "#15803D" }}>{sec.val}</span>
                          </div>
                          <div
                            style={{
                              height: 9,
                              borderRadius: 99,
                              background: "rgba(15, 23, 42, 0.08)",
                              overflow: "hidden",
                            }}
                          >
                            <div
                              style={{
                                width: `${sec.w * barScale}%`,
                                height: "100%",
                                borderRadius: 99,
                                background:
                                  "linear-gradient(90deg, #16A34A 0%, #4ADE80 100%)",
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </FrostedCard>
              </VoSyncedReveal>

              {/* Right: Excluded Farm Sector */}
              <VoSyncedReveal
                triggerMs={14000}
                sceneStartMs={sceneStartMs}
                direction="right"
                durationFrames={15}
                curve="backSoft"
              >
                <FrostedCard variant="danger" width={363} padding="28px 28px">
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      height: 295,
                      position: "relative",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <span
                        style={{
                          padding: "6px 14px",
                          borderRadius: 999,
                          background: "#DC2626",
                          color: "#FFFFFF",
                          fontSize: 14,
                          fontWeight: 800,
                          letterSpacing: 0.6,
                        }}
                      >
                        DIKECUALIKAN
                      </span>
                      <XCircle size={26} color="#DC2626" />
                    </div>

                    <div style={{ textAlign: "center", position: "relative" }}>
                      <div
                        style={{
                          width: 82,
                          height: 82,
                          borderRadius: 24,
                          background: "rgba(220, 38, 38, 0.14)",
                          border: "2px solid rgba(220, 38, 38, 0.28)",
                          margin: "0 auto 14px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 38,
                        }}
                      >
                        🌾
                      </div>
                      <div style={{ fontSize: 28, fontWeight: 800, color: "#991B1B" }}>
                        Sektor Pertanian
                      </div>
                      <div style={{ fontSize: 16, fontWeight: 600, color: "#B91C1C", marginTop: 4 }}>
                        Non-Farm = Di Luar Pertanian
                      </div>

                      {/* Animated Diagonal Strike */}
                      <svg
                        width="280"
                        height="120"
                        viewBox="0 0 280 120"
                        style={{
                          position: "absolute",
                          top: 10,
                          left: "50%",
                          transform: "translateX(-50%)",
                          pointerEvents: "none",
                        }}
                      >
                        <line
                          x1="28"
                          y1="96"
                          x2={28 + 224 * slashProgress}
                          y2={96 - 72 * slashProgress}
                          stroke="#DC2626"
                          strokeWidth="7"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>

                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 700,
                        color: "#991B1B",
                        textAlign: "center",
                        opacity: 0.85,
                      }}
                    >
                      Musiman tidak dihitung NFP
                    </div>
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
// BEAT 3 (15767 - 21800ms): Jadwal Rilis — Tiap Bulan & Fokus Trader/Investor
// Concept: Apple Economic Calendar Card + VirtualCursor Click + Persona Pills
// -----------------------------------------------------------------------------
export const Beat3CalendarWatch: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const frame = useCurrentFrame();
  const days = ["M", "S", "S", "R", "K", "J", "S"];
  const dates = Array.from({ length: 21 }, (_, i) => i + 1);
  const firstFriday = 6; // Highlighted Friday release day
  const clickGlow = useMsProgress(17200, 400, sceneStartMs, "backSoft");

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.25}
        autoMotionBlur={0.3}
        keyframes={[
          { ms: 0, x: 0, y: 0, zoom: 1.0, rotateX: 2, curve: "expoOut" },
          { ms: 2600, x: 16, y: -12, zoom: 1.06, rotateX: 0, curve: "appleFluid" },
          { ms: 5200, x: 0, y: 12, zoom: 1.03, rotateY: 1.2, curve: "quintOut" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div
            style={{
              position: "relative",
              width: 900,
              height: 760,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <NullParent wiggle={{ freq: 0.06, ampX: 2.5, ampY: 3.5, ampRotate: 0.35 }}>
              <FrostedCard variant="white" width={720} padding="32px 36px">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: 22,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 14,
                        background: "#DCFCE7",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Calendar size={24} color="#15803D" />
                    </div>
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: "#64748B" }}>
                        JADWAL RILIS RUTIN
                      </div>
                      <div style={{ fontSize: 28, fontWeight: 800, color: "#0F172A" }}>
                        Dirilis Setiap Bulan
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 7,
                      padding: "8px 16px",
                      borderRadius: 999,
                      background: "#0F172A",
                      color: "#FFFFFF",
                      fontSize: 16,
                      fontWeight: 700,
                    }}
                  >
                    <Clock size={16} color="#4ADE80" />
                    Jumat Pertama
                  </div>
                </div>

                {/* Calendar Header */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(7, 1fr)",
                    gap: 10,
                    marginBottom: 10,
                    textAlign: "center",
                    fontSize: 15,
                    fontWeight: 700,
                    color: "#64748B",
                  }}
                >
                  {days.map((d, idx) => (
                    <div key={idx}>{d}</div>
                  ))}
                </div>

                {/* Calendar Grid */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(7, 1fr)",
                    gap: 10,
                  }}
                >
                  {dates.map((d) => {
                    const isNfp = d === firstFriday;
                    const active = isNfp && clickGlow > 0.1;
                    return (
                      <div
                        key={d}
                        style={{
                          height: 62,
                          borderRadius: 16,
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center",
                          background: active
                            ? "linear-gradient(135deg, #16A34A 0%, #15803D 100%)"
                            : isNfp
                              ? "rgba(22, 163, 74, 0.16)"
                              : "rgba(15, 23, 42, 0.04)",
                          border: isNfp
                            ? "2px solid #16A34A"
                            : "1px solid rgba(15, 23, 42, 0.06)",
                          color: active ? "#FFFFFF" : "#0F172A",
                          fontSize: 20,
                          fontWeight: isNfp ? 800 : 600,
                          boxShadow: active
                            ? "0 12px 26px rgba(22, 163, 74, 0.35)"
                            : "none",
                          transform: active
                            ? `scale(${1 + 0.08 * Math.sin(frame * 0.18)})`
                            : "scale(1)",
                        }}
                      >
                        <span>{d}</span>
                        {isNfp && (
                          <span
                            style={{
                              fontSize: 11,
                              fontWeight: 800,
                              letterSpacing: 0.5,
                              color: active ? "#DCFCE7" : "#15803D",
                            }}
                          >
                            NFP
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </FrostedCard>

              {/* Virtual cursor clicking the NFP Friday cell */}
              <VirtualCursor
                fromX={560}
                fromY={380}
                toX={535}
                toY={210}
                startFrame={18}
                clickFrame={43}
              />
            </NullParent>

            {/* Satellite: Indikator Penting */}
            <div style={{ position: "absolute", top: 34, left: 32 }}>
              <ExplodeSatellite
                triggerMs={19080}
                sceneStartMs={sceneStartMs}
                offsetX={-12}
                offsetY={-12}
                curve="backSoft"
              >
                <FrostedCard variant="mint" width={310} padding="14px 20px" borderRadius={22}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <BellRing size={22} color="#15803D" />
                    <div>
                      <div style={{ fontSize: 18, fontWeight: 800, color: "#14532D" }}>
                        Indikator Penting
                      </div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: "#15803D" }}>
                        ★★★ High Impact
                      </div>
                    </div>
                  </div>
                </FrostedCard>
              </ExplodeSatellite>
            </div>

            {/* Satellite: Trader & Investor */}
            <div style={{ position: "absolute", bottom: 28, right: 30 }}>
              <ExplodeSatellite
                triggerMs={20400}
                sceneStartMs={sceneStartMs}
                offsetX={14}
                offsetY={12}
                curve="elasticGentle"
              >
                <FrostedCard variant="dark" width={400} padding="16px 22px" borderRadius={22}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <div
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: 12,
                        background: "rgba(74, 222, 128, 0.18)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Briefcase size={22} color="#4ADE80" />
                    </div>
                    <div>
                      <div style={{ fontSize: 18, fontWeight: 800, color: "#F8FAFC" }}>
                        Trader & Investor Global
                      </div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: "#94A3B8" }}>
                        Semua memantau angka ini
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
// BEAT 4 (21800 - 29667ms): Kaitan Ekonomi AS & Ekspektasi Suku Bunga The Fed
// Concept: Causal Node Pipeline + Animated Dashed Connector + Radial Fed Gauge
// -----------------------------------------------------------------------------
export const Beat4FedPipelineGauge: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const frame = useCurrentFrame();
  const gaugeProgress = useMsProgress(27280, 1400, sceneStartMs, "backSoft");
  const angle = interpolate(gaugeProgress, [0, 1], [-72, 34]);
  const dashOffset = -(frame * 2.2) % 36;

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.22}
        autoMotionBlur={0.3}
        keyframes={[
          { ms: 0, x: 0, y: -24, zoom: 1.0, curve: "expoOut" },
          { ms: 4200, x: 0, y: 18, zoom: 1.04, curve: "appleFluid" },
          { ms: 7200, x: 0, y: 34, zoom: 1.07, curve: "quintOut" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div
            style={{
              width: 820,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 10,
            }}
          >
            {/* Node 1: Question Pill */}
            <VoSyncedReveal
              triggerMs={21980}
              sceneStartMs={sceneStartMs}
              direction="scale"
              durationFrames={12}
              curve="backSoft"
            >
              <FrostedCard variant="white" width={360} padding="14px 26px" borderRadius={999}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 10,
                    fontSize: 24,
                    fontWeight: 800,
                    color: "#0F172A",
                  }}
                >
                  <Activity size={23} color="#16A34A" />
                  KENAPA PENTING?
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            {/* Connector 1 */}
            <svg width="24" height="44" viewBox="0 0 24 44">
              <line
                x1="12"
                y1="0"
                x2="12"
                y2="44"
                stroke="#16A34A"
                strokeWidth="4"
                strokeDasharray="7 5"
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
              />
            </svg>

            {/* Node 2: US Economy Health */}
            <VoSyncedReveal
              triggerMs={24400}
              sceneStartMs={sceneStartMs}
              direction="up"
              durationFrames={15}
              curve="quintOut"
            >
              <FrostedCard variant="mint" width={720} padding="26px 32px">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                    <div
                      style={{
                        width: 54,
                        height: 54,
                        borderRadius: 16,
                        background: "#15803D",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Globe size={28} color="#FFFFFF" />
                    </div>
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: "#15803D" }}>
                        GAMBARAN MAKRO
                      </div>
                      <div style={{ fontSize: 28, fontWeight: 800, color: "#0F172A" }}>
                        Kondisi Ekonomi Amerika
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      padding: "8px 16px",
                      borderRadius: 12,
                      background: "rgba(255,255,255,0.72)",
                      fontSize: 16,
                      fontWeight: 800,
                      color: "#14532D",
                    }}
                  >
                    GDP & Jobs Pulse
                  </div>
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            {/* Connector 2 */}
            <svg width="24" height="44" viewBox="0 0 24 44">
              <line
                x1="12"
                y1="0"
                x2="12"
                y2="44"
                stroke="#16A34A"
                strokeWidth="4"
                strokeDasharray="7 5"
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
              />
            </svg>

            {/* Node 3: The Fed Interest Rate Radial Gauge */}
            <VoSyncedReveal
              triggerMs={26900}
              sceneStartMs={sceneStartMs}
              direction="up"
              durationFrames={16}
              curve="appleFluid"
            >
              <FrostedCard variant="dark" width={720} padding="30px 34px">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div style={{ width: 360 }}>
                    <div
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 8,
                        padding: "6px 14px",
                        borderRadius: 999,
                        background: "rgba(74, 222, 128, 0.16)",
                        color: "#4ADE80",
                        fontSize: 14,
                        fontWeight: 800,
                        marginBottom: 12,
                      }}
                    >
                      <Landmark size={15} />
                      THE FED • FOMC
                    </div>
                    <div
                      style={{
                        fontSize: 32,
                        fontWeight: 800,
                        color: "#F8FAFC",
                        lineHeight: 1.2,
                      }}
                    >
                      Ekspektasi Suku Bunga
                    </div>
                    <div
                      style={{
                        fontSize: 17,
                        fontWeight: 500,
                        color: "#94A3B8",
                        marginTop: 8,
                      }}
                    >
                      Menjadi kompas kebijakan moneter AS berikutnya
                    </div>
                  </div>

                  {/* Semi-Circle Radial Gauge */}
                  <div
                    style={{
                      width: 240,
                      height: 155,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <svg width="220" height="128" viewBox="0 0 220 128">
                      <defs>
                        <linearGradient id="fedGaugeGrad" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#38BDF8" />
                          <stop offset="50%" stopColor="#4ADE80" />
                          <stop offset="100%" stopColor="#F59E0B" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M 24 108 A 86 86 0 0 1 196 108"
                        fill="none"
                        stroke="rgba(148, 163, 184, 0.22)"
                        strokeWidth="16"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 24 108 A 86 86 0 0 1 196 108"
                        fill="none"
                        stroke="url(#fedGaugeGrad)"
                        strokeWidth="16"
                        strokeLinecap="round"
                        strokeDasharray="270"
                        strokeDashoffset={270 * (1 - 0.72 * gaugeProgress)}
                      />
                      <g transform={`translate(110, 108) rotate(${angle})`}>
                        <line
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="-68"
                          stroke="#F8FAFC"
                          strokeWidth="5"
                          strokeLinecap="round"
                        />
                        <circle cx="0" cy="0" r="10" fill="#4ADE80" />
                      </g>
                    </svg>
                    <div
                      style={{
                        fontSize: 15,
                        fontWeight: 800,
                        color: "#4ADE80",
                        marginTop: -4,
                      }}
                    >
                      RATE EXPECTATION
                    </div>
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
// BEAT 5 (29667 - 38067ms): Cara Baca — NFP Lebih Tinggi Dari Perkiraan
// Concept: Interactive Forecast vs Actual Bar Race + Strong Labor Stamp
// -----------------------------------------------------------------------------
export const Beat5BeatForecastBar: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const forecastW = useMsProgress(31660, 750, sceneStartMs, "quintOut");
  const actualW = useMsProgress(32300, 1100, sceneStartMs, "backSoft");
  const actualNum = useCounter(0, 256, 32300, 34200, sceneStartMs);

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.24}
        autoMotionBlur={0.3}
        keyframes={[
          { ms: 0, x: 0, y: 0, zoom: 1.0, rotateY: -1.2, curve: "expoOut" },
          { ms: 3400, x: 18, y: -6, zoom: 1.05, rotateY: 1.0, curve: "appleFluid" },
          { ms: 6600, x: 0, y: 8, zoom: 1.04, curve: "quintOut" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div
            style={{
              width: 840,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 24,
            }}
          >
            <VoSyncedReveal
              triggerMs={29800}
              sceneStartMs={sceneStartMs}
              direction="down"
              durationFrames={12}
              curve="expoOut"
            >
              <FrostedCard variant="white" width={460} padding="14px 26px" borderRadius={999}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 10,
                    fontSize: 22,
                    fontWeight: 800,
                    color: "#0F172A",
                  }}
                >
                  <Gauge size={22} color="#16A34A" />
                  CARA MEMBACANYA
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            <NullParent wiggle={{ freq: 0.06, ampX: 2, ampY: 3, ampRotate: 0.3 }}>
              <FrostedCard variant="white" width={800} padding="36px 40px">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: 26,
                  }}
                >
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: "#64748B" }}>
                      SKENARIO 01 • BEAT EXPECTATION
                    </div>
                    <div style={{ fontSize: 30, fontWeight: 800, color: "#0F172A" }}>
                      Aktual &gt; Perkiraan Pasar
                    </div>
                  </div>
                  <div
                    style={{
                      padding: "8px 18px",
                      borderRadius: 999,
                      background: "#DCFCE7",
                      border: "1px solid rgba(22, 163, 74, 0.3)",
                      color: "#15803D",
                      fontSize: 17,
                      fontWeight: 800,
                    }}
                  >
                    +76K SURPRISE
                  </div>
                </div>

                {/* Comparison Bars */}
                <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 24 }}>
                  {/* Forecast Bar */}
                  <div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 19,
                        fontWeight: 700,
                        color: "#475569",
                        marginBottom: 8,
                      }}
                    >
                      <span>Perkiraan (Forecast)</span>
                      <span style={{ fontVariantNumeric: "tabular-nums" }}>180K</span>
                    </div>
                    <div
                      style={{
                        height: 36,
                        borderRadius: 12,
                        background: "rgba(15, 23, 42, 0.08)",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${58 * forecastW}%`,
                          height: "100%",
                          borderRadius: 12,
                          background: "linear-gradient(90deg, #94A3B8 0%, #64748B 100%)",
                        }}
                      />
                    </div>
                  </div>

                  {/* Actual Bar */}
                  <div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 20,
                        fontWeight: 800,
                        color: "#15803D",
                        marginBottom: 8,
                      }}
                    >
                      <span>Aktual (Actual NFP)</span>
                      <span style={{ fontVariantNumeric: "tabular-nums" }}>
                        {Math.round(actualNum)}K
                      </span>
                    </div>
                    <div
                      style={{
                        height: 44,
                        borderRadius: 14,
                        background: "rgba(22, 163, 74, 0.12)",
                        overflow: "hidden",
                        position: "relative",
                      }}
                    >
                      <div
                        style={{
                          width: `${88 * actualW}%`,
                          height: "100%",
                          borderRadius: 14,
                          background:
                            "linear-gradient(90deg, #16A34A 0%, #22C55E 65%, #4ADE80 100%)",
                          boxShadow: "0 8px 20px rgba(22, 163, 74, 0.35)",
                        }}
                      />
                    </div>
                  </div>
                </div>
              </FrostedCard>
            </NullParent>

            {/* Conclusion Pill */}
            <VoSyncedReveal
              triggerMs={35200}
              sceneStartMs={sceneStartMs}
              direction="up"
              durationFrames={15}
              curve="backSoft"
            >
              <FrostedCard variant="mint" width={740} padding="22px 30px">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <CheckCircle2 size={30} color="#15803D" />
                    <div>
                      <div style={{ fontSize: 24, fontWeight: 800, color: "#14532D" }}>
                        Tenaga Kerja Lebih Kuat
                      </div>
                      <div style={{ fontSize: 16, fontWeight: 600, color: "#15803D" }}>
                        Ekonomi AS tetap ekspansif di atas ekspektasi
                      </div>
                    </div>
                  </div>
                  <TrendingUp size={32} color="#15803D" />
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
// BEAT 6 (38067 - 45800ms): Dampak Skenario 1 — USD Menguat, Emas Tertekan
// Concept: Inverse Split Sheet (Rate High -> USD Up vs XAU Down)
// -----------------------------------------------------------------------------
export const Beat6UsdUpGoldDown: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const dxyLine = useMsProgress(42160, 1200, sceneStartMs, "expoOut");
  const xauLine = useMsProgress(44420, 1100, sceneStartMs, "expoOut");

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.25}
        autoMotionBlur={0.3}
        keyframes={[
          { ms: 0, x: 0, y: 0, zoom: 1.0, curve: "expoOut" },
          { ms: 3900, x: -18, y: 6, zoom: 1.04, rotate: -0.6, curve: "appleFluid" },
          { ms: 6200, x: 18, y: 6, zoom: 1.05, rotate: 0.6, curve: "quintOut" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div
            style={{
              width: 880,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 24,
            }}
          >
            {/* Top Driver Pill: Suku Bunga Tetap Tinggi */}
            <VoSyncedReveal
              triggerMs={38220}
              sceneStartMs={sceneStartMs}
              direction="down"
              durationFrames={14}
              curve="expoOut"
            >
              <FrostedCard variant="dark" width={720} padding="20px 30px">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 13,
                        background: "rgba(245, 158, 11, 0.2)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Flame size={24} color="#FBBF24" />
                    </div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: "#94A3B8" }}>
                        EKSPEKTASI THE FED
                      </div>
                      <div style={{ fontSize: 25, fontWeight: 800, color: "#F8FAFC" }}>
                        Suku Bunga Tetap Tinggi
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      padding: "8px 16px",
                      borderRadius: 999,
                      background: "rgba(251, 191, 36, 0.18)",
                      color: "#FBBF24",
                      fontSize: 16,
                      fontWeight: 800,
                    }}
                  >
                    HAWKISH
                  </div>
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            {/* Split Inverse Comparison Cards */}
            <div
              style={{
                width: 860,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                position: "relative",
              }}
            >
              {/* Left: USD Menguat */}
              <VoSyncedReveal
                triggerMs={41800}
                sceneStartMs={sceneStartMs}
                direction="left"
                durationFrames={15}
                curve="quintOut"
              >
                <FrostedCard variant="mint" width={406} padding="28px 28px">
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: 14,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <DollarSign size={26} color="#15803D" />
                      <span style={{ fontSize: 22, fontWeight: 800, color: "#0F172A" }}>
                        Dolar AS (DXY)
                      </span>
                    </div>
                    <ArrowUpRight size={28} color="#16A34A" />
                  </div>

                  <div
                    style={{
                      fontSize: 42,
                      fontWeight: 800,
                      color: "#15803D",
                      marginBottom: 14,
                    }}
                  >
                    MENGUAT
                  </div>

                  <svg width="100%" height="120" viewBox="0 0 340 120">
                    <path
                      d="M 10 96 C 85 92, 130 68, 195 54 C 250 42, 285 22, 330 14"
                      fill="none"
                      stroke="#16A34A"
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray="380"
                      strokeDashoffset={380 * (1 - dxyLine)}
                    />
                  </svg>

                  <div style={{ fontSize: 15, fontWeight: 700, color: "#14532D" }}>
                    Imbal hasil USD lebih menarik
                  </div>
                </FrostedCard>
              </VoSyncedReveal>

              {/* Center Inverse Badge */}
              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  transform: "translate(-50%, -50%)",
                  zIndex: 10,
                  width: 54,
                  height: 54,
                  borderRadius: "50%",
                  background: "#0F172A",
                  border: "3px solid #FFFFFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: STYLE_THEME.shadows.floatingPill,
                }}
              >
                <ArrowLeftRight size={24} color="#FFFFFF" />
              </div>

              {/* Right: Emas Tertekan */}
              <VoSyncedReveal
                triggerMs={44000}
                sceneStartMs={sceneStartMs}
                direction="right"
                durationFrames={15}
                curve="backSoft"
              >
                <FrostedCard variant="danger" width={406} padding="28px 28px">
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: 14,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <Wallet size={24} color="#DC2626" />
                      <span style={{ fontSize: 22, fontWeight: 800, color: "#991B1B" }}>
                        Emas (XAU/USD)
                      </span>
                    </div>
                    <TrendingDown size={28} color="#DC2626" />
                  </div>

                  <div
                    style={{
                      fontSize: 42,
                      fontWeight: 800,
                      color: "#DC2626",
                      marginBottom: 14,
                    }}
                  >
                    TERTEKAN
                  </div>

                  <svg width="100%" height="120" viewBox="0 0 340 120">
                    <path
                      d="M 10 20 C 85 28, 140 52, 200 66 C 255 78, 295 96, 330 106"
                      fill="none"
                      stroke="#DC2626"
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray="380"
                      strokeDashoffset={380 * (1 - xauLine)}
                    />
                  </svg>

                  <div style={{ fontSize: 15, fontWeight: 700, color: "#991B1B" }}>
                    Tekanan jual jangka pendek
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
// BEAT 7 (45800 - 54433ms): Skenario 2 — NFP Rendah -> Rate Cut -> Emas Terdorong
// Concept: Reversal Dashboard + Interactive Rate-Cut Switch + Gold Bullish Rally
// -----------------------------------------------------------------------------
export const Beat7DovishGoldRally: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const frame = useCurrentFrame();
  const cutActive = useMsProgress(50200, 450, sceneStartMs, "elasticGentle");
  const rallyP = useMsProgress(52400, 1400, sceneStartMs, "expoOut");
  const pulse = 0.65 + 0.35 * Math.sin(frame * 0.24);

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.26}
        autoMotionBlur={0.3}
        keyframes={[
          { ms: 0, x: 0, y: 0, zoom: 1.0, rotateY: 1.2, curve: "expoOut" },
          { ms: 4200, x: -10, y: 10, zoom: 1.05, rotateY: -1.2, curve: "appleFluid" },
          { ms: 7000, x: 8, y: -6, zoom: 1.08, curve: "quintOut" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div
            style={{
              width: 840,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 20,
            }}
          >
            {/* Top Miss Alert */}
            <VoSyncedReveal
              triggerMs={46000}
              sceneStartMs={sceneStartMs}
              direction="down"
              durationFrames={14}
              curve="expoOut"
            >
              <FrostedCard variant="white" width={780} padding="22px 30px">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "#64748B" }}>
                      SEBALIKNYA • SKENARIO 02
                    </div>
                    <div style={{ fontSize: 27, fontWeight: 800, color: "#0F172A" }}>
                      NFP Jauh Lebih Rendah (95K vs 180K)
                    </div>
                  </div>
                  <div
                    style={{
                      padding: "8px 16px",
                      borderRadius: 999,
                      background: "#FEE2E2",
                      color: "#DC2626",
                      fontSize: 16,
                      fontWeight: 800,
                    }}
                  >
                    MISS -85K
                  </div>
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            {/* Rate Cut Pill Toggle */}
            <VoSyncedReveal
              triggerMs={49600}
              sceneStartMs={sceneStartMs}
              direction="scale"
              durationFrames={14}
              curve="backSoft"
            >
              <FrostedCard variant="dark" width={780} padding="22px 30px">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <div
                      style={{
                        width: 46,
                        height: 46,
                        borderRadius: 14,
                        background: "rgba(56, 189, 248, 0.18)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <ArrowDownRight size={25} color="#38BDF8" />
                    </div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: "#94A3B8" }}>
                        PELUANG KEBIJAKAN THE FED
                      </div>
                      <div style={{ fontSize: 25, fontWeight: 800, color: "#F8FAFC" }}>
                        Penurunan Suku Bunga Meningkat
                      </div>
                    </div>
                  </div>

                  {/* Animated Toggle Switch */}
                  <div
                    style={{
                      width: 112,
                      height: 44,
                      borderRadius: 999,
                      background:
                        cutActive > 0.5
                          ? "linear-gradient(90deg, #16A34A 0%, #4ADE80 100%)"
                          : "rgba(148, 163, 184, 0.28)",
                      padding: 5,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: cutActive > 0.5 ? "flex-end" : "flex-start",
                    }}
                  >
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: "50%",
                        background: "#FFFFFF",
                        boxShadow: "0 4px 10px rgba(0,0,0,0.25)",
                      }}
                    />
                  </div>
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            {/* Hero Gold Surge Card */}
            <VoSyncedReveal
              triggerMs={52100}
              sceneStartMs={sceneStartMs}
              direction="up"
              durationFrames={15}
              curve="expoOut"
            >
              <FrostedCard variant="mint" width={780} padding="28px 34px">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: 10,
                  }}
                >
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: "#15803D" }}>
                      XAU / USD • SAFE HAVEN RALLY
                    </div>
                    <div style={{ fontSize: 38, fontWeight: 800, color: "#14532D" }}>
                      Emas Mendapat Dorongan 🚀
                    </div>
                  </div>
                  <div
                    style={{
                      padding: "10px 18px",
                      borderRadius: 16,
                      background: "#15803D",
                      color: "#FFFFFF",
                      fontSize: 22,
                      fontWeight: 800,
                      boxShadow: "0 10px 24px rgba(21, 128, 61, 0.3)",
                    }}
                  >
                    +2.10%
                  </div>
                </div>

                <svg width="100%" height="135" viewBox="0 0 680 135">
                  <defs>
                    <linearGradient id="goldRallyGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgba(22, 163, 74, 0.34)" />
                      <stop offset="100%" stopColor="rgba(22, 163, 74, 0)" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M 10 112 C 120 108, 190 84, 280 78 C 380 72, 460 36, 660 16 L 660 135 L 10 135 Z"
                    fill="url(#goldRallyGrad)"
                    opacity={rallyP}
                  />
                  <path
                    d="M 10 112 C 120 108, 190 84, 280 78 C 380 72, 460 36, 660 16"
                    fill="none"
                    stroke="#15803D"
                    strokeWidth="6.5"
                    strokeLinecap="round"
                    strokeDasharray="720"
                    strokeDashoffset={720 * (1 - rallyP)}
                  />
                  {rallyP > 0.85 && (
                    <circle
                      cx="660"
                      cy="16"
                      r={10 * pulse}
                      fill="#16A34A"
                    />
                  )}
                </svg>
              </FrostedCard>
            </VoSyncedReveal>
          </div>
        </div>
      </CameraRig>
    </BeatShell>
  );
};

// -----------------------------------------------------------------------------
// BEAT 8 (54433 - 61467ms): Tapi Ingat — 3 Data Kunci di Jam Yang Sama
// Concept: Magnetic 3-Pillar Macro Checklist (NFP + Unemployment + Wage Growth)
// -----------------------------------------------------------------------------
export const Beat8ThreeDataChecklist: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const rows = [
    {
      num: "01",
      title: "Angka NFP (Payrolls)",
      sub: "Jumlah lapangan kerja baru non-pertanian",
      triggerMs: 56400,
      icon: Briefcase,
      tone: "mint" as const,
    },
    {
      num: "02",
      title: "Data Pengangguran",
      sub: "Unemployment Rate (%) — kondisi serapan kerja",
      triggerMs: 57580,
      icon: Users,
      tone: "white" as const,
    },
    {
      num: "03",
      title: "Pertumbuhan Upah",
      sub: "Average Hourly Earnings — sinyal tekanan inflasi",
      triggerMs: 58600,
      icon: TrendingUp,
      tone: "mint" as const,
    },
  ];

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.22}
        autoMotionBlur={0.3}
        keyframes={[
          { ms: 0, x: 0, y: 0, zoom: 1.0, curve: "expoOut" },
          { ms: 3800, x: 0, y: 12, zoom: 1.05, curve: "appleFluid" },
          { ms: 6200, x: 0, y: 20, zoom: 1.07, curve: "quintOut" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div
            style={{
              width: 840,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 20,
            }}
          >
            <VoSyncedReveal
              triggerMs={54500}
              sceneStartMs={sceneStartMs}
              direction="down"
              durationFrames={12}
              curve="backSoft"
            >
              <FrostedCard variant="danger" width={540} padding="15px 26px" borderRadius={999}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 12,
                    fontSize: 22,
                    fontWeight: 800,
                    color: "#991B1B",
                  }}
                >
                  <AlertTriangle size={24} color="#DC2626" />
                  TAPI INGAT: MARKET CEK 3 DATA!
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            <div
              style={{
                width: 780,
                display: "flex",
                flexDirection: "column",
                gap: 16,
              }}
            >
              {rows.map((row) => {
                const Icon = row.icon;
                return (
                  <VoSyncedReveal
                    key={row.num}
                    triggerMs={row.triggerMs}
                    sceneStartMs={sceneStartMs}
                    direction="left"
                    durationFrames={14}
                    curve="quintOut"
                  >
                    <FrostedCard variant={row.tone} width={780} padding="22px 28px">
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                          <div
                            style={{
                              width: 52,
                              height: 52,
                              borderRadius: 15,
                              background: "#15803D",
                              color: "#FFFFFF",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: 20,
                              fontWeight: 800,
                            }}
                          >
                            {row.num}
                          </div>
                          <div>
                            <div style={{ fontSize: 26, fontWeight: 800, color: "#0F172A" }}>
                              {row.title}
                            </div>
                            <div style={{ fontSize: 16, fontWeight: 600, color: "#475569" }}>
                              {row.sub}
                            </div>
                          </div>
                        </div>
                        <Icon size={28} color="#15803D" />
                      </div>
                    </FrostedCard>
                  </VoSyncedReveal>
                );
              })}
            </div>

            <VoSyncedReveal
              triggerMs={60200}
              sceneStartMs={sceneStartMs}
              direction="scale"
              durationFrames={14}
              curve="elasticGentle"
            >
              <FrostedCard variant="dark" width={620} padding="16px 26px" borderRadius={999}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 12,
                    fontSize: 20,
                    fontWeight: 800,
                    color: "#4ADE80",
                  }}
                >
                  <Sparkles size={20} color="#4ADE80" />
                  KOMBINASI KETIGANYA MENENTUKAN ARAH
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
// BEAT 9 (61467 - 71500ms): Jangan Asal Buy/Sell + Follow Akun Ini
// Concept: Locked Order Trap Warning -> Interactive Follow CTA Card + Cursor Click
// -----------------------------------------------------------------------------
export const Beat9CtaFollow: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = sceneStartMs + (frame / fps) * 1000;
  const isFollowed = currentMs >= 66850;
  const followPop = spring({
    frame: Math.max(0, frame - Math.round(((66850 - sceneStartMs) / 1000) * fps)),
    fps,
    config: STYLE_THEME.springs.pop,
  });

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.22}
        autoMotionBlur={0.3}
        keyframes={[
          { ms: 0, x: 0, y: -14, zoom: 1.0, curve: "expoOut" },
          { ms: 4200, x: 0, y: 18, zoom: 1.06, curve: "appleFluid" },
          { ms: 8500, x: 0, y: 20, zoom: 1.08, curve: "quintOut" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div
            style={{
              position: "relative",
              width: 860,
              height: 760,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 26,
            }}
          >
            {/* Top Warning: Jangan Asal Buy / Sell */}
            <VoSyncedReveal
              triggerMs={61600}
              sceneStartMs={sceneStartMs}
              direction="down"
              durationFrames={14}
              curve="backSoft"
            >
              <FrostedCard variant="danger" width={780} padding="24px 30px">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 14,
                        background: "#DC2626",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <ShieldAlert size={25} color="#FFFFFF" />
                    </div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: "#B91C1C" }}>
                        DISIPLIN EKSEKUSI
                      </div>
                      <div style={{ fontSize: 25, fontWeight: 800, color: "#991B1B" }}>
                        Jangan Asal Buy atau Sell!
                      </div>
                    </div>
                  </div>

                  {/* Locked Fake Buttons */}
                  <div style={{ display: "flex", gap: 10, opacity: 0.72 }}>
                    <div
                      style={{
                        padding: "10px 18px",
                        borderRadius: 12,
                        background: "rgba(22, 163, 74, 0.16)",
                        border: "1.5px solid rgba(22, 163, 74, 0.3)",
                        color: "#15803D",
                        fontWeight: 800,
                        fontSize: 16,
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      <Lock size={15} /> BUY
                    </div>
                    <div
                      style={{
                        padding: "10px 18px",
                        borderRadius: 12,
                        background: "rgba(220, 38, 38, 0.16)",
                        border: "1.5px solid rgba(220, 38, 38, 0.3)",
                        color: "#DC2626",
                        fontWeight: 800,
                        fontSize: 16,
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      <Lock size={15} /> SELL
                    </div>
                  </div>
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            {/* Follow CTA Card */}
            <VoSyncedReveal
              triggerMs={65500}
              sceneStartMs={sceneStartMs}
              direction="up"
              durationFrames={15}
              curve="expoOut"
            >
              <FrostedCard variant="mint" width={780} padding="34px 38px">
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    textAlign: "center",
                    gap: 18,
                  }}
                >
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 8,
                      padding: "7px 16px",
                      borderRadius: 999,
                      background: "rgba(255,255,255,0.72)",
                      border: "1px solid rgba(22, 163, 74, 0.25)",
                      fontSize: 15,
                      fontWeight: 800,
                      color: "#15803D",
                    }}
                  >
                    <Sparkles size={16} />
                    EDUKASI MAKRO & MARKET
                  </div>

                  <div
                    style={{
                      fontSize: 38,
                      fontWeight: 800,
                      color: "#0F172A",
                      lineHeight: 1.2,
                    }}
                  >
                    Pahami Berita Ekonomi &amp; Dampaknya ke Market
                  </div>

                  <div
                    style={{
                      display: "flex",
                      gap: 12,
                      flexWrap: "wrap",
                      justifyContent: "center",
                    }}
                  >
                    {["#NFP", "#TheFed", "#XAUUSD", "#MacroNews"].map((tag) => (
                      <span
                        key={tag}
                        style={{
                          padding: "7px 16px",
                          borderRadius: 999,
                          background: "rgba(15, 23, 42, 0.08)",
                          color: "#1E293B",
                          fontSize: 16,
                          fontWeight: 700,
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Interactive Follow Button */}
                  <div
                    style={{
                      marginTop: 6,
                      padding: "18px 46px",
                      borderRadius: 999,
                      background: isFollowed
                        ? "#0F172A"
                        : "linear-gradient(90deg, #15803D 0%, #16A34A 100%)",
                      color: "#FFFFFF",
                      fontSize: 25,
                      fontWeight: 800,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 12,
                      boxShadow: "0 18px 36px rgba(21, 128, 61, 0.30)",
                      transform: isFollowed
                        ? `scale(${0.95 + 0.07 * followPop})`
                        : "scale(1)",
                    }}
                  >
                    {isFollowed ? (
                      <>
                        <UserCheck size={26} color="#4ADE80" />
                        Following ✓
                      </>
                    ) : (
                      <>
                        <BellRing size={25} />
                        Follow Akun Ini
                      </>
                    )}
                  </div>
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            {/* Virtual Cursor clicking Follow Button at ~66850ms (~frame 161 inside Beat 9) */}
            <VirtualCursor
              fromX={640}
              fromY={660}
              toX={440}
              toY={580}
              startFrame={136}
              clickFrame={161}
            />
          </div>
        </div>
      </CameraRig>
    </BeatShell>
  );
};
