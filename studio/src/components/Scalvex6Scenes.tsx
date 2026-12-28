import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  Activity,
  BarChart3,
  Bot,
  CheckCircle2,
  Coffee,
  Cpu,
  Flame,
  MessageSquare,
  Moon,
  MousePointer2,
  Send,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  XCircle,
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
  border: "1px solid rgba(56, 189, 248, 0.30)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255,255,255,0.16), 0 36px 90px rgba(15, 23, 42, 0.36), 0 12px 32px rgba(37, 99, 235, 0.22)",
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
  gap: 20,
};

/* -------------------------------------------------------------------------- */
/* SCENE 1: HANGUS 30 JUTA -> SATU CARA (0 - 247f)                            */
/* -------------------------------------------------------------------------- */
export const S6A: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardIn = spring({ frame, fps, config: { damping: 16, stiffness: 130 } });
  const burn = interpolate(frame, [28, 78], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const balanceM = (30 * (1 - burn)).toFixed(1);

  return (
    <CameraRig
      autoMotionBlur={0.95}
      keyframes={[
        { frame: 0, x: 0, y: 20, zoom: 0.95 },
        { frame: 20, x: 0, y: 0, zoom: 1.0 },
        { frame: 65, x: 0, y: 0, zoom: 1.05, rotate: -0.9 },
        { frame: 155, x: 0, y: -12, zoom: 1.02, rotate: 0 },
        { frame: 247, x: 0, y: 0, zoom: 1.0 },
      ]}
    >
      <div style={stageBox}>
        <div style={{ ...pearlCard, width: "100%", padding: "36px 34px", opacity: cardIn, transform: `translateY(${interpolate(cardIn, [0, 1], [44, 0])}px)` }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: "linear-gradient(90deg, #DC2626, #F59E0B)" }} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Flame size={26} color="#DC2626" />
              <span style={{ fontSize: 21, fontWeight: 800, color: "#0F172A" }}>TRADING MANUAL LOG</span>
            </div>
            <span style={{ fontSize: 17, fontWeight: 800, color: "#DC2626", background: "rgba(220,38,38,0.12)", padding: "6px 14px", borderRadius: 999 }}>
              HANGUS
            </span>
          </div>

          <div style={{ fontSize: 19, fontWeight: 700, color: "#64748B" }}>Total Kerugian Akun</div>
          <div style={{ fontSize: 64, fontWeight: 900, color: "#DC2626", lineHeight: 1.1, marginTop: 4 }}>
            -Rp {burn > 0.95 ? "30.000.000" : `${(30 * burn).toFixed(1)} Jt`}
          </div>
          <div style={{ marginTop: 18, width: "100%", height: 14, borderRadius: 999, background: "rgba(15,23,42,0.08)", overflow: "hidden" }}>
            <div style={{ width: `${(1 - burn) * 100}%`, height: "100%", background: "linear-gradient(90deg, #16A34A, #DC2626)" }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 16, fontWeight: 700, color: "#64748B", marginTop: 8 }}>
            <span>Sisa Saldo: Rp {balanceM} Jt</span>
            <span style={{ color: "#DC2626" }}>Drawdown 100%</span>
          </div>
        </div>

        <VoSyncedReveal triggerMs={5190} durationFrames={14}>
          <div style={{ padding: "16px 28px", borderRadius: 999, background: "linear-gradient(135deg, #15803D, #16A34A)", color: "#FFFFFF", display: "flex", alignItems: "center", gap: 12, boxShadow: "0 18px 40px rgba(22,163,74,0.32)" }}>
            <Sparkles size={22} color="#FFFFFF" />
            <span style={{ fontSize: 22, fontWeight: 800 }}>Sampai Nemu 1 Cara yang Mengubah Segalanya</span>
          </div>
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 2: BEGADANG VS PAKAI ROBOT (247 - 663f)                              */
/* -------------------------------------------------------------------------- */
export const S6B: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Flip around 20890ms (frame ~376 inside scene)
  const flip = spring({ frame: Math.max(0, frame - 365), fps, config: { damping: 14, stiffness: 120 } });
  const rotY = interpolate(flip, [0, 1], [0, 180]);
  const showBot = rotY > 90;
  const waveShift = frame * 4;

  return (
    <CameraRig
      autoMotionBlur={1.0}
      keyframes={[
        { frame: 0, x: 35, y: 0, zoom: 0.96 },
        { frame: 20, x: 0, y: 0, zoom: 1.0 },
        { frame: 365, x: 0, y: 0, zoom: 1.02 },
        { frame: 385, x: 0, y: -14, zoom: 1.12, rotate: -1.4 },
        { frame: 416, x: 0, y: 0, zoom: 1.02, rotate: 0 },
      ]}
    >
      <div style={{ ...stageBox, perspective: 1450 }}>
        <div style={{ width: "100%", transformStyle: "preserve-3d", transform: `rotateY(${showBot ? rotY - 180 : rotY}deg)` }}>
          {!showBot ? (
            <div style={{ ...darkCard, width: "100%", padding: "36px 34px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Moon size={26} color="#FBBF24" />
                  <span style={{ fontSize: 22, fontWeight: 800, color: "#FFFFFF" }}>02:15 WIB • BEGADANG</span>
                </div>
                <span style={{ fontSize: 16, fontWeight: 800, color: "#FCA5A5", background: "rgba(220,38,38,0.25)", padding: "6px 14px", borderRadius: 999 }}>
                  STRESS MODE
                </span>
              </div>

              <svg width="100%" height="120" viewBox="0 0 800 120">
                <path
                  d={`M 0 60 Q 60 ${20 + Math.sin(waveShift * 0.08) * 18} 120 60 T 240 60 T 360 60 T 480 60 T 600 60 T 720 60 L 800 60`}
                  fill="none"
                  stroke="#F87171"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
              </svg>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginTop: 14 }}>
                <div style={{ padding: "16px 18px", borderRadius: 20, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)" }}>
                  <div style={{ fontSize: 16, color: "#94A3B8" }}>EMOSI</div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: "#F87171", marginTop: 4 }}>Naik Turun ↕</div>
                </div>
                <div style={{ padding: "16px 18px", borderRadius: 20, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)" }}>
                  <div style={{ fontSize: 16, color: "#94A3B8" }}>TIDUR</div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: "#FBBF24", marginTop: 4 }}>Gak Tenang</div>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ ...pearlCard, width: "100%", padding: "44px 34px", textAlign: "center" }}>
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: "linear-gradient(90deg, #16A34A, #2563EB)" }} />
              <Bot size={58} color="#16A34A" style={{ margin: "0 auto 14px" }} />
              <div style={{ fontSize: 21, fontWeight: 800, color: "#15803D", letterSpacing: 1 }}>SOLUSI OTOMATIS</div>
              <div style={{ fontSize: 42, fontWeight: 900, color: "#0F172A", marginTop: 8 }}>Kenapa Kerja Seperti Robot?</div>
              <div style={{ fontSize: 24, fontWeight: 700, color: "#2563EB", marginTop: 8 }}>Pakai EA Saja!</div>
            </div>
          )}
        </div>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3: POIN 1 — Disiplin Tanpa Drama (663 - 1009f)                       */
/* -------------------------------------------------------------------------- */
export const S6C: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const intro = spring({ frame, fps, config: { damping: 16, stiffness: 130 } });

  return (
    <CameraRig
      autoMotionBlur={0.9}
      keyframes={[
        { frame: 0, x: -30, y: 0, zoom: 0.96 },
        { frame: 20, x: 0, y: 0, zoom: 1.0 },
        { frame: 180, x: 10, y: -8, zoom: 1.04 },
        { frame: 346, x: 0, y: 0, zoom: 1.0 },
      ]}
    >
      <div style={stageBox}>
        <div style={{ padding: "10px 24px", borderRadius: 999, background: "rgba(22,163,74,0.14)", color: "#15803D", fontSize: 20, fontWeight: 900 }}>
          01 • DISIPLIN TANPA DRAMA
        </div>

        <div style={{ ...pearlCard, width: "100%", padding: "30px 30px", opacity: intro }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: "linear-gradient(90deg, #16A34A, #8BE3AD)" }} />

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 18 }}>
            <VoSyncedReveal triggerMs={27490} durationFrames={12}>
              <div style={{ padding: "20px", borderRadius: 22, background: "rgba(255,255,255,0.78)", border: "1px solid rgba(15,23,42,0.08)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 16, color: "#64748B", fontWeight: 700 }}>TAKUT</div>
                  <div style={{ fontSize: 28, fontWeight: 900, color: "#0F172A" }}>0%</div>
                </div>
                <XCircle size={28} color="#94A3B8" />
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal triggerMs={28310} durationFrames={12}>
              <div style={{ padding: "20px", borderRadius: 22, background: "rgba(255,255,255,0.78)", border: "1px solid rgba(15,23,42,0.08)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 16, color: "#64748B", fontWeight: 700 }}>SERAKAH</div>
                  <div style={{ fontSize: 28, fontWeight: 900, color: "#0F172A" }}>0%</div>
                </div>
                <XCircle size={28} color="#94A3B8" />
              </div>
            </VoSyncedReveal>
          </div>

          <VoSyncedReveal triggerMs={30090} durationFrames={14}>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {["Eksekusi Ketat Sesuai Strategi", "Lo Tenang, Robot yang Kerja"].map((txt) => (
                <div key={txt} style={{ padding: "16px 20px", borderRadius: 20, background: "rgba(22,163,74,0.10)", border: "1px solid rgba(22,163,74,0.28)", display: "flex", alignItems: "center", gap: 12 }}>
                  <CheckCircle2 size={24} color="#16A34A" />
                  <span style={{ fontSize: 21, fontWeight: 800, color: "#0F172A" }}>{txt}</span>
                </div>
              ))}
            </div>
          </VoSyncedReveal>
        </div>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 4: POIN 2 — Backtest Ribuan Kali (1009 - 1260f)                      */
/* -------------------------------------------------------------------------- */
export const S6D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const draw = interpolate(frame, [20, 140], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const trades = Math.round(1250 * draw);

  return (
    <CameraRig
      autoMotionBlur={0.9}
      keyframes={[
        { frame: 0, x: 0, y: 20, zoom: 0.96 },
        { frame: 22, x: 0, y: 0, zoom: 1.0 },
        { frame: 165, x: 0, y: -12, zoom: 1.05 },
        { frame: 251, x: 0, y: 0, zoom: 1.0 },
      ]}
    >
      <div style={stageBox}>
        <div style={{ padding: "10px 24px", borderRadius: 999, background: "rgba(37,99,235,0.12)", color: "#1D4ED8", fontSize: 20, fontWeight: 900 }}>
          02 • BACKTEST DULU BARU GAS
        </div>

        <div style={{ ...pearlCard, width: "100%", padding: "32px 32px" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: "linear-gradient(90deg, #2563EB, #16A34A)" }} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 18 }}>
            <div>
              <div style={{ fontSize: 18, fontWeight: 700, color: "#64748B" }}>SIMULASI HISTORIS</div>
              <div style={{ fontSize: 48, fontWeight: 900, color: "#0F172A", lineHeight: 1.1 }}>{trades.toLocaleString()}+ Trades</div>
            </div>
            <div style={{ padding: "8px 16px", borderRadius: 999, background: "rgba(22,163,74,0.14)", color: "#15803D", fontSize: 20, fontWeight: 900 }}>
              WIN 68.4%
            </div>
          </div>

          <svg width="100%" height="200" viewBox="0 0 800 200" style={{ overflow: "visible" }}>
            <defs>
              <linearGradient id="eqFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#16A34A" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#16A34A" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d="M 20 175 L 140 155 L 260 120 L 390 132 L 520 80 L 660 45 L 780 18 L 780 190 L 20 190 Z" fill="url(#eqFill)" opacity={draw} />
            <path
              d="M 20 175 L 140 155 L 260 120 L 390 132 L 520 80 L 660 45 L 780 18"
              fill="none"
              stroke="#16A34A"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray="950"
              strokeDashoffset={950 * (1 - draw)}
            />
          </svg>
        </div>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 5: POIN 3 — Eksekusi Millisecond (1260 - 1513f)                      */
/* -------------------------------------------------------------------------- */
export const S6E: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const bar = spring({ frame: Math.max(0, frame - 25), fps, config: { damping: 14, stiffness: 130 } });

  return (
    <CameraRig
      autoMotionBlur={1.0}
      keyframes={[
        { frame: 0, x: 40, y: 0, zoom: 0.96 },
        { frame: 18, x: 0, y: 0, zoom: 1.0 },
        { frame: 140, x: 0, y: -10, zoom: 1.06 },
        { frame: 253, x: 0, y: 0, zoom: 1.0 },
      ]}
    >
      <div style={stageBox}>
        <div style={{ padding: "10px 24px", borderRadius: 999, background: "rgba(22,163,74,0.14)", color: "#15803D", fontSize: 20, fontWeight: 900 }}>
          03 • EKSEKUSI MILLISECOND
        </div>

        <div style={{ ...pearlCard, width: "100%", padding: "32px 32px" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: "linear-gradient(90deg, #16A34A, #FBBF24)" }} />

          <div style={{ display: "flex", flexDirection: "column", gap: 18, marginBottom: 22 }}>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 19, fontWeight: 800, color: "#64748B", marginBottom: 6 }}>
                <span>REAKSI MANUSIA</span>
                <span>280 ms</span>
              </div>
              <div style={{ width: "100%", height: 18, borderRadius: 999, background: "rgba(15,23,42,0.08)" }}>
                <div style={{ width: `${90 * bar}%`, height: "100%", borderRadius: 999, background: "#94A3B8" }} />
              </div>
            </div>

            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 21, fontWeight: 900, color: "#15803D", marginBottom: 6 }}>
                <span style={{ display: "flex", alignItems: "center", gap: 8 }}><Zap size={20} color="#16A34A" /> SCALVEX EA</span>
                <span>3 ms ⚡</span>
              </div>
              <div style={{ width: "100%", height: 22, borderRadius: 999, background: "rgba(22,163,74,0.12)" }}>
                <div style={{ width: `${14 * bar}%`, height: "100%", borderRadius: 999, background: "#16A34A" }} />
              </div>
            </div>
          </div>

          <VoSyncedReveal triggerMs={48750} durationFrames={12}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
              {["BUY +42p ✓", "SELL +31p ✓", "BUY +58p ✓"].map((t) => (
                <div key={t} style={{ padding: "14px 10px", borderRadius: 18, background: "rgba(22,163,74,0.12)", textAlign: "center", fontSize: 18, fontWeight: 900, color: "#15803D" }}>
                  {t}
                </div>
              ))}
            </div>
          </VoSyncedReveal>
        </div>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 6: 3D IPHONE MOCKUP — XAUUSD GERAK 24 JAM (1513 - 1770f)             */
/* -------------------------------------------------------------------------- */
export const S6F: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 15, stiffness: 120 } });
  const rotY = Math.sin(frame * 0.045) * 9;
  const chartProg = interpolate(frame, [25, 160], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <CameraRig
      autoMotionBlur={0.9}
      keyframes={[
        { frame: 0, x: 0, y: 24, zoom: 0.94 },
        { frame: 25, x: 0, y: 0, zoom: 1.0 },
        { frame: 140, x: 0, y: -12, zoom: 1.07 },
        { frame: 257, x: 0, y: 0, zoom: 1.0 },
      ]}
    >
      <div style={{ ...stageBox, perspective: 1400 }}>
        {/* 3D Titanium iPhone Frame (inspired by mockup-device-3d) */}
        <div
          style={{
            width: 390,
            height: 770,
            borderRadius: 58,
            padding: 14,
            background: "linear-gradient(145deg, #e4e4e7 0%, #71717a 50%, #a1a1aa 100%)",
            boxShadow: "0 44px 100px rgba(15, 23, 42, 0.36), inset 0 2px 5px rgba(255,255,255,0.85)",
            transform: `rotateY(${rotY}deg) rotateX(4deg) scale(${interpolate(enter, [0, 1], [0.88, 1])})`,
            opacity: enter,
            position: "relative",
            display: "flex",
          }}
        >
          {/* Screen */}
          <div style={{ flex: 1, background: "#0B1120", borderRadius: 46, padding: "22px 22px 26px", position: "relative", overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            {/* Dynamic Island */}
            <div style={{ width: 112, height: 28, borderRadius: 999, background: "#000000", margin: "0 auto" }} />
            {/* Glass refraction highlight */}
            <div style={{ position: "absolute", top: -40, left: -40, width: 280, height: 260, background: "radial-gradient(ellipse, rgba(255,255,255,0.22) 0%, transparent 65%)", pointerEvents: "none" }} />

            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#94A3B8" }}>XAU/USD • 24H AUTO</div>
                  <div style={{ fontSize: 38, fontWeight: 900, color: "#22C55E" }}>+$142.80</div>
                </div>
                <Moon size={26} color="#FBBF24" />
              </div>

              <svg width="100%" height="210" viewBox="0 0 340 210">
                <defs>
                  <linearGradient id="phFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22C55E" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#22C55E" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d="M 8 175 L 70 140 L 130 155 L 200 85 L 265 100 L 332 30 L 332 200 L 8 200 Z" fill="url(#phFill)" opacity={chartProg} />
                <path
                  d="M 8 175 L 70 140 L 130 155 L 200 85 L 265 100 L 332 30"
                  fill="none"
                  stroke="#22C55E"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray="500"
                  strokeDashoffset={500 * (1 - chartProg)}
                />
              </svg>

              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 14 }}>
                {[
                  { time: "01:42 WIB", pair: "BUY XAUUSD", pnl: "+$54.20" },
                  { time: "02:55 WIB", pair: "SELL XAUUSD", pnl: "+$38.60" },
                  { time: "03:18 WIB", pair: "BUY XAUUSD", pnl: "+$50.00" },
                ].map((row) => (
                  <div key={row.time} style={{ padding: "10px 14px", borderRadius: 14, background: "rgba(255,255,255,0.06)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div style={{ fontSize: 13, color: "#94A3B8" }}>{row.time}</div>
                      <div style={{ fontSize: 15, fontWeight: 800, color: "#E2E8F0" }}>{row.pair}</div>
                    </div>
                    <span style={{ fontSize: 16, fontWeight: 900, color: "#4ADE80" }}>{row.pnl}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <VoSyncedReveal triggerMs={52715} durationFrames={12}>
                <div style={{ padding: "12px 14px", borderRadius: 18, background: "rgba(34, 197, 94, 0.16)", border: "1px solid rgba(34, 197, 94, 0.4)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 15, fontWeight: 800, color: "#86EFAC" }}>EA Jaga Posisi 24 Jam</span>
                  <CheckCircle2 size={20} color="#22C55E" />
                </div>
              </VoSyncedReveal>
              <div style={{ width: 120, height: 5, borderRadius: 999, background: "rgba(255,255,255,0.35)", margin: "14px auto 0" }} />
            </div>
          </div>
        </div>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 7: DATA BUKAN FEELING (1770 - 2057f)                                 */
/* -------------------------------------------------------------------------- */
export const S6G: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const strike = interpolate(frame, [105, 135], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <CameraRig
      autoMotionBlur={0.9}
      keyframes={[
        { frame: 0, x: -35, y: 0, zoom: 0.96 },
        { frame: 20, x: 0, y: 0, zoom: 1.0 },
        { frame: 190, x: 0, y: 10, zoom: 1.05 },
        { frame: 287, x: 0, y: 0, zoom: 1.0 },
      ]}
    >
      <div style={stageBox}>
        <div style={{ padding: "10px 24px", borderRadius: 999, background: "rgba(15,23,42,0.1)", color: "#0F172A", fontSize: 20, fontWeight: 900 }}>
          05 • DATA BUKAN FEELING
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, width: "100%" }}>
          <div style={{ ...pearlCard, padding: "30px 24px", opacity: 0.85 }}>
            <div style={{ fontSize: 17, fontWeight: 800, color: "#DC2626" }}>JUDI / FEELING</div>
            <div style={{ fontSize: 28, fontWeight: 900, color: "#475569", marginTop: 12, position: "relative" }}>
              "Kayaknya Naik"
              <div style={{ position: "absolute", left: 0, top: "52%", height: 5, width: `${strike * 100}%`, background: "#DC2626" }} />
            </div>
            <div style={{ fontSize: 17, color: "#64748B", marginTop: 14 }}>Tanpa Statistik</div>
          </div>

          <div style={{ ...pearlCard, padding: "30px 24px", border: "2px solid #16A34A" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 17, fontWeight: 800, color: "#15803D" }}>
              <BarChart3 size={20} /> BERBASIS ANGKA
            </div>
            <div style={{ fontSize: 36, fontWeight: 900, color: "#0F172A", marginTop: 10 }}>EV +1.84</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: "#16A34A", marginTop: 10 }}>Trading Terukur ✓</div>
          </div>
        </div>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 8: CTA — NGOPI & KOMEN "EA" (2057 - 2365f)                           */
/* -------------------------------------------------------------------------- */
export const S6H: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 140 } });
  const typed = frame >= 220 ? "EA" : frame >= 205 ? "E" : "";
  const tap = spring({ frame: Math.max(0, frame - 245), fps, config: { damping: 10, stiffness: 190 } });

  return (
    <CameraRig
      autoMotionBlur={0.85}
      keyframes={[
        { frame: 0, x: 0, y: 18, zoom: 0.96 },
        { frame: 22, x: 0, y: 0, zoom: 1.0 },
        { frame: 225, x: 0, y: 10, zoom: 1.05 },
        { frame: 308, x: 0, y: 0, zoom: 1.02 },
      ]}
    >
      <div style={stageBox}>
        <DepthLayer depth={0} style={{ width: "100%" }}>
          <div style={{ ...pearlCard, width: "100%", padding: "36px 32px", textAlign: "center", opacity: pop }}>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: "linear-gradient(90deg, #16A34A, #2563EB)" }} />
            <div style={{ display: "flex", justifyContent: "center", gap: 14, marginBottom: 14 }}>
              <Cpu size={38} color="#16A34A" />
              <Coffee size={38} color="#0F172A" />
            </div>
            <div style={{ fontSize: 33, fontWeight: 900, color: "#0F172A", lineHeight: 1.2 }}>
              Biarkan EA Bekerja Sambil Ngopi
            </div>

            <VoSyncedReveal triggerMs={75000} durationFrames={12}>
              <div style={{ marginTop: 22, padding: "14px 20px", borderRadius: 22, background: "rgba(255,255,255,0.92)", border: "1.5px solid rgba(37,99,235,0.3)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 22, fontWeight: 800, color: "#0F172A" }}>
                  <MessageSquare size={22} color="#2563EB" />
                  <span>Komen: {typed || "..."}</span>
                </div>
                <div style={{ padding: "10px 20px", borderRadius: 999, background: "#2563EB", color: "#FFFFFF", fontSize: 18, fontWeight: 900, display: "flex", alignItems: "center", gap: 6, transform: `scale(${interpolate(tap, [0, 0.4, 1], [1, 0.9, 1.04])})` }}>
                  <Send size={18} /> KIRIM
                </div>
              </div>
            </VoSyncedReveal>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* OUTRO: SCALVEX FADE-IN (50f, Opacity 0% -> 100%)                           */
/* -------------------------------------------------------------------------- */
export const S6Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const logoOpacity = interpolate(frame, [0, 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div style={{ width: "100%", height: "100%", background: "#000000", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Img src={staticFile("brands/scalvex/logo.png")} style={{ width: 720, height: "auto", opacity: logoOpacity }} />
    </div>
  );
};
