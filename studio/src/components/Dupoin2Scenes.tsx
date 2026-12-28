import React from "react";
import { evolvePath } from "@remotion/paths";
import {
  Activity,
  BellRing,
  CalendarDays,
  CheckCircle2,
  Compass,
  Landmark,
  Radio,
  ShieldCheck,
  Sliders,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Wallet,
  XCircle,
  Zap,
} from "lucide-react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { STYLE_THEME } from "../theme";
import { FrostedCard, VirtualCursor, VoSyncedReveal } from "./MotionPrimitives";
import { CameraRig } from "./CameraRig";

const C = STYLE_THEME.colors;

function useMs(sceneStartMs: number) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return sceneStartMs + (frame / fps) * 1000;
}

function prog(
  ms: number,
  startMs: number,
  durMs: number,
  curve: keyof typeof STYLE_THEME.easings = "expoOut",
) {
  return interpolate(ms, [startMs, startMs + durMs], [0, 1], {
    easing: Easing.bezier(...STYLE_THEME.easings[curve]),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

const clampOpts = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const fmt = (n: number) =>
  Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");

const Shell: React.FC<{ children: React.ReactNode; durationInFrames: number; first?: boolean }> = ({
  children,
  durationInFrames,
  first = false,
}) => {
  const frame = useCurrentFrame();
  const enterP = first
    ? 1
    : interpolate(frame, [0, 14], [0, 1], {
        easing: Easing.bezier(...STYLE_THEME.easings.expoOut),
        ...clampOpts,
      });
  const exitP = interpolate(frame, [durationInFrames - 12, durationInFrames], [0, 1], {
    easing: Easing.bezier(...STYLE_THEME.easings.easeInSmooth),
    ...clampOpts,
  });
  const scale = (0.94 + 0.06 * enterP) * (1 + exitP * 0.1);
  const blur = (1 - enterP) * 5 + exitP * 6;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: Math.min(1, enterP * 1.4) * (1 - exitP),
        transform: `scale(${scale})`,
        filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : "none",
      }}
    >
      {children}
    </div>
  );
};

const STAGE: React.CSSProperties = {
  position: "absolute",
  top: 465,
  bottom: 485,
  left: 0,
  right: 0,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

const ChartBox: React.FC<{ height: number; children: React.ReactNode }> = ({ height, children }) => (
  <div
    style={{
      position: "relative",
      height,
      borderRadius: 22,
      backgroundColor: "rgba(255,255,255,0.72)",
      border: "1px solid rgba(15,23,42,0.08)",
      padding: "14px 18px",
      overflow: "hidden",
    }}
  >
    {children}
  </div>
);

// ============================ SCENE A (0 - 9000ms) ===========================
const A_PATH = "M 20 150 L 90 142 L 160 154 L 230 146 L 300 150 L 360 148 L 420 60 L 470 92 L 520 214 L 580 232 L 640 224 L 700 238";

export const DA: React.FC<{ sceneStartMs: number; durationInFrames: number }> = ({
  sceneStartMs,
  durationInFrames,
}) => {
  const ms = useMs(sceneStartMs);
  const p = interpolate(ms, [200, 2800, 5200, 6900, 8600], [0, 0.5, 0.52, 0.78, 1], clampOpts);
  const evo = evolvePath(p, A_PATH);
  const open = ms >= 5020;
  const crashed = ms >= 7440;
  const balance = interpolate(ms, [7440, 8700], [50, 38.2], clampOpts);

  return (
    <Shell durationInFrames={durationInFrames} first>
      <CameraRig
        drift={0.24}
        autoMotionBlur={0.3}
        keyframes={[
          { ms: 0, x: -8, y: 0, zoom: 1.0, rotateY: -2, curve: "expoOut" },
          { ms: 4000, x: 6, y: -10, zoom: 1.03, rotateY: 1, curve: "appleFluid" },
          { ms: 8800, x: 0, y: 8, zoom: 1.05, rotateY: 0, curve: "quintOut" },
        ]}
      >
        <div style={STAGE}>
          <div style={{ width: 840 }}>
            <FrostedCard variant={crashed ? "danger" : "mint"} width={840} padding="30px 34px" borderRadius={34}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div style={{ width: 54, height: 54, borderRadius: 16, backgroundColor: "rgba(21,128,61,0.14)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <CalendarDays size={30} color={C.mintDeep} />
                  </div>
                  <div>
                    <div style={{ fontSize: 30, fontWeight: 900, color: C.primaryText, letterSpacing: -0.5 }}>Minggu, 13 Desember</div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: C.secondaryText }}>XAU/USD • sebelum market buka</div>
                  </div>
                </div>
                <span style={{ padding: "8px 18px", borderRadius: 999, backgroundColor: open ? C.lossRed : "rgba(255,255,255,0.8)", color: open ? "#fff" : C.mintDeep, fontSize: 15, fontWeight: 800 }}>
                  {open ? "MARKET BUKA" : "TENANG"}
                </span>
              </div>

              <div style={{ marginTop: 22 }}>
                <ChartBox height={250}>
                  <svg width="100%" height="100%" viewBox="0 0 720 260">
                    <line x1={0} x2={720} y1={150} y2={150} stroke="rgba(15,23,42,0.1)" strokeWidth={2} strokeDasharray="8 8" />
                    <path d={A_PATH} fill="none" stroke={crashed ? C.lossRed : C.mintBright} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={evo.strokeDasharray} strokeDashoffset={evo.strokeDashoffset} />
                  </svg>
                </ChartBox>
              </div>

              <div style={{ marginTop: 18, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 22px", borderRadius: 22, backgroundColor: "rgba(255,255,255,0.8)", border: "1px solid rgba(15,23,42,0.08)", opacity: prog(ms, 6220, 500, "expoOut") }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <Wallet size={28} color={crashed ? C.lossRed : C.mintDeep} />
                  <div>
                    <div style={{ fontSize: 20, fontWeight: 900, color: C.primaryText }}>Modal Kamu</div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: C.secondaryText }}>menit pertama market buka</div>
                  </div>
                </div>
                <div style={{ fontSize: 44, fontWeight: 900, color: crashed ? C.lossRed : C.mintDeep, fontVariantNumeric: "tabular-nums" }}>
                  ${balance.toFixed(1)}
                </div>
              </div>
            </FrostedCard>
          </div>
        </div>
      </CameraRig>
    </Shell>
  );
};

// ================= SCENE B (9000 - 21800ms) QUESTION + HEAD FAKE A ============
const B_PATH = "M 20 40 L 110 58 L 200 50 L 290 104 L 380 118 L 470 176 L 560 206 L 650 232 L 700 240";

export const DB: React.FC<{ sceneStartMs: number; durationInFrames: number }> = ({
  sceneStartMs,
  durationInFrames,
}) => {
  const ms = useMs(sceneStartMs);
  const evo = evolvePath(prog(ms, 13400, 4800, "quintOut"), B_PATH);
  const price = interpolate(ms, [13680, 18280], [3768, 3672], clampOpts);
  const lvl = prog(ms, 15140, 500, "expoOut");
  const cheap = prog(ms, 20060, 500, "backSoft");

  return (
    <Shell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.22}
        autoMotionBlur={0.3}
        keyframes={[
          { ms: 0, x: 0, y: 0, zoom: 1.0, rotateY: 2, curve: "expoOut" },
          { ms: 5000, x: -6, y: 8, zoom: 1.03, rotateY: -1, curve: "appleFluid" },
          { ms: 11800, x: 4, y: -4, zoom: 1.05, rotateY: 0, curve: "quintOut" },
        ]}
      >
        <div style={STAGE}>
          <div style={{ width: 840, display: "flex", flexDirection: "column", gap: 20 }}>
            <VoSyncedReveal triggerMs={9280} sceneStartMs={sceneStartMs} direction="down" durationFrames={12}>
              <FrostedCard variant="white" accentTop="mint" width={840} padding="22px 30px" borderRadius={28}>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <Compass size={30} color={C.mintAccent} />
                  <div style={{ fontSize: 26, fontWeight: 900, color: C.primaryText, letterSpacing: -0.5 }}>
                    Jebakan apa pas market baru buka?
                  </div>
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            <VoSyncedReveal triggerMs={12420} sceneStartMs={sceneStartMs} direction="up" durationFrames={13}>
              <FrostedCard variant="mint" width={840} padding="28px 34px" borderRadius={32}>
                <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: 3, color: C.mintAccent }}>EMAS KEMARIN</div>
                    <div style={{ fontSize: 76, fontWeight: 900, letterSpacing: -2, lineHeight: 1.0, color: price < 3700 ? C.lossRed : C.mintDeep, fontVariantNumeric: "tabular-nums" }}>
                      ${fmt(price)}
                    </div>
                  </div>
                  <span style={{ padding: "8px 16px", borderRadius: 999, backgroundColor: "rgba(255,255,255,0.8)", color: C.secondaryText, fontSize: 15, fontWeight: 800 }}>
                    Turun tembus 3.700
                  </span>
                </div>

                <div style={{ marginTop: 18 }}>
                  <ChartBox height={240}>
                    <svg width="100%" height="100%" viewBox="0 0 720 260">
                      <line x1={0} x2={720 * lvl} y1={130} y2={130} stroke={C.lossRed} strokeWidth={3} strokeDasharray="10 10" />
                      <text x={706} y={118} textAnchor="end" fontSize={22} fontWeight={800} fill={C.lossRed} opacity={lvl}>3.700</text>
                      <path d={B_PATH} fill="none" stroke={C.lossRed} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={evo.strokeDasharray} strokeDashoffset={evo.strokeDashoffset} />
                    </svg>
                  </ChartBox>
                </div>

                <div style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 14, opacity: cheap, transform: `translateY(${(1 - cheap) * 14}px)` }}>
                  <span style={{ padding: "12px 24px", borderRadius: 999, backgroundColor: "#15803D", color: "#fff", fontSize: 22, fontWeight: 900, display: "inline-flex", alignItems: "center", gap: 10 }}>
                    <TrendingUp size={24} /> Sudah murah, langsung BUY?
                  </span>
                </div>
              </FrostedCard>
            </VoSyncedReveal>
          </div>
        </div>
      </CameraRig>
    </Shell>
  );
};

// ============== SCENE C (21800 - 32500ms) HATI-HATI: PANTULAN PALSU ===========
const C_PATH = "M 20 230 L 110 204 L 200 170 L 290 90 L 360 60 L 430 100 L 520 160 L 610 216 L 700 242";

export const DC: React.FC<{ sceneStartMs: number; durationInFrames: number }> = ({
  sceneStartMs,
  durationInFrames,
}) => {
  const ms = useMs(sceneStartMs);
  const p = interpolate(ms, [22000, 29200, 30400, 32200], [0, 0.45, 0.5, 1], clampOpts);
  const evo = evolvePath(p, C_PATH);
  const fake = prog(ms, 30040, 450, "backSoft");
  const bars = [
    { label: "Suku bunga The Fed", val: "4,25%", w: 0.85, t: 23780 },
    { label: "Inflasi tahunan", val: "3,7%", w: 0.62, t: 25600 },
    { label: "Kekuatan dolar", val: "KUAT", w: 0.93, t: 27980 },
  ];

  return (
    <Shell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.22}
        autoMotionBlur={0.38}
        keyframes={[
          { ms: 0, x: 0, y: 0, zoom: 1.08, rotate: -1.5, curve: "expoOut" },
          { ms: 500, x: 0, y: 0, zoom: 1.0, rotate: 0, curve: "backSoft" },
          { ms: 10000, x: 0, y: 8, zoom: 1.04, rotate: 0, curve: "appleFluid" },
        ]}
      >
        <div style={STAGE}>
          <div style={{ width: 840, display: "flex", flexDirection: "column", gap: 18 }}>
            <VoSyncedReveal triggerMs={21840} sceneStartMs={sceneStartMs} direction="scale" durationFrames={11} curve="backSoft">
              <FrostedCard variant="danger" width={840} padding="24px 32px" borderRadius={30}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ fontSize: 40, fontWeight: 900, color: "#7F1D1D", letterSpacing: -1 }}>Hati-hati!</div>
                  <span style={{ padding: "8px 18px", borderRadius: 999, backgroundColor: C.lossRed, color: "#fff", fontSize: 15, fontWeight: 800 }}>Dolar masih kuat</span>
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            <FrostedCard variant="white" width={840} padding="24px 30px" borderRadius={30}>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {bars.map((b) => {
                  const a = prog(ms, b.t, 700, "expoOut");
                  return (
                    <div key={b.label} style={{ opacity: Math.min(1, a * 2) }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, fontWeight: 800, color: C.primaryText, marginBottom: 6 }}>
                        <span>{b.label}</span>
                        <span style={{ color: C.lossRed }}>{b.val}</span>
                      </div>
                      <div style={{ height: 14, borderRadius: 99, backgroundColor: "rgba(220,38,38,0.12)", overflow: "hidden" }}>
                        <div style={{ width: `${b.w * a * 100}%`, height: "100%", borderRadius: 99, backgroundColor: C.lossRed }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </FrostedCard>

            <FrostedCard variant="mint" width={840} padding="22px 28px" borderRadius={30}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                <div style={{ fontSize: 22, fontWeight: 900, color: C.mintDeep }}>Pembukaan Senin</div>
                <span style={{ padding: "6px 16px", borderRadius: 999, backgroundColor: C.lossRed, color: "#fff", fontSize: 14, fontWeight: 800, opacity: fake, transform: `scale(${0.8 + 0.2 * fake})` }}>
                  PANTULAN PALSU
                </span>
              </div>
              <ChartBox height={170}>
                <svg width="100%" height="100%" viewBox="0 0 720 260">
                  <path d={C_PATH} fill="none" stroke={ms >= 30400 ? C.lossRed : C.mintBright} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={evo.strokeDasharray} strokeDashoffset={evo.strokeDashoffset} />
                </svg>
              </ChartBox>
            </FrostedCard>
          </div>
        </div>
      </CameraRig>
    </Shell>
  );
};

// ========================= SCENE D (32500 - 39100ms) ==========================
export const DD: React.FC<{ sceneStartMs: number; durationInFrames: number }> = ({
  sceneStartMs,
  durationInFrames,
}) => {
  const ms = useMs(sceneStartMs);
  const crossed = ms >= 36880;
  const guide = prog(ms, 37980, 600, "expoOut");
  const risk = interpolate(ms, [33880, 35700], [30, 88], clampOpts);

  return (
    <Shell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.2}
        autoMotionBlur={0.3}
        keyframes={[
          { ms: 0, x: 8, y: -8, zoom: 1.0, curve: "expoOut" },
          { ms: 6000, x: -4, y: 6, zoom: 1.04, curve: "appleFluid" },
        ]}
      >
        <div style={STAGE}>
          <div style={{ width: 840, display: "flex", flexDirection: "column", gap: 20 }}>
            <VoSyncedReveal triggerMs={32480} sceneStartMs={sceneStartMs} direction="down" durationFrames={12}>
              <FrostedCard variant="white" accentTop="mint" width={840} padding="22px 30px" borderRadius={28}>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <Wallet size={30} color={C.mintAccent} />
                  <div style={{ fontSize: 26, fontWeight: 900, color: C.primaryText, letterSpacing: -0.5 }}>
                    Modal $50, nggak salah langkah?
                  </div>
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              <VoSyncedReveal triggerMs={33660} sceneStartMs={sceneStartMs} direction="left" durationFrames={12}>
                <FrostedCard variant="danger" width="100%" padding="28px 24px" borderRadius={30}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 24, fontWeight: 900, color: "#7F1D1D", textDecoration: crossed ? "line-through" : "none" }}>
                    <XCircle size={26} color={C.lossRed} /> Analisa sendiri
                  </div>
                  <div style={{ marginTop: 18, fontSize: 15, fontWeight: 800, color: "#991B1B" }}>RISIKO SALAH LANGKAH</div>
                  <div style={{ marginTop: 8, height: 14, borderRadius: 99, backgroundColor: "rgba(220,38,38,0.14)", overflow: "hidden" }}>
                    <div style={{ width: `${risk}%`, height: "100%", borderRadius: 99, backgroundColor: C.lossRed }} />
                  </div>
                  <div style={{ marginTop: 12, fontSize: 15, fontWeight: 700, color: "#7F1D1D" }}>Nebak arah pas market baru buka</div>
                </FrostedCard>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={37980} sceneStartMs={sceneStartMs} direction="right" durationFrames={12} curve="backSoft">
                <FrostedCard variant="mint" width="100%" padding="28px 24px" borderRadius={30}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 24, fontWeight: 900, color: C.mintDeep }}>
                    <CheckCircle2 size={26} color={C.mintBright} /> Dipandu
                  </div>
                  <div style={{ marginTop: 18, fontSize: 15, fontWeight: 800, color: C.mintAccent }}>ARAH JELAS</div>
                  <div style={{ marginTop: 8, height: 14, borderRadius: 99, backgroundColor: "rgba(21,128,61,0.14)", overflow: "hidden" }}>
                    <div style={{ width: `${guide * 100}%`, height: "100%", borderRadius: 99, backgroundColor: C.mintBright }} />
                  </div>
                  <div style={{ marginTop: 12, fontSize: 15, fontWeight: 700, color: C.mintDeep }}>Sinyal + edukator + indikator</div>
                </FrostedCard>
              </VoSyncedReveal>
            </div>
          </div>
        </div>
      </CameraRig>
    </Shell>
  );
};

// ================== SCENE E (39100 - 48600ms) DUPOIN BENTO ====================
const E_LINE = "M 10 56 L 60 48 L 110 52 L 160 30 L 210 36 L 262 10";

export const DE: React.FC<{ sceneStartMs: number; durationInFrames: number }> = ({
  sceneStartMs,
  durationInFrames,
}) => {
  const ms = useMs(sceneStartMs);
  const count = Math.round(interpolate(ms, [43180, 44200], [0, 20], clampOpts));
  const evo = evolvePath(prog(ms, 46800, 1400, "expoOut"), E_LINE);
  const gratis = prog(ms, 47620, 500, "backSoft");
  const tickHeights = Array.from({ length: 20 }).map((_, i) => 14 + ((i * 37) % 28));

  return (
    <Shell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.22}
        autoMotionBlur={0.3}
        keyframes={[
          { ms: 0, x: 0, y: -10, zoom: 1.0, rotateY: -2, curve: "expoOut" },
          { ms: 5000, x: 6, y: 4, zoom: 1.03, rotateY: 1, curve: "appleFluid" },
          { ms: 9200, x: 0, y: 8, zoom: 1.05, rotateY: 0, curve: "quintOut" },
        ]}
      >
        <div style={STAGE}>
          <div style={{ width: 840, display: "flex", flexDirection: "column", gap: 18 }}>
            <VoSyncedReveal triggerMs={39360} sceneStartMs={sceneStartMs} direction="down" durationFrames={12}>
              <FrostedCard variant="mint" width={840} padding="22px 30px" borderRadius={28}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <ShieldCheck size={34} color={C.mintAccent} />
                    <div>
                      <div style={{ fontSize: 26, fontWeight: 900, color: C.mintDeep }}>Dupoin Jakarta 2</div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: C.mintAccent }}>Broker resmi • mulai modal $50</div>
                    </div>
                  </div>
                  <span style={{ padding: "8px 18px", borderRadius: 999, backgroundColor: "#14532D", color: "#fff", fontSize: 16, fontWeight: 800 }}>$50 START</span>
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
              <VoSyncedReveal triggerMs={43180} sceneStartMs={sceneStartMs} direction="left" durationFrames={12} curve="backSoft">
                <FrostedCard variant="white" accentTop="mint" width="100%" padding="22px 24px" borderRadius={28}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 15, fontWeight: 800, color: C.mintAccent }}>
                    <BellRing size={20} /> SINYAL HARIAN
                  </div>
                  <div style={{ fontSize: 60, fontWeight: 900, color: C.primaryText, lineHeight: 1.05, fontVariantNumeric: "tabular-nums" }}>{count}</div>
                  <div style={{ marginTop: 8, display: "flex", alignItems: "flex-end", gap: 4, height: 46 }}>
                    {tickHeights.map((h, i) => (
                      <div key={i} style={{ flex: 1, height: i < count ? h : 4, borderRadius: 3, backgroundColor: i < count ? C.mintBright : "rgba(21,128,61,0.15)" }} />
                    ))}
                  </div>
                </FrostedCard>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={44680} sceneStartMs={sceneStartMs} direction="right" durationFrames={12} curve="backSoft">
                <FrostedCard variant="mint" width="100%" padding="22px 24px" borderRadius={28}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 15, fontWeight: 800, color: C.mintAccent }}>
                    <Radio size={20} /> LIVE TRADING
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 900, color: C.mintDeep, lineHeight: 1.1, marginTop: 10 }}>Bareng edukator tiap hari</div>
                  <div style={{ marginTop: 14, display: "flex", gap: 4, alignItems: "flex-end", height: 28 }}>
                    {[0, 1, 2, 3, 4, 5].map((b) => (
                      <div key={b} style={{ width: 6, height: 8 + Math.abs(Math.sin(ms / 160 + b)) * 18, borderRadius: 3, backgroundColor: C.mintBright }} />
                    ))}
                  </div>
                </FrostedCard>
              </VoSyncedReveal>
            </div>

            <VoSyncedReveal triggerMs={46800} sceneStartMs={sceneStartMs} direction="up" durationFrames={12}>
              <FrostedCard variant="white" accentTop="mint" width={840} padding="22px 28px" borderRadius={28}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <Sliders size={24} color={C.mintAccent} />
                    <div>
                      <div style={{ fontSize: 22, fontWeight: 900, color: C.primaryText }}>Custom indicator teruji 10 tahun</div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: C.secondaryText }}>Arah lebih jelas, chart tidak berantakan</div>
                    </div>
                  </div>
                  <svg width="190" height="64" viewBox="0 0 272 64">
                    <path d={E_LINE} fill="none" stroke={C.mintBright} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={evo.strokeDasharray} strokeDashoffset={evo.strokeDashoffset} />
                  </svg>
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            <div style={{ alignSelf: "center", opacity: gratis, transform: `scale(${0.8 + 0.2 * gratis})`, padding: "12px 38px", borderRadius: 999, background: "linear-gradient(90deg, #15803D, #16A34A, #10B981)", color: "#fff", fontSize: 28, fontWeight: 900, display: "flex", alignItems: "center", gap: 10, boxShadow: "0 18px 40px rgba(22,163,74,0.34)" }}>
              <Sparkles size={26} /> SEMUA GRATIS
            </div>
          </div>
        </div>
      </CameraRig>
    </Shell>
  );
};

// ============================ SCENE F (48600 - 55200ms) =======================
export const DF: React.FC<{ sceneStartMs: number; durationInFrames: number }> = ({
  sceneStartMs,
  durationInFrames,
}) => {
  const ms = useMs(sceneStartMs);
  const { fps } = useVideoConfig();
  const pressed = ms >= 50620 && ms < 50840;
  const tag = prog(ms, 52760, 600, "expoOut");

  return (
    <Shell durationInFrames={durationInFrames}>
      <CameraRig
        drift={0.2}
        autoMotionBlur={0.28}
        keyframes={[
          { ms: 0, x: 0, y: -6, zoom: 1.0, curve: "expoOut" },
          { ms: 3600, x: 0, y: 6, zoom: 1.04, curve: "appleFluid" },
        ]}
      >
        <div style={STAGE}>
          <div style={{ position: "relative", width: 840, display: "flex", flexDirection: "column", gap: 20 }}>
            <VoSyncedReveal triggerMs={48660} sceneStartMs={sceneStartMs} direction="up" durationFrames={12}>
              <FrostedCard variant="mint" width={840} padding="30px 34px" borderRadius={34}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <div style={{ width: 56, height: 56, borderRadius: 18, backgroundColor: "rgba(21,128,61,0.14)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Landmark size={30} color={C.mintDeep} />
                    </div>
                    <div>
                      <div style={{ fontSize: 30, fontWeight: 900, color: C.mintDeep, letterSpacing: -0.5 }}>Siapin akunmu malam ini</div>
                      <div style={{ fontSize: 16, fontWeight: 700, color: C.mintAccent }}>Sebelum market emas buka besok pagi</div>
                    </div>
                  </div>
                  <Zap size={30} color={C.mintBright} />
                </div>

                <div style={{ marginTop: 22, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
                  {["20 sinyal harian", "Live edukator", "Indikator gratis"].map((t) => (
                    <div key={t} style={{ padding: "12px 10px", borderRadius: 16, textAlign: "center", backgroundColor: "rgba(255,255,255,0.78)", fontSize: 16, fontWeight: 800, color: C.mintDeep, border: "1px solid rgba(21,128,61,0.18)" }}>
                      {t}
                    </div>
                  ))}
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            <div style={{ position: "relative" }}>
              <VoSyncedReveal triggerMs={50180} sceneStartMs={sceneStartMs} direction="up" durationFrames={12} curve="backSoft">
                <div style={{ padding: "22px 34px", borderRadius: 28, backgroundColor: "rgba(255,255,255,0.88)", border: "1.5px solid rgba(21,128,61,0.26)", boxShadow: STYLE_THEME.shadows.floatingPill, display: "flex", alignItems: "center", justifyContent: "space-between", transform: `scale(${pressed ? 0.97 : 1})` }}>
                  <div>
                    <div style={{ fontSize: 28, fontWeight: 900, color: C.mintDeep }}>DM gue sekarang</div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: C.secondaryText }}>Dupoin Jakarta 2</div>
                  </div>
                  <div style={{ width: 52, height: 52, borderRadius: "50%", backgroundColor: C.mintBright, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Activity size={26} color="#fff" />
                  </div>
                </div>
              </VoSyncedReveal>
              <VirtualCursor
                fromX={640}
                fromY={130}
                toX={740}
                toY={50}
                startFrame={Math.round(((49800 - sceneStartMs) / 1000) * fps)}
                clickFrame={Math.round(((50620 - sceneStartMs) / 1000) * fps)}
              />
            </div>

            <div style={{ textAlign: "center", fontSize: 40, fontWeight: 900, color: C.mintDeep, letterSpacing: -1, opacity: tag, transform: `translateY(${(1 - tag) * 16}px)` }}>
              Kini semua bisa trading
            </div>
          </div>
        </div>
      </CameraRig>
    </Shell>
  );
};
