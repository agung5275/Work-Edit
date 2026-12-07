import React from "react";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  ArrowUp,
  BellRing,
  BookmarkCheck,
  Compass,
  Flame,
  Lock,
  Mic,
  Moon,
  ShieldCheck,
  Snowflake,
  Sparkles,
  SunMedium,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { STYLE_THEME } from "../theme";
import {
  FrostedCard,
  VirtualCursor,
  VoSyncedReveal,
} from "./MotionPrimitives";
import {
  CameraRig,
  DepthLayer,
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
// BEAT 1 (0 - 5033ms): Giant Kinetic "02" + Curved Event Nodes + Swinging Compass
// Unique Metaphor: Editorial Typography Monument + Gold Direction Compass Dial
// -----------------------------------------------------------------------------
export const Beat1TwoEventsCompass: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const frame = useCurrentFrame();
  const tetherP = useMsProgress(1800, 1100, sceneStartMs, "expoOut");
  const compassSweep = Math.sin(frame * 0.14) * 42;

  return (
    <BeatShell durationInFrames={durationInFrames} immediateStart>
      <CameraRig
        drift={0.3}
        autoMotionBlur={0.4}
        keyframes={[
          { ms: 0, x: -16, y: 0, zoom: 1.0, rotateY: -2, curve: "expoOut" },
          { ms: 2600, x: 14, y: -10, zoom: 1.06, rotateY: 1.5, curve: "appleFluid" },
          { ms: 4600, x: 18, y: 12, zoom: 1.1, curve: "quintOut" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div
            style={{
              position: "relative",
              width: 880,
              height: 760,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 24px",
            }}
          >
            {/* Left Side: Giant Editorial "02" Monument */}
            <DepthLayer depth={0.85}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
                <div
                  style={{
                    padding: "8px 18px",
                    borderRadius: 999,
                    background: "#0F172A",
                    color: "#4ADE80",
                    fontSize: 15,
                    fontWeight: 800,
                    letterSpacing: 1.5,
                    marginBottom: 8,
                  }}
                >
                  XAU / USD • MACRO WATCH
                </div>
                <div
                  style={{
                    fontSize: 250,
                    fontWeight: 800,
                    lineHeight: 0.85,
                    letterSpacing: -14,
                    background: "linear-gradient(165deg, #0F172A 0%, #15803D 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  02
                </div>
                <div style={{ fontSize: 32, fontWeight: 800, color: "#0F172A", marginTop: 10 }}>
                  Agenda Besar
                </div>
                <div style={{ fontSize: 18, fontWeight: 600, color: "#475569" }}>
                  Penentu arah emas pekan ini
                </div>
              </div>
            </DepthLayer>

            {/* Curved Connecting SVG Tethers */}
            <svg
              width="120"
              height="420"
              viewBox="0 0 120 420"
              style={{ position: "absolute", left: 325, top: 170, pointerEvents: "none" }}
            >
              <path
                d="M 0 205 C 55 205, 55 75, 115 75"
                fill="none"
                stroke="#16A34A"
                strokeWidth="4"
                strokeDasharray="190"
                strokeDashoffset={190 * (1 - tetherP)}
                strokeLinecap="round"
              />
              <path
                d="M 0 205 C 55 205, 55 215, 115 215"
                fill="none"
                stroke="#0F172A"
                strokeWidth="4"
                strokeDasharray="190"
                strokeDashoffset={190 * (1 - tetherP)}
                strokeLinecap="round"
              />
              <path
                d="M 0 205 C 55 205, 55 355, 115 355"
                fill="none"
                stroke="#F59E0B"
                strokeWidth="4"
                strokeDasharray="210"
                strokeDashoffset={210 * (1 - tetherP)}
                strokeLinecap="round"
              />
            </svg>

            {/* Right Side: 2 Event Capsules + Live Swinging Compass */}
            <div style={{ display: "flex", flexDirection: "column", gap: 22, width: 425 }}>
              <VoSyncedReveal
                triggerMs={1850}
                sceneStartMs={sceneStartMs}
                direction="right"
                durationFrames={14}
                curve="backSoft"
              >
                <FrostedCard variant="dark" width={425} padding="20px 26px" borderRadius={26}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#4ADE80", letterSpacing: 1 }}>
                    09 DESEMBER • THE FED
                  </div>
                  <div style={{ fontSize: 27, fontWeight: 800, color: "#F8FAFC" }}>
                    FOMC Rate Decision
                  </div>
                </FrostedCard>
              </VoSyncedReveal>

              <VoSyncedReveal
                triggerMs={2550}
                sceneStartMs={sceneStartMs}
                direction="right"
                durationFrames={14}
                curve="backSoft"
              >
                <FrostedCard variant="mint" width={425} padding="20px 26px" borderRadius={26}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#15803D", letterSpacing: 1 }}>
                    10 DESEMBER • INFLASI AS
                  </div>
                  <div style={{ fontSize: 27, fontWeight: 800, color: "#0F172A" }}>
                    US CPI Data Release
                  </div>
                </FrostedCard>
              </VoSyncedReveal>

              {/* Swinging Gold Compass Dial */}
              <VoSyncedReveal
                triggerMs={3700}
                sceneStartMs={sceneStartMs}
                direction="scale"
                durationFrames={14}
                curve="elasticGentle"
              >
                <FrostedCard variant="white" width={425} padding="18px 26px" borderRadius={999}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      <div
                        style={{
                          width: 52,
                          height: 52,
                          borderRadius: "50%",
                          background: "linear-gradient(135deg, #FEF08A 0%, #F59E0B 100%)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          transform: `rotate(${compassSweep}deg)`,
                          boxShadow: "0 8px 18px rgba(245, 158, 11, 0.35)",
                        }}
                      >
                        <Compass size={28} color="#0F172A" />
                      </div>
                      <div>
                        <div style={{ fontSize: 20, fontWeight: 800, color: "#0F172A" }}>
                          Arah Emas (XAU)
                        </div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: "#15803D" }}>
                          ↑ Bullish vs ↓ Bearish
                        </div>
                      </div>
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
// BEAT 2 (5033 - 13900ms): 9 Des FOMC — 3D Calendar Tear-Off + 95%+ Probability Ring
// Unique Metaphor: Physical Flip Calendar Tile + Oversized Sweeping Concentric Ring
// -----------------------------------------------------------------------------
export const Beat2Fomc95Ring: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const frame = useCurrentFrame();
  const odds = useCounter(0, 95, 10200, 13000, sceneStartMs);
  const ringP = useMsProgress(10200, 2600, sceneStartMs, "expoOut");
  const stampPop = useMsProgress(12400, 500, sceneStartMs, "elasticGentle");
  const orbitDeg = (frame * 2.2) % 360;

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.24}
        autoMotionBlur={0.35}
        keyframes={[
          { ms: 0, x: -24, y: 0, zoom: 1.0, rotateY: -1.8, curve: "expoOut" },
          { ms: 4600, x: 24, y: 0, zoom: 1.06, rotateY: 1.8, curve: "appleFluid" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div
            style={{
              width: 880,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 28,
            }}
          >
            {/* Left: Physical 3D Tear-Off Calendar Block */}
            <VoSyncedReveal
              triggerMs={5300}
              sceneStartMs={sceneStartMs}
              direction="left"
              durationFrames={15}
              curve="backSoft"
            >
              <NullParent wiggle={{ freq: 0.06, ampX: 2, ampY: 4, ampRotate: 0.5 }}>
                <div
                  style={{
                    width: 310,
                    borderRadius: 34,
                    overflow: "hidden",
                    boxShadow: STYLE_THEME.shadows.whiteCard,
                    border: "2px solid rgba(15, 23, 42, 0.12)",
                    background: "linear-gradient(180deg, #F8FAFC 0%, #E2E8F0 100%)",
                  }}
                >
                  <div
                    style={{
                      background: "linear-gradient(90deg, #0F172A 0%, #1E293B 100%)",
                      padding: "18px 24px",
                      textAlign: "center",
                      color: "#4ADE80",
                      fontSize: 20,
                      fontWeight: 800,
                      letterSpacing: 2.5,
                    }}
                  >
                    DESEMBER
                  </div>
                  <div style={{ padding: "26px 24px 32px", textAlign: "center" }}>
                    <div
                      style={{
                        fontSize: 126,
                        fontWeight: 800,
                        lineHeight: 0.9,
                        letterSpacing: -6,
                        color: "#0F172A",
                      }}
                    >
                      09
                    </div>
                    <div
                      style={{
                        marginTop: 14,
                        padding: "8px 16px",
                        borderRadius: 999,
                        background: "#DCFCE7",
                        color: "#15803D",
                        fontSize: 16,
                        fontWeight: 800,
                        display: "inline-block",
                      }}
                    >
                      FOMC • THE FED
                    </div>
                  </div>
                </div>
              </NullParent>
            </VoSyncedReveal>

            {/* Right: Oversized Concentric Probability Donut (No box!) */}
            <VoSyncedReveal
              triggerMs={8200}
              sceneStartMs={sceneStartMs}
              direction="scale"
              durationFrames={16}
              curve="expoOut"
            >
              <div
                style={{
                  position: "relative",
                  width: 500,
                  height: 500,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {/* Rotating faint outer tick ring */}
                <svg
                  width="500"
                  height="500"
                  viewBox="0 0 500 500"
                  style={{
                    position: "absolute",
                    transform: `rotate(${orbitDeg}deg)`,
                  }}
                >
                  <circle
                    cx="250"
                    cy="250"
                    r="230"
                    fill="none"
                    stroke="rgba(22, 163, 74, 0.25)"
                    strokeWidth="3"
                    strokeDasharray="6 14"
                  />
                </svg>

                <svg width="440" height="440" viewBox="0 0 440 440">
                  <defs>
                    <linearGradient id="fomcRingGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#16A34A" />
                      <stop offset="100%" stopColor="#4ADE80" />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="220"
                    cy="220"
                    r="176"
                    fill="rgba(241, 246, 244, 0.85)"
                    stroke="rgba(15, 23, 42, 0.08)"
                    strokeWidth="26"
                  />
                  <circle
                    cx="220"
                    cy="220"
                    r="176"
                    fill="none"
                    stroke="url(#fomcRingGrad)"
                    strokeWidth="26"
                    strokeLinecap="round"
                    strokeDasharray={1106}
                    strokeDashoffset={1106 * (1 - 0.95 * ringP)}
                    transform="rotate(-90 220 220)"
                  />
                </svg>

                {/* Center Telemetry Readout */}
                <div
                  style={{
                    position: "absolute",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    textAlign: "center",
                  }}
                >
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#64748B", letterSpacing: 1.5 }}>
                    PELUANG PASAR
                  </div>
                  <div
                    style={{
                      fontSize: 98,
                      fontWeight: 800,
                      color: "#0F172A",
                      letterSpacing: -4,
                      lineHeight: 1,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    &gt;{Math.round(odds)}
                    <span style={{ fontSize: 48, color: "#16A34A" }}>%</span>
                  </div>
                  <div
                    style={{
                      marginTop: 10,
                      padding: "7px 18px",
                      borderRadius: 999,
                      background: "#0F172A",
                      color: "#4ADE80",
                      fontSize: 15,
                      fontWeight: 800,
                      transform: `scale(${0.7 + 0.3 * stampPop})`,
                      opacity: stampPop,
                    }}
                  >
                    SUDAH DIPERKIRAKAN
                  </div>
                </div>
              </div>
            </VoSyncedReveal>
          </div>
        </div>
      </CameraRig>
    </BeatShell>
  );
};

// -----------------------------------------------------------------------------
// BEAT 3 (13900 - 23467ms): Nada Bicara The Fed (Equalizer + Physical Seesaw)
// Unique Metaphor: 18-Bar Speech Voiceprint + Tilting Physical Seesaw Fulcrum
// -----------------------------------------------------------------------------
export const Beat3FedToneSeesaw: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = sceneStartMs + (frame / fps) * 1000;

  // Seesaw physics: neutral -> tips left (-11deg, Hawkish/Gold Down) -> tips right (+11deg, Pause/Gold Up)
  const tiltDeg = interpolate(
    currentMs,
    [16800, 18000, 20400, 21800],
    [0, -11, -11, 11],
    {
      easing: Easing.bezier(...STYLE_THEME.easings.backSoft),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  const isPausePhase = currentMs >= 20900;
  const isHawkPhase = currentMs >= 17300 && currentMs < 20900;

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.24}
        autoMotionBlur={0.35}
        keyframes={[
          { ms: 0, x: 0, y: -12, zoom: 1.0, curve: "expoOut" },
          { ms: 4000, x: -16, y: 12, zoom: 1.05, curve: "appleFluid" },
          { ms: 7800, x: 16, y: 12, zoom: 1.06, curve: "quintOut" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div style={{ width: 860, display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
            {/* Top: Live Voice Equalizer Capsule */}
            <VoSyncedReveal
              triggerMs={14000}
              sceneStartMs={sceneStartMs}
              direction="down"
              durationFrames={14}
              curve="expoOut"
            >
              <FrostedCard variant="dark" width={760} padding="26px 34px" borderRadius={32}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ width: 44, height: 44, borderRadius: "50%", background: "rgba(74,222,128,0.18)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Mic size={22} color="#4ADE80" />
                    </div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: "#94A3B8", letterSpacing: 1 }}>
                        BUKAN ANGKA KEPUTUSAN
                      </div>
                      <div style={{ fontSize: 26, fontWeight: 800, color: "#F8FAFC" }}>
                        Fokus: Nada Bicara The Fed
                      </div>
                    </div>
                  </div>
                  <span style={{ padding: "6px 14px", borderRadius: 999, background: "rgba(255,255,255,0.1)", color: "#4ADE80", fontSize: 14, fontWeight: 800 }}>
                    TONE ANALYSIS
                  </span>
                </div>

                {/* 20-bar oscillating equalizer */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 68, padding: "0 8px" }}>
                  {Array.from({ length: 20 }).map((_, i) => {
                    const h =
                      18 +
                      Math.abs(Math.sin(frame * 0.24 + i * 0.65)) * 44;
                    return (
                      <div
                        key={i}
                        style={{
                          width: 12,
                          height: h,
                          borderRadius: 99,
                          background: isHawkPhase
                            ? "linear-gradient(180deg, #F87171 0%, #DC2626 100%)"
                            : "linear-gradient(180deg, #4ADE80 0%, #16A34A 100%)",
                        }}
                      />
                    );
                  })}
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            {/* Bottom: Physical Tilting Seesaw Fulcrum */}
            <div style={{ position: "relative", width: 820, height: 270, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
              {/* Seesaw Beam + Two Hanging Scenario Weights */}
              <div
                style={{
                  width: 780,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  transform: `rotate(${tiltDeg}deg)`,
                  transformOrigin: "50% 50%",
                  position: "relative",
                  zIndex: 2,
                }}
              >
                {/* Left End: Sinyal Naik -> Emas Tertekan */}
                <FrostedCard
                  variant={isHawkPhase ? "danger" : "white"}
                  width={345}
                  padding="22px 24px"
                  borderRadius={26}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 800, color: "#B91C1C" }}>
                        SINYAL NAIK LAGI
                      </div>
                      <div style={{ fontSize: 25, fontWeight: 800, color: "#991B1B" }}>
                        Emas Tertekan
                      </div>
                    </div>
                    <TrendingDown size={32} color="#DC2626" />
                  </div>
                </FrostedCard>

                {/* Center Beam Connector */}
                <div style={{ flex: 1, height: 8, background: "#0F172A", borderRadius: 99 }} />

                {/* Right End: Memilih Jeda -> Emas Menguat */}
                <FrostedCard
                  variant={isPausePhase ? "mint" : "white"}
                  width={345}
                  padding="22px 24px"
                  borderRadius={26}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 800, color: "#15803D" }}>
                        MEMILIH JEDA (PAUSE)
                      </div>
                      <div style={{ fontSize: 25, fontWeight: 800, color: "#14532D" }}>
                        Emas Menguat
                      </div>
                    </div>
                    <TrendingUp size={32} color="#16A34A" />
                  </div>
                </FrostedCard>
              </div>

              {/* Fulcrum Triangle Pivot */}
              <svg width="76" height="54" viewBox="0 0 76 54" style={{ marginTop: -8 }}>
                <polygon points="38,4 72,50 4,50" fill="#0F172A" />
                <circle cx="38" cy="18" r="6" fill="#4ADE80" />
              </svg>
            </div>
          </div>
        </div>
      </CameraRig>
    </BeatShell>
  );
};

// -----------------------------------------------------------------------------
// BEAT 4 (23467 - 33900ms): 10 Des CPI — Vertical Thermal Mercury Column
// Unique Metaphor: Interactive Glass Thermometer (Hot CPI Red vs Cool CPI Emerald Lift)
// -----------------------------------------------------------------------------
export const Beat4CpiThermometer: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = sceneStartMs + (frame / fps) * 1000;

  // Mercury rises high at 27860ms ("Inflasi tinggi"), then cools down at 30900ms ("inflasi melandai")
  const mercuryLevel = interpolate(
    currentMs,
    [25500, 28200, 30500, 32200],
    [0.35, 0.9, 0.9, 0.28],
    {
      easing: Easing.bezier(...STYLE_THEME.easings.appleFluid),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
  const isCoolPhase = currentMs >= 30700;
  const chevronRise = (frame * 3) % 44;

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.22}
        autoMotionBlur={0.3}
        keyframes={[
          { ms: 0, x: 0, y: 0, zoom: 1.0, curve: "expoOut" },
          { ms: 4600, x: -16, y: -14, zoom: 1.06, curve: "appleFluid" },
          { ms: 7800, x: 16, y: 12, zoom: 1.07, curve: "quintOut" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div style={{ width: 880, display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
            <VoSyncedReveal
              triggerMs={23600}
              sceneStartMs={sceneStartMs}
              direction="down"
              durationFrames={14}
              curve="expoOut"
            >
              <FrostedCard variant="white" width={600} padding="16px 28px" borderRadius={999}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, fontSize: 23, fontWeight: 800, color: "#0F172A" }}>
                  <span>10 DESEMBER • DATA INFLASI AS (CPI)</span>
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            <div style={{ width: 840, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 24 }}>
              {/* Left Scenario: Hot CPI */}
              <VoSyncedReveal
                triggerMs={27600}
                sceneStartMs={sceneStartMs}
                direction="left"
                durationFrames={14}
                curve="backSoft"
              >
                <div style={{ opacity: isCoolPhase ? 0.52 : 1, transform: `scale(${isCoolPhase ? 0.94 : 1.03})` }}>
                  <FrostedCard variant={isCoolPhase ? "white" : "danger"} width={310} padding="26px 26px" borderRadius={28}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                      <Flame size={26} color="#DC2626" />
                      <span style={{ fontSize: 22, fontWeight: 800, color: "#991B1B" }}>Inflasi Tinggi</span>
                    </div>
                    <div style={{ fontSize: 16, fontWeight: 600, color: "#B91C1C", lineHeight: 1.4 }}>
                      Memicu kekhawatiran suku bunga tetap tinggi
                    </div>
                  </FrostedCard>
                </div>
              </VoSyncedReveal>

              {/* Center: Sleek Glass Vertical Thermometer */}
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div
                  style={{
                    width: 84,
                    height: 360,
                    borderRadius: 999,
                    background: "rgba(255, 255, 255, 0.72)",
                    border: "3px solid rgba(15, 23, 42, 0.14)",
                    boxShadow: STYLE_THEME.shadows.whiteCard,
                    padding: 10,
                    display: "flex",
                    alignItems: "flex-end",
                    position: "relative",
                    overflow: "hidden",
                  }}
                >
                  {/* Mercury Fill */}
                  <div
                    style={{
                      width: "100%",
                      height: `${mercuryLevel * 100}%`,
                      borderRadius: 999,
                      background: isCoolPhase
                        ? "linear-gradient(180deg, #4ADE80 0%, #15803D 100%)"
                        : "linear-gradient(180deg, #FB7185 0%, #DC2626 100%)",
                      boxShadow: isCoolPhase
                        ? "0 0 24px rgba(34, 197, 94, 0.5)"
                        : "0 0 24px rgba(220, 38, 38, 0.5)",
                    }}
                  />
                  {/* Scale tick marks */}
                  {[25, 50, 75].map((pct) => (
                    <div
                      key={pct}
                      style={{
                        position: "absolute",
                        left: 14,
                        right: 14,
                        bottom: `${pct}%`,
                        height: 2,
                        background: "rgba(15, 23, 42, 0.16)",
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Right Scenario: Cool CPI -> Gold Lift */}
              <VoSyncedReveal
                triggerMs={30700}
                sceneStartMs={sceneStartMs}
                direction="right"
                durationFrames={14}
                curve="elasticGentle"
              >
                <div style={{ opacity: isCoolPhase ? 1 : 0.45, transform: `scale(${isCoolPhase ? 1.04 : 0.94})` }}>
                  <FrostedCard variant={isCoolPhase ? "mint" : "white"} width={310} padding="26px 26px" borderRadius={28}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <Snowflake size={25} color="#15803D" />
                        <span style={{ fontSize: 22, fontWeight: 800, color: "#14532D" }}>Melandai</span>
                      </div>
                      {isCoolPhase && (
                        <div style={{ transform: `translateY(${-chevronRise * 0.2}px)` }}>
                          <ArrowUp size={24} color="#16A34A" strokeWidth={3} />
                        </div>
                      )}
                    </div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: "#15803D", lineHeight: 1.4 }}>
                      Memberi dorongan kuat bagi harga emas naik
                    </div>
                  </FrostedCard>
                </div>
              </VoSyncedReveal>
            </div>
          </div>
        </div>
      </CameraRig>
    </BeatShell>
  );
};

// -----------------------------------------------------------------------------
// BEAT 5 (33900 - 44067ms): Jam Rilis WIB (Dual Analog-Digital Watch Dials)
// Unique Metaphor: Circular Chronograph Watch Faces (02:00 WIB vs 20:30 WIB)
// -----------------------------------------------------------------------------
const WatchDial: React.FC<{
  hourDeg: number;
  minDeg: number;
  timeText: string;
  title: string;
  dateSub: string;
  dark: boolean;
  active: boolean;
}> = ({ hourDeg, minDeg, timeText, title, dateSub, dark, active }) => {
  const Icon = dark ? Moon : SunMedium;
  return (
    <div
      style={{
        transform: `scale(${active ? 1.06 : 0.92})`,
        opacity: active ? 1 : 0.68,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 18,
      }}
    >
      {/* Circular Watch Bezel */}
      <div
        style={{
          position: "relative",
          width: 320,
          height: 320,
          borderRadius: "50%",
          background: dark
            ? "linear-gradient(155deg, rgba(15, 23, 42, 0.96) 0%, rgba(30, 41, 59, 0.94) 100%)"
            : "linear-gradient(155deg, rgba(228, 251, 237, 0.98) 0%, rgba(167, 243, 208, 0.95) 100%)",
          border: dark ? "4px solid rgba(74, 222, 128, 0.4)" : "4px solid rgba(22, 163, 74, 0.45)",
          boxShadow: dark ? STYLE_THEME.shadows.darkGlass : STYLE_THEME.shadows.mintCard,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg width="290" height="290" viewBox="0 0 290 290">
          {/* 12 Hour Ticks */}
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i * 30 * Math.PI) / 180;
            const x1 = 145 + Math.sin(a) * 116;
            const y1 = 145 - Math.cos(a) * 116;
            const x2 = 145 + Math.sin(a) * 128;
            const y2 = 145 - Math.cos(a) * 128;
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={dark ? "rgba(255,255,255,0.35)" : "rgba(15,23,42,0.28)"}
                strokeWidth={i % 3 === 0 ? 4 : 2}
                strokeLinecap="round"
              />
            );
          })}
          {/* Hour Hand */}
          <g transform={`translate(145, 145) rotate(${hourDeg})`}>
            <line
              x1="0"
              y1="10"
              x2="0"
              y2="-66"
              stroke={dark ? "#F8FAFC" : "#0F172A"}
              strokeWidth="8"
              strokeLinecap="round"
            />
          </g>
          {/* Minute Hand */}
          <g transform={`translate(145, 145) rotate(${minDeg})`}>
            <line
              x1="0"
              y1="12"
              x2="0"
              y2="-96"
              stroke={dark ? "#4ADE80" : "#15803D"}
              strokeWidth="5"
              strokeLinecap="round"
            />
          </g>
          <circle cx="145" cy="145" r="9" fill={dark ? "#4ADE80" : "#15803D"} />
        </svg>

        {/* Digital pill inside lower watch face */}
        <div
          style={{
            position: "absolute",
            bottom: 44,
            padding: "6px 16px",
            borderRadius: 999,
            background: dark ? "rgba(74, 222, 128, 0.2)" : "#0F172A",
            color: "#4ADE80",
            fontSize: 20,
            fontWeight: 800,
            fontVariantNumeric: "tabular-nums",
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <Icon size={16} />
          {timeText}
        </div>
      </div>

      {/* Caption Under Watch */}
      <FrostedCard variant={dark ? "dark" : "mint"} width={350} padding="16px 22px" borderRadius={24}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 23, fontWeight: 800, color: dark ? "#F8FAFC" : "#14532D" }}>
            {title}
          </div>
          <div style={{ fontSize: 15, fontWeight: 700, color: dark ? "#94A3B8" : "#15803D" }}>
            {dateSub}
          </div>
        </div>
      </FrostedCard>
    </div>
  );
};

export const Beat5WibWatchDials: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = sceneStartMs + (frame / fps) * 1000;
  const focusCpi = currentMs >= 39300;

  const fomcSpin = useMsProgress(34600, 1400, sceneStartMs, "backSoft");
  const cpiSpin = useMsProgress(39300, 1400, sceneStartMs, "backSoft");

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.22}
        autoMotionBlur={0.42}
        keyframes={[
          { ms: 0, x: -45, y: 0, zoom: 1.04, curve: "expoOut" },
          { ms: 5200, x: -45, y: 0, zoom: 1.06, curve: "appleFluid" },
          { ms: 6000, x: 45, y: 0, zoom: 1.06, curve: "quintOut" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div style={{ width: 880, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 28 }}>
            <VoSyncedReveal
              triggerMs={34300}
              sceneStartMs={sceneStartMs}
              direction="up"
              durationFrames={14}
              curve="expoOut"
            >
              <WatchDial
                hourDeg={interpolate(fomcSpin, [0, 1], [-180, 60])}
                minDeg={interpolate(fomcSpin, [0, 1], [-360, 0])}
                timeText="02:00 WIB"
                title="FOMC The Fed"
                dateSub="Malam 9 Des • Dini Hari"
                dark
                active={!focusCpi}
              />
            </VoSyncedReveal>

            <VoSyncedReveal
              triggerMs={39200}
              sceneStartMs={sceneStartMs}
              direction="up"
              durationFrames={14}
              curve="backSoft"
            >
              <WatchDial
                hourDeg={interpolate(cpiSpin, [0, 1], [0, 255])}
                minDeg={interpolate(cpiSpin, [0, 1], [-180, 180])}
                timeText="20:30 WIB"
                title="Data Inflasi CPI"
                dateSub="10 Desember • Malam"
                dark={false}
                active={focusCpi}
              />
            </VoSyncedReveal>
          </div>
        </div>
      </CameraRig>
    </BeatShell>
  );
};

// -----------------------------------------------------------------------------
// BEAT 6 (44067 - 53200ms): Strip Kalender 9 & 10 + Stop Loss Latch + Follow
// Unique Metaphor: 7-Day Horizontal Bookmark Strip + Protective SL Latch + Clean CTA
// -----------------------------------------------------------------------------
export const Beat6BookmarkAndSl: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = sceneStartMs + (frame / fps) * 1000;
  const slLocked = currentMs >= 46700;
  const followed = currentMs >= 51200;
  const followPop = spring({
    frame: Math.max(0, frame - Math.round(((51200 - sceneStartMs) / 1000) * fps)),
    fps,
    config: STYLE_THEME.springs.pop,
  });

  const week = [
    { d: 7, lbl: "Sen" },
    { d: 8, lbl: "Sel" },
    { d: 9, lbl: "Rab", tag: "FOMC" },
    { d: 10, lbl: "Kam", tag: "CPI" },
    { d: 11, lbl: "Jum" },
  ];

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.2}
        autoMotionBlur={0.3}
        keyframes={[
          { ms: 0, x: 0, y: -10, zoom: 1.0, curve: "expoOut" },
          { ms: 4600, x: 0, y: 12, zoom: 1.05, curve: "appleFluid" },
          { ms: 7800, x: 0, y: 18, zoom: 1.08, curve: "quintOut" },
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
              gap: 22,
            }}
          >
            {/* 1. Interactive 5-Day Bookmark Calendar Strip */}
            <VoSyncedReveal
              triggerMs={44120}
              sceneStartMs={sceneStartMs}
              direction="down"
              durationFrames={14}
              curve="expoOut"
            >
              <FrostedCard variant="white" width={800} padding="24px 28px" borderRadius={30}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                  <span style={{ fontSize: 18, fontWeight: 800, color: "#0F172A" }}>
                    Tandai Kalender Desember
                  </span>
                  <span style={{ fontSize: 15, fontWeight: 800, color: "#15803D" }}>
                    📌 2 HARI KUNCI
                  </span>
                </div>

                <div style={{ display: "flex", gap: 14, justifyContent: "space-between" }}>
                  {week.map((item) => {
                    const mark9 = item.d === 9 && currentMs >= 44780;
                    const mark10 = item.d === 10 && currentMs >= 45380;
                    const active = mark9 || mark10;
                    return (
                      <div
                        key={item.d}
                        style={{
                          flex: 1,
                          height: 112,
                          borderRadius: 20,
                          background: active
                            ? "linear-gradient(155deg, #16A34A 0%, #14532D 100%)"
                            : "rgba(15, 23, 42, 0.05)",
                          border: active ? "2px solid #4ADE80" : "1px solid rgba(15, 23, 42, 0.08)",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 4,
                          color: active ? "#FFFFFF" : "#334155",
                          transform: active ? "translateY(-6px) scale(1.04)" : "none",
                          boxShadow: active ? "0 14px 28px rgba(21, 128, 61, 0.28)" : "none",
                        }}
                      >
                        <span style={{ fontSize: 14, fontWeight: 700, opacity: 0.85 }}>{item.lbl}</span>
                        <span style={{ fontSize: 32, fontWeight: 800, lineHeight: 1 }}>{item.d}</span>
                        {item.tag && (
                          <span
                            style={{
                              fontSize: 12,
                              fontWeight: 800,
                              padding: "2px 8px",
                              borderRadius: 99,
                              background: active ? "rgba(255,255,255,0.2)" : "rgba(22,163,74,0.14)",
                              color: active ? "#FFFFFF" : "#15803D",
                            }}
                          >
                            {item.tag}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            {/* 2. Protective Stop-Loss Padlock Bar */}
            <VoSyncedReveal
              triggerMs={46500}
              sceneStartMs={sceneStartMs}
              direction="left"
              durationFrames={14}
              curve="backSoft"
            >
              <FrostedCard variant="dark" width={800} padding="22px 30px" borderRadius={26}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                    <div style={{ width: 48, height: 48, borderRadius: 14, background: "rgba(74, 222, 128, 0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <ShieldCheck size={26} color="#4ADE80" />
                    </div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: "#94A3B8" }}>WAJIB SAAT NEWS</div>
                      <div style={{ fontSize: 25, fontWeight: 800, color: "#F8FAFC" }}>
                        Selalu Pasang Stop Loss
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      padding: "9px 18px",
                      borderRadius: 999,
                      background: slLocked ? "#16A34A" : "rgba(255,255,255,0.12)",
                      color: "#FFFFFF",
                      fontSize: 15,
                      fontWeight: 800,
                    }}
                  >
                    <Lock size={16} />
                    {slLocked ? "SL LOCKED" : "PROTECT"}
                  </div>
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            {/* 3. Disclaimer Pill + Interactive Follow CTA */}
            <VoSyncedReveal
              triggerMs={48800}
              sceneStartMs={sceneStartMs}
              direction="up"
              durationFrames={14}
              curve="expoOut"
            >
              <FrostedCard variant="mint" width={800} padding="24px 32px" borderRadius={30}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div>
                    <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 14, fontWeight: 800, color: "#15803D", marginBottom: 4 }}>
                      <Sparkles size={15} /> EDUKASI ≠ SARAN FINANSIAL
                    </div>
                    <div style={{ fontSize: 26, fontWeight: 800, color: "#0F172A" }}>
                      Siap Hadapi Pekan News?
                    </div>
                  </div>

                  <div
                    style={{
                      padding: "16px 32px",
                      borderRadius: 999,
                      background: followed ? "#0F172A" : "#15803D",
                      color: "#FFFFFF",
                      fontSize: 21,
                      fontWeight: 800,
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      boxShadow: "0 14px 28px rgba(21, 128, 61, 0.28)",
                      transform: followed ? `scale(${0.95 + 0.07 * followPop})` : "scale(1)",
                    }}
                  >
                    {followed ? (
                      <>
                        <BookmarkCheck size={22} color="#4ADE80" />
                        Followed ✓
                      </>
                    ) : (
                      <>
                        <BellRing size={21} />
                        Follow
                      </>
                    )}
                  </div>
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            <VirtualCursor
              fromX={740}
              fromY={680}
              toX={650}
              toY={580}
              startFrame={192}
              clickFrame={214}
            />
          </div>
        </div>
      </CameraRig>
    </BeatShell>
  );
};
