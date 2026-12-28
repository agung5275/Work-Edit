import React from "react";
import { evolvePath } from "@remotion/paths";
import { CrossedOff } from "@remotion/rough-notation";
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  ArrowDownRight,
  Award,
  BarChart3,
  BellRing,
  CheckCircle2,
  Coins,
  Flame,
  HelpCircle,
  Layers,
  Lock,
  MessageCircle,
  Radio,
  Receipt,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  TrendingDown,
  TrendingUp,
  UserX,
  Wallet,
  XCircle,
} from "lucide-react";
import {
  Easing,
  interpolate,
  spring,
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
// BEAT 1 (0 - 10267ms): Stakes - Modal $50 Ludes < 1 Minggu -> Donasi Market
// Unique Metaphor: Gold Wallet Burn Meter + 7-Day Drain Bar + Market Donation Receipt
// -----------------------------------------------------------------------------
export const Beat1StakesGoldVault: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = sceneStartMs + (frame / fps) * 1000;

  const isBurning = currentMs >= 2760;
  const isDonated = currentMs >= 6880;
  const equityVal = useCounter(50.0, 2.4, 2760, 5600, sceneStartMs);
  const daysDrain = useCounter(1, 6, 2760, 4800, sceneStartMs);

  const dropPath = "M 18 28 L 88 24 L 154 42 L 224 38 L 296 78 L 368 122 L 430 144";
  const pathReveal = useMsProgress(2760, 2200, sceneStartMs, "expoOut");
  const evolved = evolvePath(pathReveal, dropPath);

  const barHeights = [92, 84, 71, 56, 38, 19, 8];

  return (
    <BeatShell durationInFrames={durationInFrames} immediateStart>
      <CameraRig
        drift={0.28}
        autoMotionBlur={0.38}
        keyframes={[
          { ms: 0, x: 0, y: 8, zoom: 1.0, rotateY: -2, curve: "expoOut" },
          { ms: 3000, x: 12, y: -6, zoom: 1.05, rotateY: 1.5, curve: "appleFluid" },
          { ms: 7000, x: -10, y: 18, zoom: 1.09, rotateY: -1, curve: "quintOut" },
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
              gap: 14,
            }}
          >
            {/* Satellite 1: Habit Alert Pill at 4880ms cleanly above the main card */}
            {currentMs >= 4880 && (
              <VoSyncedReveal
                triggerMs={4880}
                sceneStartMs={sceneStartMs}
                direction="down"
                durationFrames={12}
                curve="backSoft"
                style={{ alignSelf: "flex-start", marginLeft: 20, zIndex: 4 }}
              >
                <div
                  style={{
                    padding: "13px 24px",
                    borderRadius: 999,
                    background: "rgba(15, 23, 42, 0.92)",
                    color: "#F8FAFC",
                    fontSize: 20,
                    fontWeight: 800,
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    boxShadow: STYLE_THEME.shadows.darkGlass,
                    border: "1.5px solid rgba(255,255,255,0.22)",
                  }}
                >
                  <AlertTriangle size={20} color="#FBBF24" />
                  1 Kebiasaan Sebelum Entry Emas
                </div>
              </VoSyncedReveal>
            )}

            <NullParent
              wiggle={{ freq: 0.08, ampY: 3.5, ampRotate: 0.3 }}
              keyframes={[
                { ms: 0, y: 0, scale: 1, curve: "expoOut" },
                { ms: 6880, y: 0, scale: 0.96, curve: "appleFluid" },
              ]}
            >
              <FrostedCard
                variant={isBurning ? "danger" : "mint"}
                width={820}
                padding="34px 38px"
                borderRadius={34}
              >
                {/* Header Row */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <div
                      style={{
                        width: 52,
                        height: 52,
                        borderRadius: 16,
                        backgroundColor: isBurning ? "rgba(220,38,38,0.14)" : "rgba(21,128,61,0.14)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Wallet size={28} color={isBurning ? "#DC2626" : "#14532D"} />
                    </div>
                    <div>
                      <div style={{ fontSize: 22, fontWeight: 800, color: "#0F172A" }}>
                        Akun Emas Pemula
                      </div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: "#475569" }}>
                        XAU/USD • Modal Awal
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      padding: "8px 18px",
                      borderRadius: 999,
                      backgroundColor: isBurning ? "#DC2626" : "#15803D",
                      color: "#FFFFFF",
                      fontSize: 16,
                      fontWeight: 800,
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    {isBurning ? <Flame size={16} /> : <Coins size={16} />}
                    {isBurning ? `HARI KE-${Math.round(daysDrain)} • LUDES` : "SALDO SIAP ENTRY"}
                  </div>
                </div>

                {/* Main Counter + Sparkline */}
                <div style={{ marginTop: 26, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 24 }}>
                  <div>
                    <div style={{ fontSize: 17, fontWeight: 700, color: isBurning ? "#B91C1C" : "#15803D" }}>
                      {isBurning ? "Ekuitas Tersisa" : "Tabungan Modal"}
                    </div>
                    <div
                      style={{
                        fontSize: 84,
                        fontWeight: 900,
                        letterSpacing: -3,
                        lineHeight: 1.05,
                        fontVariantNumeric: "tabular-nums",
                        color: isBurning ? "#DC2626" : "#14532D",
                      }}
                    >
                      ${equityVal.toFixed(2)}
                    </div>
                    <div style={{ marginTop: 8, fontSize: 18, fontWeight: 700, color: "#334155" }}>
                      {isBurning ? "-95.2% dalam < 1 minggu" : "Target Entry Gold Hari Ini"}
                    </div>
                  </div>

                  {/* Mini SVG Equity Plunge */}
                  <div
                    style={{
                      width: 340,
                      height: 156,
                      borderRadius: 22,
                      backgroundColor: "rgba(255,255,255,0.58)",
                      border: "1.5px solid rgba(15,23,42,0.08)",
                      padding: 10,
                    }}
                  >
                    <svg width="100%" height="100%" viewBox="0 0 448 160">
                      <path
                        d={dropPath}
                        fill="none"
                        stroke={isBurning ? "#DC2626" : "#16A34A"}
                        strokeWidth={6}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeDasharray={evolved.strokeDasharray}
                        strokeDashoffset={evolved.strokeDashoffset}
                      />
                    </svg>
                  </div>
                </div>

                {/* 7-Day Burn Meter */}
                <div style={{ marginTop: 26 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, fontWeight: 700, color: "#475569", marginBottom: 10 }}>
                    <span>KETAHANAN SALDO 7 HARI</span>
                    <span style={{ color: isBurning ? "#DC2626" : "#15803D" }}>
                      {isBurning ? "MARGIN CALL ZONE" : "DAY 1"}
                    </span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 10, alignItems: "end", height: 68 }}>
                    {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((d, idx) => {
                      const active = isBurning && idx <= Math.round(daysDrain);
                      return (
                        <div key={d} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                          <div
                            style={{
                              width: "100%",
                              height: Math.max(12, Math.round(barHeights[idx] * 0.48)),
                              borderRadius: 8,
                              backgroundColor: active
                                ? idx >= 4
                                  ? "#DC2626"
                                  : "#F97316"
                                : "rgba(21,128,61,0.22)",
                            }}
                          />
                          <span style={{ fontSize: 13, fontWeight: 700, color: "#334155" }}>{d}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </FrostedCard>
            </NullParent>

            {/* Satellite 2: Donasi Market Receipt Card at 6880ms */}
            {isDonated && (
              <VoSyncedReveal
                triggerMs={6880}
                sceneStartMs={sceneStartMs}
                direction="up"
                durationFrames={14}
                curve="backSoft"
                style={{ zIndex: 5 }}
              >
                <FrostedCard variant="dark" width={680} padding="20px 28px" borderRadius={26}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      <Receipt size={30} color="#F87171" />
                      <div>
                        <div style={{ fontSize: 22, fontWeight: 800, color: "#FFFFFF" }}>
                          Entry Berikutnya = Donasi Market
                        </div>
                        <div style={{ fontSize: 15, fontWeight: 600, color: "#CBD5E1" }}>
                          Top-up ulang tanpa ubah cara masuk
                        </div>
                      </div>
                    </div>
                    <div
                      style={{
                        padding: "8px 16px",
                        borderRadius: 12,
                        border: "2px solid #EF4444",
                        color: "#FCA5A5",
                        fontSize: 17,
                        fontWeight: 900,
                        transform: "rotate(-4deg)",
                      }}
                    >
                      HANGUS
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
// BEAT 2 (10267 - 17833ms): Big Question + Head Fake A (Spaghetti Indicator Chart)
// Unique Metaphor: 2.5D Candlestick Terminal Crowded with Overlapping Indicators
// -----------------------------------------------------------------------------
export const Beat2QuestionOverloadChart: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = sceneStartMs + (frame / fps) * 1000;

  const line1P = useMsProgress(13200, 900, sceneStartMs, "expoOut");
  const line2P = useMsProgress(14600, 900, sceneStartMs, "expoOut");
  const line3P = useMsProgress(15600, 900, sceneStartMs, "expoOut");

  const pathA = "M 20 190 Q 130 90, 240 160 T 460 110 T 680 150";
  const pathB = "M 20 120 Q 150 220, 280 95 T 500 185 T 680 75";
  const pathC = "M 20 155 C 120 40, 260 250, 390 80 S 570 220, 680 125";

  const evoA = evolvePath(line1P, pathA);
  const evoB = evolvePath(line2P, pathB);
  const evoC = evolvePath(line3P, pathC);

  const indChips = [
    { label: "RSI (14)", ms: 13500, color: "#3B82F6" },
    { label: "MACD", ms: 14100, color: "#8B5CF6" },
    { label: "Bollinger", ms: 14700, color: "#EC4899" },
    { label: "EMA 200", ms: 15300, color: "#F59E0B" },
    { label: "Ichimoku", ms: 16000, color: "#EF4444" },
  ];

  const candles = [130, 118, 138, 102, 122, 92, 114, 148, 125, 162, 140, 172];

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.25}
        autoMotionBlur={0.4}
        keyframes={[
          { ms: 0, x: 0, y: 0, zoom: 1.0, rotateY: 2, curve: "expoOut" },
          { ms: 3200, x: -12, y: 10, zoom: 1.08, rotateY: -1.5, curve: "appleFluid" },
          { ms: 6800, x: 10, y: -8, zoom: 1.13, rotateY: 0, curve: "quintOut" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div style={{ width: 860, display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
            {/* Top Big Question Pill */}
            <VoSyncedReveal triggerMs={10267} sceneStartMs={sceneStartMs} direction="down" durationFrames={12} curve="backSoft">
              <FrostedCard variant="white" width={780} padding="20px 30px" borderRadius={999}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>
                  <HelpCircle size={32} color="#15803D" />
                  <span style={{ fontSize: 27, fontWeight: 900, color: "#0F172A" }}>
                    Kenapa Akun Kecil Paling Cepat Habis?
                  </span>
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            {/* Head Fake A Terminal: Cluttered Chart Myth */}
            <VoSyncedReveal triggerMs={13200} sceneStartMs={sceneStartMs} direction="up" durationFrames={14} curve="expoOut">
              <div style={{ position: "relative" }}>
                <FrostedCard variant="mint" width={820} padding="28px 34px" borderRadius={34}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <BarChart3 size={26} color="#14532D" />
                      <span style={{ fontSize: 22, fontWeight: 800, color: "#0F172A" }}>
                        Asumsi Umum: Tambah Indikator!
                      </span>
                    </div>
                    <span
                      style={{
                        padding: "6px 14px",
                        borderRadius: 999,
                        backgroundColor: "rgba(245, 158, 11, 0.20)",
                        color: "#92400E",
                        fontSize: 14,
                        fontWeight: 800,
                      }}
                    >
                      OVER-ANALYSIS
                    </span>
                  </div>

                  {/* Chart Viewport */}
                  <div
                    style={{
                      position: "relative",
                      height: 290,
                      borderRadius: 24,
                      backgroundColor: "rgba(255,255,255,0.68)",
                      border: "1.5px solid rgba(15,23,42,0.09)",
                      padding: "16px 20px",
                      overflow: "hidden",
                    }}
                  >
                    {/* Candles */}
                    <div style={{ position: "absolute", inset: "30px 36px", display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
                      {candles.map((h, i) => (
                        <div
                          key={i}
                          style={{
                            width: 18,
                            height: h,
                            borderRadius: 6,
                            backgroundColor: i % 3 === 0 ? "rgba(220,38,38,0.45)" : "rgba(22,163,74,0.45)",
                          }}
                        />
                      ))}
                    </div>

                    {/* Spaghetti Lines */}
                    <svg width="100%" height="100%" viewBox="0 0 700 260" style={{ position: "relative", zIndex: 2 }}>
                      <path
                        d={pathA}
                        fill="none"
                        stroke="#3B82F6"
                        strokeWidth={5}
                        strokeDasharray={evoA.strokeDasharray}
                        strokeDashoffset={evoA.strokeDashoffset}
                      />
                      <path
                        d={pathB}
                        fill="none"
                        stroke="#EC4899"
                        strokeWidth={5}
                        strokeDasharray={evoB.strokeDasharray}
                        strokeDashoffset={evoB.strokeDashoffset}
                      />
                      <path
                        d={pathC}
                        fill="none"
                        stroke="#F59E0B"
                        strokeWidth={5}
                        strokeDasharray={evoC.strokeDasharray}
                        strokeDashoffset={evoC.strokeDashoffset}
                      />
                    </svg>
                  </div>

                  {/* Indicator Pills Stacking Up */}
                  <div style={{ marginTop: 18, display: "flex", flexWrap: "wrap", gap: 10 }}>
                    {indChips.map((chip) => {
                      const on = currentMs >= chip.ms;
                      return (
                        <div
                          key={chip.label}
                          style={{
                            padding: "8px 16px",
                            borderRadius: 12,
                            backgroundColor: on ? chip.color : "rgba(255,255,255,0.5)",
                            color: on ? "#FFFFFF" : "#64748B",
                            fontSize: 16,
                            fontWeight: 800,
                            transform: `scale(${on ? 1 : 0.92})`,
                            opacity: on ? 1 : 0.35,
                          }}
                        >
                          + {chip.label}
                        </div>
                      );
                    })}
                  </div>
                </FrostedCard>

                <VirtualCursor
                  fromX={620}
                  fromY={380}
                  toX={430}
                  toY={310}
                  startFrame={Math.round(((14000 - sceneStartMs) / 1000) * fps)}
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
// BEAT 3 (17833 - 25533ms): HEAD FAKE #1 CONTRAST -> Obsidian Shatter + 3 Traps
// Unique Metaphor: Rack-Focus Blurred Chart Backdrop + Dark-Mode Alert Core + 3 Stacked Traps
// -----------------------------------------------------------------------------
export const Beat3HeadFakeThreeTraps: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = sceneStartMs + (frame / fps) * 1000;

  const spreadShrink = useMsProgress(23920, 900, sceneStartMs, "expoOut");

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.22}
        autoMotionBlur={0.48}
        keyframes={[
          { ms: 0, x: 0, y: 0, zoom: 1.12, rotate: -1.5, curve: "expoOut" },
          { ms: 400, x: 0, y: 0, zoom: 1.0, rotate: 0, curve: "backSoft" },
          { ms: 3800, x: 0, y: 18, zoom: 1.04, rotate: 0, curve: "appleFluid" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div style={{ position: "relative", width: 860, height: 760, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>
            {/* Blurred Receding Background Chart Ghost (Rack Focus) */}
            <DepthLayer
              depth={0.45}
              rackFocusBlur={7}
              style={{
                position: "absolute",
                width: 820,
                height: 520,
                borderRadius: 36,
                background: "rgba(254, 202, 202, 0.35)",
                border: "2px dashed rgba(220,38,38,0.35)",
                opacity: 0.48,
                pointerEvents: "none",
              }}
            >
              <div />
            </DepthLayer>

            {/* Dark Obsidian Contrast Card: "PADAHAL BUKAN!" */}
            <VoSyncedReveal triggerMs={17840} sceneStartMs={sceneStartMs} direction="scale" durationFrames={11} curve="backSoft">
              <FrostedCard variant="dark" accentTop="danger" width={820} padding="26px 34px" borderRadius={30}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                    <div
                      style={{
                        width: 56,
                        height: 56,
                        borderRadius: 18,
                        backgroundColor: "rgba(239, 68, 68, 0.22)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <AlertOctagon size={32} color="#F87171" />
                    </div>
                    <div>
                      <div style={{ fontSize: 34, fontWeight: 900, color: "#FFFFFF", letterSpacing: -0.5 }}>
                        PADAHAL BUKAN!
                      </div>
                      <div style={{ fontSize: 19, fontWeight: 600, color: "#FCA5A5" }}>
                        Akun Pemula Hancur Karena Trading Sendirian
                      </div>
                    </div>
                  </div>
                  <UserX size={34} color="#F87171" />
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            {/* 3 Staggered Trap Modules Synced to VO */}
            <div style={{ width: 820, display: "flex", flexDirection: "column", gap: 14, zIndex: 2 }}>
              {/* Trap 1: Nebak Sinyal (21680ms) */}
              <VoSyncedReveal triggerMs={21680} sceneStartMs={sceneStartMs} direction="left" durationFrames={12} curve="expoOut">
                <FrostedCard variant="danger" width={820} padding="20px 28px" borderRadius={26}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                      <XCircle size={30} color="#DC2626" />
                      <div>
                        <div style={{ fontSize: 25, fontWeight: 800, color: "#0F172A" }}>
                          1. Nebak Sinyal Sendirian
                        </div>
                        <div style={{ fontSize: 16, fontWeight: 600, color: "#7F1D1D" }}>
                          Entry berdasarkan feeling tanpa konfirmasi
                        </div>
                      </div>
                    </div>
                    <div style={{ padding: "8px 16px", borderRadius: 12, backgroundColor: "#DC2626", color: "#FFFFFF", fontSize: 16, fontWeight: 800 }}>
                      50 / 50 TEBAKAN
                    </div>
                  </div>
                </FrostedCard>
              </VoSyncedReveal>

              {/* Trap 2: Gak Tahu Batas Rugi (22720ms) */}
              <VoSyncedReveal triggerMs={22720} sceneStartMs={sceneStartMs} direction="right" durationFrames={12} curve="expoOut">
                <FrostedCard variant="white" accentTop="danger" width={820} padding="20px 28px" borderRadius={26}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                      <ShieldAlert size={30} color="#DC2626" />
                      <div>
                        <div style={{ fontSize: 25, fontWeight: 800, color: "#0F172A" }}>
                          2. Nggak Tahu Batas Rugi
                        </div>
                        <div style={{ fontSize: 16, fontWeight: 600, color: "#475569" }}>
                          Floating minus dibiarkan sampai habis
                        </div>
                      </div>
                    </div>
                    <div style={{ padding: "8px 16px", borderRadius: 12, backgroundColor: "rgba(220,38,38,0.12)", color: "#DC2626", fontSize: 16, fontWeight: 900 }}>
                      STOP LOSS: OFF
                    </div>
                  </div>
                </FrostedCard>
              </VoSyncedReveal>

              {/* Trap 3: Spread Nyekek Modal Kecil (23920ms) */}
              <VoSyncedReveal triggerMs={23920} sceneStartMs={sceneStartMs} direction="up" durationFrames={12} curve="backSoft">
                <FrostedCard variant="dark" accentTop="danger" width={820} padding="22px 28px" borderRadius={26}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                      <TrendingDown size={30} color="#F87171" />
                      <div>
                        <div style={{ fontSize: 25, fontWeight: 800, color: "#FFFFFF" }}>
                          3. Spread Nyekek Modal Kecil
                        </div>
                        <div style={{ fontSize: 16, fontWeight: 600, color: "#CBD5E1" }}>
                          Baru klik entry, saldo $50 langsung kepotong lebar
                        </div>
                      </div>
                    </div>
                    <div style={{ fontSize: 18, fontWeight: 900, color: "#F87171" }}>
                      {currentMs >= 23920 ? "-35 PTS" : "SPREAD"}
                    </div>
                  </div>
                  <div style={{ height: 10, borderRadius: 99, backgroundColor: "rgba(255,255,255,0.14)", overflow: "hidden" }}>
                    <div
                      style={{
                        width: `${Math.max(18, 100 - spreadShrink * 72)}%`,
                        height: "100%",
                        borderRadius: 99,
                        background: "linear-gradient(90deg, #EF4444 0%, #F97316 100%)",
                      }}
                    />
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
// BEAT 4 (25533 - 32467ms): LOOP 2 RE-HOOK -> David vs Goliath + "Mustahil Kan?"
// Unique Metaphor: Dual Split Versus Sheet + Skeptical Odds Dial
// -----------------------------------------------------------------------------
export const Beat4RehookDavidVsPro: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = sceneStartMs + (frame / fps) * 1000;

  const isMustahil = currentMs >= 30780;
  const gaugeP = useMsProgress(28500, 1800, sceneStartMs, "quintOut");
  const oddsNum = Math.round(interpolate(gaugeP, [0, 1], [12, 8]));

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.26}
        autoMotionBlur={0.35}
        keyframes={[
          { ms: 0, x: -16, y: 0, zoom: 1.0, rotateY: 2, curve: "expoOut" },
          { ms: 3400, x: 12, y: -12, zoom: 1.06, rotateY: -2, curve: "appleFluid" },
          { ms: 5400, x: 0, y: 6, zoom: 1.1, rotateY: 0, curve: "backSoft" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div style={{ width: 860, display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
            {/* Top Re-Hook Question Badge */}
            <VoSyncedReveal triggerMs={25540} sceneStartMs={sceneStartMs} direction="down" durationFrames={12} curve="expoOut">
              <div
                style={{
                  padding: "12px 26px",
                  borderRadius: 999,
                  background: "rgba(15, 23, 42, 0.90)",
                  color: "#F8FAFC",
                  fontSize: 22,
                  fontWeight: 800,
                  boxShadow: STYLE_THEME.shadows.floatingPill,
                }}
              >
                Modal $50 • Tanpa Belajar Bertahun-Tahun?
              </div>
            </VoSyncedReveal>

            {/* Split Comparison Arena */}
            <div style={{ width: 840, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
              <VoSyncedReveal triggerMs={26360} sceneStartMs={sceneStartMs} direction="left" durationFrames={14} curve="expoOut">
                <FrostedCard variant="mint" width="100%" padding="28px 26px" borderRadius={30}>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#15803D" }}>KAMU SEKARANG</div>
                  <div style={{ fontSize: 56, fontWeight: 900, color: "#14532D", marginTop: 6 }}>$50</div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: "#334155", marginTop: 6 }}>
                    Modal Kecil • Smartphone
                  </div>
                  <div style={{ marginTop: 18, padding: "10px 14px", borderRadius: 14, backgroundColor: "rgba(255,255,255,0.65)", fontSize: 16, fontWeight: 700, color: "#0F172A" }}>
                    0 Tahun Riset Chart
                  </div>
                </FrostedCard>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={28500} sceneStartMs={sceneStartMs} direction="right" durationFrames={14} curve="expoOut">
                <FrostedCard variant="dark" width="100%" padding="28px 26px" borderRadius={30}>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#94A3B8" }}>TRADER PRO</div>
                  <div style={{ fontSize: 56, fontWeight: 900, color: "#FFFFFF", marginTop: 6 }}>5+ Thn</div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: "#CBD5E1", marginTop: 6 }}>
                    Pengalaman & Tim Analis
                  </div>
                  <div style={{ marginTop: 18, padding: "10px 14px", borderRadius: 14, backgroundColor: "rgba(255,255,255,0.10)", fontSize: 16, fontWeight: 700, color: "#F8FAFC" }}>
                    Multi-Monitor Desk
                  </div>
                </FrostedCard>
              </VoSyncedReveal>
            </div>

            {/* Skeptical Lock Meter ("Kedengarannya mustahil kan?") */}
            <VoSyncedReveal triggerMs={29800} sceneStartMs={sceneStartMs} direction="up" durationFrames={12} curve="backSoft">
              <FrostedCard variant="white" width={760} padding="24px 30px" borderRadius={28}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <div
                      style={{
                        width: 52,
                        height: 52,
                        borderRadius: 16,
                        backgroundColor: isMustahil ? "rgba(220,38,38,0.14)" : "rgba(15,23,42,0.08)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Lock size={26} color={isMustahil ? "#DC2626" : "#0F172A"} />
                    </div>
                    <div>
                      <div style={{ fontSize: 24, fontWeight: 900, color: "#0F172A" }}>
                        {isMustahil ? "Kedengarannya Mustahil, Kan?" : "Peluang Bersaing Mandiri"}
                      </div>
                      <div style={{ fontSize: 16, fontWeight: 600, color: "#475569" }}>
                        Kalau tetap tebak-tebakan sendirian
                      </div>
                    </div>
                  </div>
                  <div style={{ fontSize: 38, fontWeight: 900, color: "#DC2626", fontVariantNumeric: "tabular-nums" }}>
                    {oddsNum}%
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
// BEAT 5 (32467 - 43800ms): HEAD FAKE #2 REVEAL -> Bento Feature Matrix Dupoin + GRATIS!
// Unique Metaphor: 2x2 Interactive Bento Grid + Counter 20 + Live Waveform + GRATIS Pop
// -----------------------------------------------------------------------------
export const Beat5DupoinBentoUnlock: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = sceneStartMs + (frame / fps) * 1000;

  const sigCount = Math.round(useCounter(0, 20, 35120, 37200, sceneStartMs));
  const yearCount = Math.round(useCounter(1, 10, 40220, 41800, sceneStartMs));
  const isGratis = currentMs >= 42780;

  const indPath = "M 10 56 Q 55 48, 92 34 T 175 18 T 255 8";
  const indP = useMsProgress(40220, 1400, sceneStartMs, "expoOut");
  const indEvo = evolvePath(indP, indPath);

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.24}
        autoMotionBlur={0.34}
        keyframes={[
          { ms: 0, x: 0, y: -12, zoom: 1.0, rotateY: -2, curve: "expoOut" },
          { ms: 4000, x: 10, y: 4, zoom: 1.04, rotateY: 1, curve: "appleFluid" },
          { ms: 9800, x: 0, y: 12, zoom: 1.08, rotateY: 0, curve: "backSoft" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div style={{ width: 860, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
            {/* Verified Broker Header Card */}
            <VoSyncedReveal triggerMs={32480} sceneStartMs={sceneStartMs} direction="down" durationFrames={13} curve="expoOut">
              <FrostedCard variant="mint" width={820} padding="22px 30px" borderRadius={28}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <ShieldCheck size={34} color="#15803D" />
                    <div>
                      <div style={{ fontSize: 25, fontWeight: 900, color: "#14532D" }}>
                        Dupoin Jakarta 2
                      </div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: "#15803D" }}>
                        Broker Lokal Resmi • Mulai Modal $50
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      padding: "8px 18px",
                      borderRadius: 999,
                      backgroundColor: "#14532D",
                      color: "#FFFFFF",
                      fontSize: 17,
                      fontWeight: 800,
                    }}
                  >
                    $50 UNLOCKED
                  </div>
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            {/* 2-Column Bento Top Row */}
            <div style={{ width: 820, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
              {/* Tile 1: 20 Sinyal Harian */}
              <VoSyncedReveal triggerMs={35120} sceneStartMs={sceneStartMs} direction="left" durationFrames={12} curve="backSoft">
                <FrostedCard variant="white" accentTop="mint" width="100%" padding="24px 26px" borderRadius={28}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <BellRing size={26} color="#15803D" />
                    <span style={{ fontSize: 13, fontWeight: 800, color: "#15803D", backgroundColor: "#DCFCE7", padding: "4px 10px", borderRadius: 999 }}>
                      SETIAP HARI
                    </span>
                  </div>
                  <div style={{ fontSize: 58, fontWeight: 900, color: "#0F172A", lineHeight: 1.05, marginTop: 12, fontVariantNumeric: "tabular-nums" }}>
                    {sigCount}
                  </div>
                  <div style={{ fontSize: 21, fontWeight: 800, color: "#14532D" }}>
                    Sinyal Trading Harian
                  </div>
                </FrostedCard>
              </VoSyncedReveal>

              {/* Tile 2: Live Trading Bareng Edukator */}
              <VoSyncedReveal triggerMs={38240} sceneStartMs={sceneStartMs} direction="right" durationFrames={12} curve="backSoft">
                <FrostedCard variant="dark" accentTop="mint" width="100%" padding="24px 26px" borderRadius={28}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <Radio size={20} color="#4ADE80" />
                      <span style={{ fontSize: 14, fontWeight: 800, color: "#4ADE80" }}>LIVE MENTOR</span>
                    </div>
                    <div style={{ display: "flex", gap: 4, alignItems: "flex-end", height: 22 }}>
                      {[0, 1, 2, 3].map((b) => (
                        <div
                          key={b}
                          style={{
                            width: 5,
                            height: 8 + Math.abs(Math.sin(frame * 0.25 + b * 1.1)) * 14,
                            borderRadius: 99,
                            backgroundColor: "#4ADE80",
                          }}
                        />
                      ))}
                    </div>
                  </div>
                  <div style={{ fontSize: 26, fontWeight: 900, color: "#FFFFFF", marginTop: 16, lineHeight: 1.15 }}>
                    Live Trading Bareng Edukator
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: "#94A3B8", marginTop: 8 }}>
                    Dipandu langsung tiap hari
                  </div>
                </FrostedCard>
              </VoSyncedReveal>
            </div>

            {/* Tile 3: Custom Indicator Teruji 10 Tahun */}
            <VoSyncedReveal triggerMs={40220} sceneStartMs={sceneStartMs} direction="up" durationFrames={12} curve="expoOut">
              <FrostedCard variant="white" accentTop="mint" width={820} padding="22px 28px" borderRadius={28}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20 }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <Sliders size={22} color="#15803D" />
                      <span style={{ fontSize: 22, fontWeight: 900, color: "#0F172A" }}>
                        Custom Indicator Teruji {yearCount} Tahun
                      </span>
                    </div>
                    <div style={{ fontSize: 15, fontWeight: 600, color: "#475569", marginTop: 4 }}>
                      Filter arah jelas tanpa chart berantakan
                    </div>
                  </div>
                  <svg width="265" height="66" viewBox="0 0 265 66">
                    <path
                      d={indPath}
                      fill="none"
                      stroke="#16A34A"
                      strokeWidth={6}
                      strokeLinecap="round"
                      strokeDasharray={indEvo.strokeDasharray}
                      strokeDashoffset={indEvo.strokeDashoffset}
                    />
                  </svg>
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            {/* Climax Pop: GRATIS! */}
            {isGratis && (
              <VoSyncedReveal triggerMs={42780} sceneStartMs={sceneStartMs} direction="scale" durationFrames={10} curve="elasticGentle">
                <div
                  style={{
                    padding: "16px 46px",
                    borderRadius: 999,
                    background: "linear-gradient(90deg, #15803D 0%, #16A34A 50%, #10B981 100%)",
                    color: "#FFFFFF",
                    fontSize: 34,
                    fontWeight: 900,
                    letterSpacing: 1,
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    boxShadow: "0 20px 44px rgba(22, 163, 74, 0.36)",
                    border: "2px solid rgba(255,255,255,0.85)",
                  }}
                >
                  <Sparkles size={28} />
                  SEMUA GRATIS • Rp 0!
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
// BEAT 6 (43800 - 51000ms): CTA -> Buang Modal vs Mulai Terarah + DM Sekarang
// Unique Metaphor: Interactive Binary Choice Cards + Animated DM Tap Card + Brand Sign-Off
// -----------------------------------------------------------------------------
export const Beat6ChoiceAndDmCta: React.FC<{
  sceneStartMs: number;
  durationInFrames: number;
}> = ({ sceneStartMs, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = sceneStartMs + (frame / fps) * 1000;

  const crossed = currentMs >= 44500;
  const strikeP = useMsProgress(44500, 650, sceneStartMs, "expoOut");
  const dmActive = currentMs >= 46140;
  const brandShow = currentMs >= 47300;

  return (
    <BeatShell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.2}
        autoMotionBlur={0.3}
        keyframes={[
          { ms: 0, x: 0, y: -6, zoom: 1.0, curve: "expoOut" },
          { ms: 2600, x: 0, y: 10, zoom: 1.05, curve: "appleFluid" },
          { ms: 5400, x: 0, y: 16, zoom: 1.08, curve: "quintOut" },
        ]}
      >
        <div style={STAGE_STYLE}>
          <div style={{ position: "relative", width: 860, display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
            {/* Interactive A/B Choice Row */}
            <div style={{ width: 820, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
              <VoSyncedReveal triggerMs={43800} sceneStartMs={sceneStartMs} direction="left" durationFrames={11} curve="expoOut">
                <FrostedCard variant="danger" width="100%" padding="24px 22px" borderRadius={28}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <XCircle size={28} color="#DC2626" />
                    <CrossedOff color="#DC2626" strokeWidth={6} disabled={!crossed} progress={crossed ? strikeP : 0}>
                      <span style={{ fontSize: 25, fontWeight: 900, color: "#7F1D1D" }}>
                        Buang Modal
                      </span>
                    </CrossedOff>
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: "#991B1B", marginTop: 8 }}>
                    Tebak arah sendirian
                  </div>
                </FrostedCard>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={45000} sceneStartMs={sceneStartMs} direction="right" durationFrames={11} curve="backSoft">
                <FrostedCard variant="mint" width="100%" padding="24px 22px" borderRadius={28}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <CheckCircle2 size={28} color="#15803D" />
                    <span style={{ fontSize: 25, fontWeight: 900, color: "#14532D" }}>
                      Mulai Terarah
                    </span>
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#15803D", marginTop: 8 }}>
                    Sinyal + Live Mentor + Indicator
                  </div>
                </FrostedCard>
              </VoSyncedReveal>
            </div>

            {/* Primary DM CTA Action Card */}
            <VoSyncedReveal triggerMs={46000} sceneStartMs={sceneStartMs} direction="up" durationFrames={12} curve="backSoft">
              <div style={{ position: "relative" }}>
                <FrostedCard variant={dmActive ? "dark" : "white"} accentTop="mint" width={780} padding="28px 34px" borderRadius={32}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                      <div
                        style={{
                          width: 60,
                          height: 60,
                          borderRadius: 18,
                          background: "linear-gradient(135deg, #16A34A 0%, #10B981 100%)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <MessageCircle size={32} color="#FFFFFF" />
                      </div>
                      <div>
                        <div style={{ fontSize: 32, fontWeight: 900, color: dmActive ? "#FFFFFF" : "#0F172A" }}>
                          DM Gue Sekarang
                        </div>
                        <div style={{ fontSize: 17, fontWeight: 600, color: dmActive ? "#86EFAC" : "#475569" }}>
                          Akses sinyal, edukator & custom indicator gratis
                        </div>
                      </div>
                    </div>
                    <div
                      style={{
                        width: 56,
                        height: 56,
                        borderRadius: "50%",
                        backgroundColor: "#22C55E",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Send size={26} color="#FFFFFF" />
                    </div>
                  </div>
                </FrostedCard>

                <VirtualCursor
                  fromX={620}
                  fromY={170}
                  toX={420}
                  toY={64}
                  startFrame={Math.round(((45400 - sceneStartMs) / 1000) * fps)}
                  clickFrame={Math.round(((46200 - sceneStartMs) / 1000) * fps)}
                />
              </div>
            </VoSyncedReveal>

            {/* Brand Closing Signature */}
            {brandShow && (
              <VoSyncedReveal triggerMs={47300} sceneStartMs={sceneStartMs} direction="up" durationFrames={12} curve="expoOut">
                <FrostedCard variant="mint" width={720} padding="18px 28px" borderRadius={999}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12 }}>
                    <Award size={26} color="#14532D" />
                    <span style={{ fontSize: 22, fontWeight: 900, color: "#14532D" }}>
                      Dupoin Jakarta 2 • Kini Semua Bisa Trading
                    </span>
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
