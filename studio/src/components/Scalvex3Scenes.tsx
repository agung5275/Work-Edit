import React from "react";
import { evolvePath } from "@remotion/paths";
import { CrossedOff } from "@remotion/rough-notation";
import {
  Activity,
  AlarmClock,
  AlertOctagon,
  BatteryLow,
  Bot,
  CheckCircle2,
  Clock,
  Cpu,
  Flame,
  HelpCircle,
  Lock,
  Moon,
  Rocket,
  ShieldCheck,
  Sparkles,
  Sun,
  Target,
  TrendingDown,
  TrendingUp,
  Zap,
} from "lucide-react";
import {
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { STYLE_THEME } from "../theme";
import { FrostedCard, VirtualCursor, VoSyncedReveal } from "./MotionPrimitives";
import { CameraRig, DepthLayer, NullParent } from "./CameraRig";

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
// BEAT 1 (0 - 8533ms): Stakes -> Jam 11 Malam Hijau -> Pagi Merah/MC -> 1 Minggu Ludes
// Unique Metaphor: Day-to-Night Gold Position Tracker + Midnight Crash Wave + Weekly Profit Strip
// -----------------------------------------------------------------------------
export const Beat1MidnightCrashStakes: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = sceneStartMs + (frame / fps) * 1000;

  const isMorningMc = currentMs >= 2200;
  const isWeeklyWipe = currentMs >= 4920;

  const pnlVal = useCounter(240, -185, 2200, 4400, sceneStartMs);
  const greenWave = "M 18 118 Q 76 102, 134 78 T 230 34";
  const crashWave = "M 230 34 L 272 68 L 318 116 L 376 142 L 430 156";
  const greenEvo = evolvePath(useMsProgress(0, 1800, sceneStartMs, "expoOut"), greenWave);
  const crashEvo = evolvePath(useMsProgress(2200, 1700, sceneStartMs, "expoOut"), crashWave);

  return (
    <BeatShell durationInFrames={durationInFrames} immediateStart>
      <CameraRig
        drift={0.26}
        autoMotionBlur={0.36}
        keyframes={[
          { ms: 0, x: -10, y: 0, zoom: 1.0, rotateY: -2, curve: "expoOut" },
          { ms: 2400, x: 10, y: -8, zoom: 1.06, rotateY: 1.5, curve: "appleFluid" },
          { ms: 5200, x: 0, y: 12, zoom: 1.09, rotateY: 0, curve: "quintOut" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div
            style={{
              width: 860,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 16,
            }}
          >
            {/* Top Sleep-Clock Status Pill */}
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div
                style={{
                  padding: "10px 22px",
                  borderRadius: 999,
                  backgroundColor: !isMorningMc ? "#14532D" : "rgba(255,255,255,0.75)",
                  color: !isMorningMc ? "#FFFFFF" : "#64748B",
                  fontSize: 18,
                  fontWeight: 800,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  boxShadow: STYLE_THEME.shadows.floatingPill,
                }}
              >
                <Moon size={18} />
                23:00 WIB • HIJAU
              </div>
              <div
                style={{
                  padding: "10px 22px",
                  borderRadius: 999,
                  backgroundColor: isMorningMc ? "#DC2626" : "rgba(255,255,255,0.75)",
                  color: isMorningMc ? "#FFFFFF" : "#64748B",
                  fontSize: 18,
                  fontWeight: 800,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  boxShadow: STYLE_THEME.shadows.floatingPill,
                }}
              >
                <Sun size={18} />
                06:00 WIB • {isMorningMc ? "MERAH / MC" : "PAGI"}
              </div>
            </div>

            {/* Main Glass Position Card */}
            <NullParent
              wiggle={{ freq: 0.08, ampY: 3, ampRotate: 0.25 }}
              keyframes={[
                { ms: 0, scale: 1, curve: "expoOut" },
                { ms: 2200, scale: 1.02, curve: "backSoft" },
                { ms: 4920, scale: 0.98, curve: "appleFluid" },
              ]}
            >
              <FrostedCard
                variant={isMorningMc ? "danger" : "mint"}
                width={820}
                padding="30px 36px"
                borderRadius={34}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: isMorningMc ? "#991B1B" : "#15803D" }}>
                      POSISI XAU/USD OVERNIGHT
                    </div>
                    <div
                      style={{
                        fontSize: 78,
                        fontWeight: 900,
                        letterSpacing: -3,
                        lineHeight: 1.05,
                        marginTop: 6,
                        fontVariantNumeric: "tabular-nums",
                        color: pnlVal >= 0 ? "#14532D" : "#DC2626",
                      }}
                    >
                      {pnlVal >= 0 ? `+$${Math.round(pnlVal)}` : `-$${Math.abs(Math.round(pnlVal))}`}
                    </div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: "#334155", marginTop: 4 }}>
                      {isMorningMc ? "Margin Call saat kamu tertidur" : "Profit terlihat aman sebelum tidur"}
                    </div>
                  </div>

                  {/* Day-to-Night Chart Box */}
                  <div
                    style={{
                      width: 340,
                      height: 170,
                      borderRadius: 24,
                      backgroundColor: "rgba(255,255,255,0.68)",
                      border: "1.5px solid rgba(15,23,42,0.08)",
                      padding: 10,
                    }}
                  >
                    <svg width="100%" height="100%" viewBox="0 0 448 175">
                      <line x1="230" y1="12" x2="230" y2="164" stroke="rgba(15,23,42,0.14)" strokeWidth="2" strokeDasharray="6 6" />
                      <path
                        d={greenWave}
                        fill="none"
                        stroke="#16A34A"
                        strokeWidth={7}
                        strokeLinecap="round"
                        strokeDasharray={greenEvo.strokeDasharray}
                        strokeDashoffset={greenEvo.strokeDashoffset}
                      />
                      {isMorningMc && (
                        <path
                          d={crashWave}
                          fill="none"
                          stroke="#DC2626"
                          strokeWidth={7}
                          strokeLinecap="round"
                          strokeDasharray={crashEvo.strokeDasharray}
                          strokeDashoffset={crashEvo.strokeDashoffset}
                        />
                      )}
                    </svg>
                  </div>
                </div>
              </FrostedCard>
            </NullParent>

            {/* Weekly Profit Wipe Alert at 4920ms */}
            {isWeeklyWipe && (
              <VoSyncedReveal triggerMs={4920} sceneStartMs={sceneStartMs} direction="up" durationFrames={13} curve="backSoft">
                <FrostedCard variant="dark" accentTop="danger" width={760} padding="20px 28px" borderRadius={26}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      <Flame size={28} color="#F87171" />
                      <div>
                        <div style={{ fontSize: 22, fontWeight: 900, color: "#FFFFFF" }}>
                          Profit 1 Minggu Penuh Langsung Habis
                        </div>
                        <div style={{ fontSize: 15, fontWeight: 600, color: "#CBD5E1" }}>
                          Hanya dari satu posisi malam ini tanpa penjagaan
                        </div>
                      </div>
                    </div>
                    <div style={{ padding: "8px 16px", borderRadius: 12, backgroundColor: "#DC2626", color: "#FFFFFF", fontSize: 16, fontWeight: 900 }}>
                      -7 HARI
                    </div>
                  </div>
                </FrostedCard>
              </VoSyncedReveal>
            )}
          </div>
        </div>
      </CameraRig>
    </BeatShell>
  );
};

// -----------------------------------------------------------------------------
// BEAT 2 (8533 - 16700ms): Big Question + Head Fake A (Alarm Harga & Begadang)
// Unique Metaphor: Blueprint "Analisa Rapi" Header + iOS Price Alarm Toggle Stack + Cursor
// -----------------------------------------------------------------------------
export const Beat2QuestionAlarmsMyth: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = sceneStartMs + (frame / fps) * 1000;

  const alarms = [
    { time: "01:30", tag: "Alarm Gold 2650", ms: 13560 },
    { time: "03:00", tag: "Cek Chart Sesi Malam", ms: 14780 },
    { time: "04:30", tag: "Begadang Sebelum Subuh", ms: 15500 },
  ];

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.22}
        autoMotionBlur={0.35}
        keyframes={[
          { ms: 0, x: 0, y: 0, zoom: 1.0, rotateY: 2, curve: "expoOut" },
          { ms: 4000, x: 8, y: 12, zoom: 1.06, rotateY: -1.5, curve: "appleFluid" },
          { ms: 7200, x: 0, y: 0, zoom: 1.11, rotateY: 0, curve: "quintOut" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div style={{ position: "relative", width: 860, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
            {/* Big Question Card */}
            <VoSyncedReveal triggerMs={8540} sceneStartMs={sceneStartMs} direction="down" durationFrames={13} curve="backSoft">
              <FrostedCard variant="white" accentTop="mint" width={820} padding="24px 30px" borderRadius={30}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <HelpCircle size={32} color="#15803D" />
                    <div>
                      <div style={{ fontSize: 25, fontWeight: 900, color: "#0F172A" }}>
                        Kenapa Trader Manual Sering Jebol?
                      </div>
                      <div style={{ fontSize: 16, fontWeight: 700, color: "#15803D" }}>
                        Padahal analisanya udah rapi!
                      </div>
                    </div>
                  </div>
                  <div style={{ padding: "8px 16px", borderRadius: 999, backgroundColor: "#DCFCE7", color: "#14532D", fontSize: 15, fontWeight: 800 }}>
                    ANALISA: RAPI ✓
                  </div>
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            {/* Head Fake A: Alarm Stack */}
            <VoSyncedReveal triggerMs={12220} sceneStartMs={sceneStartMs} direction="up" durationFrames={13} curve="expoOut">
              <div style={{ position: "relative" }}>
                <FrostedCard variant="mint" width={820} padding="26px 32px" borderRadius={32}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <AlarmClock size={24} color="#14532D" />
                      <span style={{ fontSize: 21, fontWeight: 800, color: "#0F172A" }}>
                        Tebakan Umum: Kurang Begadang & Alarm?
                      </span>
                    </div>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    {alarms.map((a) => {
                      const on = currentMs >= a.ms;
                      return (
                        <div
                          key={a.time}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            padding: "16px 22px",
                            borderRadius: 22,
                            backgroundColor: on ? "rgba(255,255,255,0.88)" : "rgba(255,255,255,0.45)",
                            border: "1.5px solid rgba(15,23,42,0.08)",
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
                            <span style={{ fontSize: 34, fontWeight: 900, color: "#0F172A", fontVariantNumeric: "tabular-nums" }}>
                              {a.time}
                            </span>
                            <span style={{ fontSize: 18, fontWeight: 700, color: "#475569" }}>
                              {a.tag}
                            </span>
                          </div>
                          {/* Toggle Switch */}
                          <div
                            style={{
                              width: 64,
                              height: 36,
                              borderRadius: 999,
                              backgroundColor: on ? "#16A34A" : "#CBD5E1",
                              padding: 4,
                              display: "flex",
                              justifyContent: on ? "flex-end" : "flex-start",
                              alignItems: "center",
                            }}
                          >
                            <div style={{ width: 28, height: 28, borderRadius: "50%", backgroundColor: "#FFFFFF", boxShadow: "0 2px 6px rgba(0,0,0,0.2)" }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </FrostedCard>

                <VirtualCursor
                  fromX={620}
                  fromY={360}
                  toX={715}
                  toY={248}
                  startFrame={Math.round(((14100 - sceneStartMs) / 1000) * fps)}
                  clickFrame={Math.round(((15500 - sceneStartMs) / 1000) * fps)}
                />
              </div>
            </VoSyncedReveal>
          </div>
        </div>
      </CameraRig>
    </BeatShell>
  );
};

// -----------------------------------------------------------------------------
// BEAT 3 (16700 - 24900ms): HEAD FAKE #1 ("Salah Total!") -> 24H Orbit vs Human Sleep Cutoff
// Unique Metaphor: Dark Obsidian Alert Core + 24H Non-Stop Orbit Ring + Sleep Cutoff Meter
// -----------------------------------------------------------------------------
export const Beat3HeadFake24hVsHuman: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = sceneStartMs + (frame / fps) * 1000;

  const orbitDeg = (frame * 4.2) % 360;
  const humanCap = currentMs >= 20500;

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.2}
        autoMotionBlur={0.46}
        keyframes={[
          { ms: 0, x: 0, y: 0, zoom: 1.14, rotate: -1.8, curve: "expoOut" },
          { ms: 420, x: 0, y: 0, zoom: 1.0, rotate: 0, curve: "backSoft" },
          { ms: 4600, x: 0, y: 12, zoom: 1.05, rotate: 0, curve: "appleFluid" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div style={{ position: "relative", width: 860, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
            <DepthLayer
              depth={0.4}
              rackFocusBlur={8}
              style={{
                position: "absolute",
                width: 820,
                height: 460,
                borderRadius: 36,
                background: "rgba(254, 202, 202, 0.32)",
                opacity: 0.45,
                pointerEvents: "none",
              }}
            >
              <div />
            </DepthLayer>

            {/* Dark Alert Twist Header */}
            <VoSyncedReveal triggerMs={16720} sceneStartMs={sceneStartMs} direction="scale" durationFrames={10} curve="backSoft">
              <FrostedCard variant="dark" accentTop="danger" width={820} padding="26px 34px" borderRadius={30}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                    <AlertOctagon size={38} color="#F87171" />
                    <div>
                      <div style={{ fontSize: 38, fontWeight: 900, color: "#FFFFFF" }}>
                        SALAH TOTAL!
                      </div>
                      <div style={{ fontSize: 18, fontWeight: 600, color: "#FCA5A5" }}>
                        Bukan salah begadang atau kurang alarm
                      </div>
                    </div>
                  </div>
                  <span style={{ padding: "8px 16px", borderRadius: 12, backgroundColor: "rgba(239,68,68,0.22)", color: "#FCA5A5", fontSize: 16, fontWeight: 800 }}>
                    MYTH BROKEN
                  </span>
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            {/* Dual Metric Bento: 24H Gold Orbit vs Human Sleep Limit */}
            <div style={{ width: 820, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, zIndex: 2 }}>
              {/* Left: Emas 24 Jam Non-Stop */}
              <VoSyncedReveal triggerMs={18080} sceneStartMs={sceneStartMs} direction="left" durationFrames={13} curve="expoOut">
                <FrostedCard variant="white" accentTop="mint" width="100%" padding="28px 24px" borderRadius={30}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 12 }}>
                    <div
                      style={{
                        width: 126,
                        height: 126,
                        borderRadius: "50%",
                        border: "8px solid #DCFCE7",
                        position: "relative",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <div
                        style={{
                          position: "absolute",
                          inset: -8,
                          borderRadius: "50%",
                          borderTop: "8px solid #16A34A",
                          borderRight: "8px solid transparent",
                          borderBottom: "8px solid transparent",
                          borderLeft: "8px solid transparent",
                          transform: `rotate(${orbitDeg}deg)`,
                        }}
                      />
                      <span style={{ fontSize: 32, fontWeight: 900, color: "#14532D" }}>24H</span>
                    </div>
                    <div style={{ fontSize: 23, fontWeight: 900, color: "#0F172A" }}>
                      Emas Non-Stop
                    </div>
                    <div style={{ fontSize: 15, fontWeight: 600, color: "#475569" }}>
                      Volatilitas jalan terus siang & malam
                    </div>
                  </div>
                </FrostedCard>
              </VoSyncedReveal>

              {/* Right: Tangan Manusia Tidur */}
              <VoSyncedReveal triggerMs={20500} sceneStartMs={sceneStartMs} direction="right" durationFrames={13} curve="expoOut">
                <FrostedCard variant="danger" width="100%" padding="28px 24px" borderRadius={30}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 12 }}>
                    <div
                      style={{
                        width: 126,
                        height: 126,
                        borderRadius: "50%",
                        backgroundColor: "rgba(220,38,38,0.12)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <BatteryLow size={56} color="#DC2626" />
                    </div>
                    <div style={{ fontSize: 23, fontWeight: 900, color: "#7F1D1D" }}>
                      Tangan Manusia
                    </div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: "#991B1B" }}>
                      {humanCap ? "Gagal geser strategi saat tidur" : "Butuh istirahat"}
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
// BEAT 4 (24900 - 34733ms): LOOP 2 RE-HOOK -> Aman 24H Tanpa Biaya vs Robot Kaku Nyangkut
// Unique Metaphor: 24H Safe Goal Header + Jagged Zigzag "Robot Kaku" Trap Simulator
// -----------------------------------------------------------------------------
export const Beat4RehookRobotMyth: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = sceneStartMs + (frame / fps) * 1000;

  const isFly = currentMs >= 33120;
  const isCrash = currentMs >= 33920;

  const zigPath = "M 20 110 L 120 35 L 220 135 L 330 28 L 440 148 L 560 45 L 680 130";
  const zigP = useMsProgress(29580, 2600, sceneStartMs, "expoOut");
  const zigEvo = evolvePath(zigP, zigPath);

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.24}
        autoMotionBlur={0.35}
        keyframes={[
          { ms: 0, x: -12, y: 0, zoom: 1.0, rotateY: 2, curve: "expoOut" },
          { ms: 4600, x: 10, y: -10, zoom: 1.06, rotateY: -1.5, curve: "appleFluid" },
          { ms: 8400, x: 0, y: 8, zoom: 1.1, rotateY: 0, curve: "backSoft" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div style={{ width: 860, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
            {/* Loop 2 Re-Hook Pill */}
            <VoSyncedReveal triggerMs={24920} sceneStartMs={sceneStartMs} direction="down" durationFrames={13} curve="backSoft">
              <FrostedCard variant="dark" accentTop="mint" width={820} padding="22px 30px" borderRadius={28}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <Clock size={30} color="#4ADE80" />
                    <div>
                      <div style={{ fontSize: 23, fontWeight: 900, color: "#FFFFFF" }}>
                        Gimana Saldo Tetap Kerja 24 Jam?
                      </div>
                      <div style={{ fontSize: 15, fontWeight: 600, color: "#94A3B8" }}>
                        Aman & tanpa biaya member mahal
                      </div>
                    </div>
                  </div>
                  <div style={{ padding: "8px 16px", borderRadius: 999, backgroundColor: "rgba(74,222,128,0.18)", color: "#4ADE80", fontSize: 15, fontWeight: 800 }}>
                    0% MEMBER FEE
                  </div>
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            {/* Head Fake #2 Expectation A: Conventional Robot Kaku */}
            <VoSyncedReveal triggerMs={29580} sceneStartMs={sceneStartMs} direction="up" durationFrames={14} curve="expoOut">
              <FrostedCard variant="white" accentTop="danger" width={820} padding="28px 34px" borderRadius={32}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <Bot size={28} color="#DC2626" />
                    <span style={{ fontSize: 23, fontWeight: 900, color: "#0F172A" }}>
                      Anggapan Umum: Robot Itu Kaku
                    </span>
                  </div>
                  <span style={{ padding: "6px 14px", borderRadius: 12, backgroundColor: "#FEE2E2", color: "#DC2626", fontSize: 15, fontWeight: 900 }}>
                    RENTAN NYANGKUT
                  </span>
                </div>

                {/* Volatility Simulator */}
                <div
                  style={{
                    height: 190,
                    borderRadius: 22,
                    backgroundColor: "rgba(255,255,255,0.75)",
                    border: "1.5px solid rgba(15,23,42,0.08)",
                    padding: 14,
                  }}
                >
                  <svg width="100%" height="100%" viewBox="0 0 700 170">
                    <path
                      d={zigPath}
                      fill="none"
                      stroke="#DC2626"
                      strokeWidth={6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray={zigEvo.strokeDasharray}
                      strokeDashoffset={zigEvo.strokeDashoffset}
                    />
                  </svg>
                </div>

                {/* Fly / Crash Stress Tags */}
                <div style={{ marginTop: 18, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                  <div
                    style={{
                      padding: "14px 18px",
                      borderRadius: 18,
                      backgroundColor: isFly ? "#FEE2E2" : "rgba(15,23,42,0.05)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <TrendingUp size={22} color="#DC2626" />
                      <span style={{ fontSize: 18, fontWeight: 800, color: "#0F172A" }}>Harga Terbang</span>
                    </div>
                    <span style={{ fontSize: 14, fontWeight: 900, color: "#DC2626" }}>LOCKED</span>
                  </div>

                  <div
                    style={{
                      padding: "14px 18px",
                      borderRadius: 18,
                      backgroundColor: isCrash ? "#FEE2E2" : "rgba(15,23,42,0.05)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <TrendingDown size={22} color="#DC2626" />
                      <span style={{ fontSize: 18, fontWeight: 800, color: "#0F172A" }}>Harga Anjlok</span>
                    </div>
                    <span style={{ fontSize: 14, fontWeight: 900, color: "#DC2626" }}>FLOATING</span>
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
// BEAT 5 (34733 - 47967ms): HEAD FAKE #2 REVEAL -> EA Scalvex AI Core (3 Detik + 24/7 + 0% Fee)
// Unique Metaphor: 3.0s Radial Execution Dial + Auto-Order Matrix + Zero-Fee Emerald Footer
// -----------------------------------------------------------------------------
export const Beat5ScalvexAiCore: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = sceneStartMs + (frame / fps) * 1000;

  const ringP = useMsProgress(39000, 4400, sceneStartMs, "expoOut");
  const secVal = interpolate(ringP, [0, 1], [3.0, 0.0]);
  const r = 64;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ * (1 - ringP);

  const tiles = [
    { label: "BUY", sub: "Entry Otomatis", ms: 39860, color: "#16A34A", icon: TrendingUp },
    { label: "SELL", sub: "Arah Presisi", ms: 40560, color: "#0EA5E9", icon: TrendingDown },
    { label: "STOP LOSS", sub: "Anti-MC Shield", ms: 41100, color: "#F59E0B", icon: ShieldCheck },
    { label: "TARGET PROFIT", sub: "Lock Cuan", ms: 42000, color: "#10B981", icon: Target },
  ];

  const isAdaptive = currentMs >= 44080;

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.22}
        autoMotionBlur={0.34}
        keyframes={[
          { ms: 0, x: 0, y: -12, zoom: 1.0, rotateY: -2, curve: "expoOut" },
          { ms: 5500, x: 8, y: 4, zoom: 1.05, rotateY: 1, curve: "appleFluid" },
          { ms: 10500, x: 0, y: 12, zoom: 1.08, rotateY: 0, curve: "backSoft" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div style={{ width: 860, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
            {/* Top Brand Reveal */}
            <VoSyncedReveal triggerMs={34740} sceneStartMs={sceneStartMs} direction="down" durationFrames={12} curve="backSoft">
              <FrostedCard variant="dark" accentTop="mint" width={820} padding="22px 30px" borderRadius={28}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <Cpu size={32} color="#4ADE80" />
                    <div>
                      <div style={{ fontSize: 28, fontWeight: 900, color: "#FFFFFF" }}>
                        Beda Sama EA SCALVEX!
                      </div>
                      <div style={{ fontSize: 15, fontWeight: 600, color: "#86EFAC" }}>
                        Robot AI Anti-MC • Analisa Real-Time Gold
                      </div>
                    </div>
                  </div>
                  <div style={{ padding: "8px 18px", borderRadius: 999, backgroundColor: "#16A34A", color: "#FFFFFF", fontSize: 16, fontWeight: 900 }}>
                    AI CORE ACTIVE
                  </div>
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            {/* Middle Split: 3-Second Ring + 4 Auto Execution Tiles */}
            <VoSyncedReveal triggerMs={36520} sceneStartMs={sceneStartMs} direction="up" durationFrames={14} curve="expoOut">
              <FrostedCard variant="mint" width={820} padding="26px 30px" borderRadius={32}>
                <div style={{ display: "grid", gridTemplateColumns: "230px 1fr", gap: 24, alignItems: "center" }}>
                  {/* 3-Second Radial Countdown */}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: 18,
                      borderRadius: 26,
                      backgroundColor: "rgba(255,255,255,0.72)",
                      border: "1.5px solid rgba(22,163,74,0.22)",
                    }}
                  >
                    <svg width="156" height="156" viewBox="0 0 156 156">
                      <circle cx="78" cy="78" r={r} fill="none" stroke="rgba(21,128,61,0.16)" strokeWidth="12" />
                      <circle
                        cx="78"
                        cy="78"
                        r={r}
                        fill="none"
                        stroke="#16A34A"
                        strokeWidth="12"
                        strokeLinecap="round"
                        strokeDasharray={circ}
                        strokeDashoffset={dashOffset}
                        transform="rotate(-90 78 78)"
                      />
                      <text x="78" y="84" textAnchor="middle" fill="#14532D" fontSize="34" fontWeight="900">
                        {currentMs >= 43280 ? "3 DET" : `${secVal.toFixed(1)}s`}
                      </text>
                    </svg>
                    <div style={{ fontSize: 16, fontWeight: 800, color: "#15803D", marginTop: 6 }}>
                      EKSEKUSI INSTAN
                    </div>
                  </div>

                  {/* 2x2 Auto-Order Matrix */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    {tiles.map((tile) => {
                      const on = currentMs >= tile.ms;
                      const Icon = tile.icon;
                      return (
                        <div
                          key={tile.label}
                          style={{
                            padding: "16px 18px",
                            borderRadius: 20,
                            backgroundColor: on ? "#FFFFFF" : "rgba(255,255,255,0.45)",
                            border: on ? `2px solid ${tile.color}` : "1.5px solid rgba(15,23,42,0.08)",
                            boxShadow: on ? "0 10px 24px rgba(15,23,42,0.09)" : "none",
                            opacity: on ? 1 : 0.45,
                            transform: `scale(${on ? 1 : 0.96})`,
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                            <Icon size={22} color={tile.color} />
                            <CheckCircle2 size={18} color={on ? "#16A34A" : "#94A3B8"} />
                          </div>
                          <div style={{ fontSize: 19, fontWeight: 900, color: "#0F172A", marginTop: 8 }}>
                            {tile.label}
                          </div>
                          <div style={{ fontSize: 13, fontWeight: 700, color: "#475569" }}>
                            {tile.sub}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            {/* Bottom Adaptive + Zero Fee Footer */}
            {isAdaptive && (
              <VoSyncedReveal triggerMs={44080} sceneStartMs={sceneStartMs} direction="up" durationFrames={12} curve="backSoft">
                <div style={{ width: 820, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                  <FrostedCard variant="white" accentTop="mint" width="100%" padding="18px 22px" borderRadius={24}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <Zap size={26} color="#15803D" />
                      <div>
                        <div style={{ fontSize: 20, fontWeight: 900, color: "#0F172A" }}>Adaptif 24 Jam</div>
                        <div style={{ fontSize: 14, fontWeight: 600, color: "#475569" }}>Ikuti volatilitas otomatis</div>
                      </div>
                    </div>
                  </FrostedCard>

                  <FrostedCard variant="white" accentTop="mint" width="100%" padding="18px 22px" borderRadius={24}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <Sparkles size={26} color="#15803D" />
                      <div>
                        <div style={{ fontSize: 20, fontWeight: 900, color: "#0F172A" }}>0% Biaya Member</div>
                        <div style={{ fontSize: 14, fontWeight: 600, color: "#475569" }}>Tanpa bagi hasil profit</div>
                      </div>
                    </div>
                  </FrostedCard>
                </div>
              </VoSyncedReveal>
            )}
          </div>
        </div>
      </CameraRig>
    </BeatShell>
  );
};

// -----------------------------------------------------------------------------
// BEAT 6 (47967 - 52700ms): CTA Finale -> Stop Begadang -> Buktikan Dalam 5 Hari
// Unique Metaphor: Crossed Night Chart Pill + 5-Day Proof Launch Strip + Cursor Click
// -----------------------------------------------------------------------------
export const Beat6StopBegadangCta: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = sceneStartMs + (frame / fps) * 1000;

  const crossed = currentMs >= 48150;
  const strikeP = useMsProgress(48150, 650, sceneStartMs, "expoOut");
  const activeLaunch = currentMs >= 49720;

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.2}
        autoMotionBlur={0.3}
        keyframes={[
          { ms: 0, x: 0, y: -6, zoom: 1.0, curve: "expoOut" },
          { ms: 2200, x: 0, y: 8, zoom: 1.05, curve: "appleFluid" },
          { ms: 4200, x: 0, y: 12, zoom: 1.08, curve: "quintOut" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div style={{ position: "relative", width: 860, display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
            {/* Top Crossed Out Old Habit */}
            <VoSyncedReveal triggerMs={47967} sceneStartMs={sceneStartMs} direction="down" durationFrames={11} curve="expoOut">
              <FrostedCard variant="danger" width={760} padding="22px 30px" borderRadius={28}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>
                  <Moon size={28} color="#DC2626" />
                  <CrossedOff color="#DC2626" strokeWidth={6} disabled={!crossed} progress={crossed ? strikeP : 0}>
                    <span style={{ fontSize: 28, fontWeight: 900, color: "#7F1D1D" }}>
                      Begadang Mantengin Chart
                    </span>
                  </CrossedOff>
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            {/* Primary Scalvex 5-Day Proof Card */}
            <VoSyncedReveal triggerMs={49400} sceneStartMs={sceneStartMs} direction="up" durationFrames={12} curve="backSoft">
              <div style={{ position: "relative" }}>
                <FrostedCard variant={activeLaunch ? "dark" : "mint"} accentTop="mint" width={820} padding="30px 36px" borderRadius={34}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ fontSize: 16, fontWeight: 800, color: activeLaunch ? "#4ADE80" : "#15803D" }}>
                        EA SCALVEX • ANTI-MC ROBOT
                      </div>
                      <div style={{ fontSize: 34, fontWeight: 900, color: activeLaunch ? "#FFFFFF" : "#14532D", marginTop: 4 }}>
                        Mulai Sekarang
                      </div>
                      <div style={{ fontSize: 20, fontWeight: 700, color: activeLaunch ? "#CBD5E1" : "#334155", marginTop: 4 }}>
                        Buktikan Performanya Dalam 5 Hari
                      </div>
                    </div>
                    <div
                      style={{
                        width: 68,
                        height: 68,
                        borderRadius: 22,
                        background: "linear-gradient(135deg, #16A34A 0%, #10B981 100%)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Rocket size={34} color="#FFFFFF" />
                    </div>
                  </div>

                  {/* 5-Day Verification Strip */}
                  <div style={{ marginTop: 22, display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 10 }}>
                    {["Hari 1", "Hari 2", "Hari 3", "Hari 4", "Hari 5 ✓"].map((d, idx) => (
                      <div
                        key={d}
                        style={{
                          padding: "10px 8px",
                          borderRadius: 14,
                          textAlign: "center",
                          backgroundColor: activeLaunch ? "rgba(74, 222, 128, 0.18)" : "rgba(255,255,255,0.7)",
                          border: "1px solid rgba(74, 222, 128, 0.4)",
                          fontSize: 15,
                          fontWeight: 800,
                          color: idx === 4 ? "#4ADE80" : activeLaunch ? "#F8FAFC" : "#14532D",
                        }}
                      >
                        {d}
                      </div>
                    ))}
                  </div>
                </FrostedCard>

                <VirtualCursor
                  fromX={660}
                  fromY={230}
                  toX={430}
                  toY={86}
                  startFrame={Math.round(((49100 - sceneStartMs) / 1000) * fps)}
                  clickFrame={Math.round(((50040 - sceneStartMs) / 1000) * fps)}
                />
              </div>
            </VoSyncedReveal>
          </div>
        </div>
      </CameraRig>
    </BeatShell>
  );
};
