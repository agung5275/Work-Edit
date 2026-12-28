import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  Activity,
  AlertTriangle,
  Bot,
  CheckCircle2,
  Clock,
  Cpu,
  Flame,
  Globe2,
  MessageSquare,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Zap,
} from "lucide-react";
import { CameraRig, DepthLayer } from "./CameraRig";
import { VoSyncedReveal } from "./MotionPrimitives";

const pearlCard: React.CSSProperties = {
  background: "linear-gradient(155deg, rgba(241, 246, 244, 0.95) 0%, rgba(212, 231, 223, 0.90) 100%)",
  backdropFilter: "blur(24px) saturate(160%)",
  WebkitBackdropFilter: "blur(24px) saturate(160%)",
  borderRadius: 34,
  border: "1px solid rgba(22, 163, 74, 0.22)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255,255,255,0.96), 0 34px 80px rgba(15, 23, 42, 0.12), 0 14px 32px rgba(16, 185, 129, 0.18), 0 2px 6px rgba(15, 23, 42, 0.06)",
  position: "relative",
  overflow: "hidden",
};

const darkCard: React.CSSProperties = {
  background: "linear-gradient(160deg, rgba(15, 23, 42, 0.97) 0%, rgba(17, 24, 39, 0.99) 100%)",
  backdropFilter: "blur(26px) saturate(160%)",
  WebkitBackdropFilter: "blur(26px) saturate(160%)",
  borderRadius: 34,
  border: "1px solid rgba(220, 38, 38, 0.36)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255,255,255,0.16), 0 36px 90px rgba(15, 23, 42, 0.36), 0 12px 32px rgba(220, 38, 38, 0.22)",
  position: "relative",
  overflow: "hidden",
};

const stageBox: React.CSSProperties = {
  position: "absolute",
  top: 470,
  bottom: 470,
  left: 84,
  right: 84,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: 18,
};

/* -------------------------------------------------------------------------- */
/* SCENE 1: HOOK — XAUUSD + ROBOT (0 - 248f)                                  */
/* -------------------------------------------------------------------------- */
export const S7A: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardIn = spring({ frame, fps, config: { damping: 16, stiffness: 130 } });
  const chart = interpolate(frame, [10, 140], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <CameraRig
      autoMotionBlur={0.95}
      keyframes={[
        { frame: 0, x: 0, y: 20, zoom: 0.95 },
        { frame: 20, x: 0, y: 0, zoom: 1.0 },
        { frame: 130, x: 0, y: -10, zoom: 1.05 },
        { frame: 248, x: 0, y: 0, zoom: 1.0 },
      ]}
    >
      <div style={stageBox}>
        <div style={{ padding: "10px 26px", borderRadius: 999, background: "#0F172A", color: "#FFFFFF", fontSize: 21, fontWeight: 900, display: "flex", alignItems: "center", gap: 10 }}>
          <Bot size={22} color="#4ADE80" /> XAUUSD + ROBOT
        </div>

        <div style={{ ...pearlCard, width: "100%", padding: "28px 30px", opacity: cardIn }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: "linear-gradient(90deg, #16A34A, #2563EB)" }} />
          <svg width="100%" height="150" viewBox="0 0 800 150">
            <path
              d="M 20 120 L 160 95 L 280 112 L 420 58 L 580 72 L 780 20"
              fill="none"
              stroke="#16A34A"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray="920"
              strokeDashoffset={920 * (1 - chart)}
            />
          </svg>

          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 12 }}>
            {[
              { label: "BUY XAUUSD OPENED", pnl: "AUTO", trigger: 1200 },
              { label: "TP HIT CLOSED", pnl: "+$42.50", trigger: 2660 },
              { label: "SELL XAUUSD CLOSED", pnl: "+$68.00", trigger: 5460 },
            ].map((item) => (
              <VoSyncedReveal key={item.label} triggerMs={item.trigger} sceneStartMs={0} durationFrames={12}>
                <div style={{ padding: "14px 18px", borderRadius: 18, background: "rgba(255,255,255,0.86)", border: "1px solid rgba(22,163,74,0.22)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <CheckCircle2 size={22} color="#16A34A" />
                    <span style={{ fontSize: 19, fontWeight: 800, color: "#0F172A" }}>{item.label}</span>
                  </div>
                  <span style={{ fontSize: 18, fontWeight: 900, color: "#15803D" }}>{item.pnl}</span>
                </div>
              </VoSyncedReveal>
            ))}
          </div>
        </div>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 2: EMAS BERGERAK 24 JAM (248 - 657f, sceneStartMs = 8260)            */
/* -------------------------------------------------------------------------- */
export const S7B: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <CameraRig
      autoMotionBlur={0.9}
      keyframes={[
        { frame: 0, x: 35, y: 0, zoom: 0.96 },
        { frame: 20, x: 0, y: 0, zoom: 1.0 },
        { frame: 220, x: 0, y: -10, zoom: 1.05 },
        { frame: 409, x: 0, y: 0, zoom: 1.0 },
      ]}
    >
      <div style={stageBox}>
        <div style={{ padding: "10px 24px", borderRadius: 999, background: "rgba(22,163,74,0.14)", color: "#15803D", fontSize: 20, fontWeight: 900 }}>
          1 • EMAS BERGERAK 24 JAM
        </div>

        <div style={{ ...pearlCard, width: "100%", padding: "30px 30px" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: "linear-gradient(90deg, #0F172A, #16A34A)" }} />

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Clock size={32} color="#DC2626" />
              <div style={{ fontSize: 44, fontWeight: 900, color: "#0F172A" }}>02:00 WIB</div>
            </div>
            <span style={{ fontSize: 16, fontWeight: 800, color: "#DC2626", background: "rgba(220,38,38,0.12)", padding: "6px 14px", borderRadius: 999 }}>
              SINYAL MUNCUL
            </span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 18 }}>
            {[
              { name: "ASIA", time: "07:00", trig: 11840 },
              { name: "LONDON", time: "14:00", trig: 13000 },
              { name: "NEW YORK", time: "20:00", trig: 13660 },
            ].map((s) => (
              <VoSyncedReveal key={s.name} triggerMs={s.trig} sceneStartMs={8260} durationFrames={12}>
                <div style={{ padding: "16px 12px", borderRadius: 20, background: "rgba(255,255,255,0.85)", border: "1px solid rgba(22,163,74,0.22)", textAlign: "center" }}>
                  <Globe2 size={22} color="#16A34A" style={{ margin: "0 auto 6px" }} />
                  <div style={{ fontSize: 18, fontWeight: 900, color: "#0F172A" }}>{s.name}</div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#64748B" }}>{s.time} WIB</div>
                </div>
              </VoSyncedReveal>
            ))}
          </div>

          <VoSyncedReveal triggerMs={17860} sceneStartMs={8260} durationFrames={14}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <div style={{ padding: "16px 18px", borderRadius: 18, background: "rgba(220,38,38,0.09)", border: "1px solid rgba(220,38,38,0.25)", fontSize: 18, fontWeight: 800, color: "#991B1B" }}>
                Manual: Kelelahan ✕
              </div>
              <div style={{ padding: "16px 18px", borderRadius: 18, background: "rgba(22,163,74,0.14)", border: "1px solid rgba(22,163,74,0.35)", fontSize: 18, fontWeight: 800, color: "#15803D" }}>
                Robot: Jalan Terus ✓
              </div>
            </div>
          </VoSyncedReveal>
        </div>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3: EMAS VOLATIL (657 - 1073f, sceneStartMs = 21900)                  */
/* -------------------------------------------------------------------------- */
export const S7C: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const spike = interpolate(frame, [95, 190], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const speed = spring({ frame: Math.max(0, frame - 320), fps, config: { damping: 14, stiffness: 130 } });

  return (
    <CameraRig
      autoMotionBlur={1.1}
      keyframes={[
        { frame: 0, x: -30, y: 0, zoom: 0.96 },
        { frame: 20, x: 0, y: 0, zoom: 1.0 },
        { frame: 145, x: -8, y: -12, zoom: 1.09, rotate: -1.1 },
        { frame: 250, x: 0, y: 0, zoom: 1.02, rotate: 0 },
        { frame: 416, x: 0, y: 0, zoom: 1.0 },
      ]}
    >
      <div style={stageBox}>
        <div style={{ padding: "10px 24px", borderRadius: 999, background: "#DC2626", color: "#FFFFFF", fontSize: 20, fontWeight: 900 }}>
          2 • EMAS SANGAT VOLATIL
        </div>

        <div style={{ ...darkCard, width: "100%", padding: "30px 30px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Flame size={26} color="#F87171" />
              <span style={{ fontSize: 21, fontWeight: 900, color: "#FFFFFF" }}>NEWS SHOCK: THE FED / INFLASI</span>
            </div>
            <span style={{ fontSize: 15, fontWeight: 800, color: "#FCA5A5", background: "rgba(220,38,38,0.28)", padding: "6px 12px", borderRadius: 999 }}>
              +340 PIPS
            </span>
          </div>

          <svg width="100%" height="165" viewBox="0 0 800 165">
            <path
              d="M 20 120 L 180 115 L 290 122 L 420 26 L 560 95 L 770 18"
              fill="none"
              stroke="#F87171"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray="1000"
              strokeDashoffset={1000 * (1 - spike)}
            />
          </svg>

          <VoSyncedReveal triggerMs={32680} sceneStartMs={21900} durationFrames={12}>
            <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 17, fontWeight: 800, color: "#94A3B8" }}>
                <span>Reaksi Manusia</span>
                <span>250 ms</span>
              </div>
              <div style={{ width: "100%", height: 12, borderRadius: 999, background: "rgba(255,255,255,0.1)" }}>
                <div style={{ width: `${88 * speed}%`, height: "100%", borderRadius: 999, background: "#64748B" }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 19, fontWeight: 900, color: "#4ADE80", marginTop: 4 }}>
                <span style={{ display: "flex", alignItems: "center", gap: 6 }}><Zap size={18} /> Eksekusi Robot EA</span>
                <span>3 ms ⚡</span>
              </div>
            </div>
          </VoSyncedReveal>
        </div>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 4: 3D FLIP — EMOSI VS ATURAN (1073 - 1449f, sceneStartMs = 35780)    */
/* -------------------------------------------------------------------------- */
export const S7D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Flip at 44100ms -> ~250f into scene
  const flip = spring({ frame: Math.max(0, frame - 245), fps, config: { damping: 14, stiffness: 120 } });
  const rotY = interpolate(flip, [0, 1], [0, 180]);
  const showRules = rotY > 90;

  return (
    <CameraRig
      autoMotionBlur={1.05}
      keyframes={[
        { frame: 0, x: 0, y: 0, zoom: 1.0 },
        { frame: 245, x: 0, y: 0, zoom: 1.03 },
        { frame: 268, x: 0, y: -12, zoom: 1.11, rotate: -1.3 },
        { frame: 376, x: 0, y: 0, zoom: 1.0, rotate: 0 },
      ]}
    >
      <div style={{ ...stageBox, perspective: 1450 }}>
        <div style={{ padding: "10px 24px", borderRadius: 999, background: "#0F172A", color: "#FFFFFF", fontSize: 20, fontWeight: 900 }}>
          3 • EMOSI VS ATURAN
        </div>

        <div style={{ width: "100%", transformStyle: "preserve-3d", transform: `rotateY(${showRules ? rotY - 180 : rotY}deg)` }}>
          {!showRules ? (
            <div style={{ ...pearlCard, width: "100%", padding: "30px 30px", border: "1.5px solid rgba(220,38,38,0.3)" }}>
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: "#DC2626" }} />
              <div style={{ fontSize: 18, fontWeight: 800, color: "#DC2626", marginBottom: 14 }}>TRADE LOG PANIK (MANUAL)</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <VoSyncedReveal triggerMs={37820} sceneStartMs={35780} durationFrames={10}>
                  <div style={{ padding: "14px 18px", borderRadius: 18, background: "rgba(220,38,38,0.10)", display: "flex", justifyContent: "space-between", fontSize: 20, fontWeight: 800, color: "#991B1B" }}>
                    <span>Loss #1 (Panik)</span>
                    <span>-$80</span>
                  </div>
                </VoSyncedReveal>
                <VoSyncedReveal triggerMs={39020} sceneStartMs={35780} durationFrames={10}>
                  <div style={{ padding: "14px 18px", borderRadius: 18, background: "rgba(220,38,38,0.15)", display: "flex", justifyContent: "space-between", fontSize: 20, fontWeight: 800, color: "#991B1B" }}>
                    <span>Loss #2 (Balas Dendam)</span>
                    <span>-$240</span>
                  </div>
                </VoSyncedReveal>
                <VoSyncedReveal triggerMs={41080} sceneStartMs={35780} durationFrames={10}>
                  <div style={{ padding: "14px 18px", borderRadius: 18, background: "#DC2626", color: "#FFFFFF", display: "flex", justifyContent: "space-between", fontSize: 20, fontWeight: 900 }}>
                    <span>Lot: 0.10 → 1.00</span>
                    <span>SL: DIHAPUS!</span>
                  </div>
                </VoSyncedReveal>
              </div>
            </div>
          ) : (
            <div style={{ ...pearlCard, width: "100%", padding: "32px 30px", border: "2px solid #16A34A" }}>
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: "#16A34A" }} />
              <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 22, fontWeight: 900, color: "#15803D", marginBottom: 16 }}>
                <ShieldCheck size={28} /> ROBOT PATUH 100% ATURAN
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {["Zero Emosi & Zero Revenge", "Lot & Risk Tetap Terukur", "Stop Loss Wajib Aktif Otomatis"].map((r) => (
                  <div key={r} style={{ padding: "15px 18px", borderRadius: 18, background: "rgba(22,163,74,0.12)", display: "flex", alignItems: "center", gap: 10, fontSize: 20, fontWeight: 800, color: "#0F172A" }}>
                    <CheckCircle2 size={22} color="#16A34A" /> {r}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 5: BACKTEST DASHBOARD (1449 - 1757f, sceneStartMs = 48300)           */
/* -------------------------------------------------------------------------- */
export const S7E: React.FC = () => {
  const frame = useCurrentFrame();
  const draw = interpolate(frame, [20, 155], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <CameraRig
      autoMotionBlur={0.9}
      keyframes={[
        { frame: 0, x: -30, y: 0, zoom: 0.96 },
        { frame: 20, x: 0, y: 0, zoom: 1.0 },
        { frame: 180, x: 0, y: -10, zoom: 1.05 },
        { frame: 308, x: 0, y: 0, zoom: 1.0 },
      ]}
    >
      <div style={stageBox}>
        <div style={{ padding: "10px 24px", borderRadius: 999, background: "rgba(37,99,235,0.12)", color: "#1D4ED8", fontSize: 20, fontWeight: 900 }}>
          4 • BISA DI-BACKTEST DULU
        </div>

        <div style={{ ...pearlCard, width: "100%", padding: "28px 30px" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: "linear-gradient(90deg, #2563EB, #16A34A)" }} />
          <svg width="100%" height="175" viewBox="0 0 800 175">
            <path
              d="M 20 155 L 140 135 L 260 110 L 380 120 L 520 70 L 660 45 L 780 18"
              fill="none"
              stroke="#16A34A"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray="920"
              strokeDashoffset={920 * (1 - draw)}
            />
          </svg>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginTop: 14 }}>
            {[
              { label: "DRAWDOWN", val: "-4.2%", trig: 54780 },
              { label: "WIN RATE", val: "69.4%", trig: 55740 },
              { label: "PROFIT FACTOR", val: "2.38", trig: 56560 },
            ].map((m) => (
              <VoSyncedReveal key={m.label} triggerMs={m.trig} sceneStartMs={48300} durationFrames={12}>
                <div style={{ padding: "16px 12px", borderRadius: 20, background: "rgba(255,255,255,0.88)", border: "1px solid rgba(15,23,42,0.08)", textAlign: "center" }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#64748B" }}>{m.label}</div>
                  <div style={{ fontSize: 28, fontWeight: 900, color: "#0F172A", marginTop: 4 }}>{m.val}</div>
                </div>
              </VoSyncedReveal>
            ))}
          </div>
        </div>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 6: ROBOT = ALAT & CTA (1757 - 2118f, sceneStartMs = 58580)           */
/* -------------------------------------------------------------------------- */
export const S7F: React.FC = () => {
  const frame = useCurrentFrame();
  const exit = interpolate(frame, [336, 361], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <CameraRig
      autoMotionBlur={0.85}
      keyframes={[
        { frame: 0, x: 0, y: 18, zoom: 0.96 },
        { frame: 20, x: 0, y: 0, zoom: 1.0 },
        { frame: 210, x: 0, y: 10, zoom: 1.05 },
        { frame: 361, x: 0, y: 0, zoom: 0.94 },
      ]}
    >
      <div style={{ ...stageBox, opacity: exit }}>
        <div style={{ ...pearlCard, width: "100%", padding: "30px 30px", border: "1.5px solid rgba(245,158,11,0.45)" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: "linear-gradient(90deg, #F59E0B, #DC2626)" }} />
          <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 20, fontWeight: 900, color: "#B45309", marginBottom: 8 }}>
            <ShieldAlert size={24} /> DISCLAIMER PENTING
          </div>
          <div style={{ fontSize: 30, fontWeight: 900, color: "#0F172A", lineHeight: 1.2 }}>
            Robot = Alat. Bukan Jaminan Profit.
          </div>
          <div style={{ fontSize: 18, fontWeight: 600, color: "#475569", marginTop: 8 }}>
            Strategi jelek = rugi lebih cepat.
          </div>
        </div>

        <VoSyncedReveal triggerMs={64920} sceneStartMs={58580} durationFrames={14} style={{ width: "100%" }}>
          <div style={{ ...pearlCard, width: "100%", padding: "24px 28px", textAlign: "center" }}>
            <div style={{ fontSize: 24, fontWeight: 900, color: "#0F172A", marginBottom: 16 }}>
              Pilih Emosi atau Percayakan ke Aturan?
            </div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "14px 28px", borderRadius: 999, background: "#2563EB", color: "#FFFFFF", fontSize: 20, fontWeight: 900 }}>
              <MessageSquare size={20} /> TULIS DI KOMENTAR
            </div>
          </div>
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* OUTRO: SCALVEX FADE-IN (50f, Opacity 0% -> 100%)                           */
/* -------------------------------------------------------------------------- */
export const S7Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const logoOpacity = interpolate(frame, [0, 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div style={{ width: "100%", height: "100%", background: "#000000", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Img src={staticFile("brands/scalvex/logo.png")} style={{ width: 720, height: "auto", opacity: logoOpacity }} />
    </div>
  );
};
