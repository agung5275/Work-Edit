import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { CameraRig, DepthLayer } from "./CameraRig";
import { VoSyncedReveal } from "./MotionPrimitives";
import { EasingName, STYLE_THEME } from "../theme";

function easeCurve(name: EasingName) {
  const [x1, y1, x2, y2] = STYLE_THEME.easings[name];
  return Easing.bezier(x1, y1, x2, y2);
}

function easeStep(
  frame: number,
  start: number,
  end: number,
  curve: EasingName = "expoOut",
): number {
  return interpolate(frame, [start, end], [0, 1], {
    easing: easeCurve(curve),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

/**
 * Physical Anticipation + Overshoot Pop (Principle 1 & 2: Squash/Stretch + Anticipation).
 * Coils downward/wider during [start .. start+windup], shoots up with slight stretch/overshoot,
 * and settles cleanly into resting pose.
 */
function anticipationPop(
  frame: number,
  start: number,
  windup = 5,
  action = 11,
  settle = 7,
) {
  const f1 = start + windup;
  const f2 = f1 + action;
  const f3 = f2 + settle;

  const opacity = interpolate(frame, [start, start + 3], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const y = interpolate(frame, [start, f1, f2, f3], [34, 44, -8, 0], {
    easing: easeCurve("appleFluid"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scaleX = interpolate(frame, [start, f1, f2, f3], [0.92, 1.07, 0.96, 1], {
    easing: easeCurve("appleFluid"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scaleY = interpolate(frame, [start, f1, f2, f3], [0.88, 0.89, 1.07, 1], {
    easing: easeCurve("appleFluid"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return { opacity, y, scaleX, scaleY };
}

/**
 * Anticipation wind-up before a sudden impact / flip / lock at `triggerFrame`.
 * Returns 0 before windup, negative [-0.22..0] during windup, peaks ~1.12 on impact, settles at 1.
 */
function anticipationStrike(
  frame: number,
  triggerFrame: number,
  windup = 5,
  strike = 7,
  settle = 8,
): number {
  return interpolate(
    frame,
    [triggerFrame - windup, triggerFrame, triggerFrame + strike, triggerFrame + strike + settle],
    [0, -0.22, 1.12, 1],
    {
      easing: easeCurve("expoOut"),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
}

/* -------------------------------------------------------------------------- */
/* TACTILE PORCELAIN + PASTEL MINT/ROSE 3-LAYER TOKENS                        */
/* -------------------------------------------------------------------------- */
const crystalShell: React.CSSProperties = {
  background:
    "linear-gradient(148deg, rgba(247, 253, 250, 0.95) 0%, rgba(226, 247, 236, 0.90) 58%, rgba(206, 241, 222, 0.92) 100%)",
  backdropFilter: "blur(24px) saturate(165%)",
  WebkitBackdropFilter: "blur(24px) saturate(165%)",
  borderRadius: 38,
  border: "2px solid rgba(255, 255, 255, 0.96)",
  boxShadow:
    "0 30px 68px rgba(17, 45, 32, 0.10), 0 8px 22px rgba(17, 45, 32, 0.05), inset 0 3px 5px rgba(255, 255, 255, 0.98)",
  position: "relative",
  overflow: "hidden",
};

const crystalWell: React.CSSProperties = {
  background: "rgba(226, 238, 231, 0.62)",
  borderRadius: 26,
  border: "1.5px solid rgba(255, 255, 255, 0.85)",
  boxShadow: "inset 0 2px 9px rgba(17, 45, 32, 0.065), 0 2px 0 rgba(255, 255, 255, 0.92)",
};

const tileNeutral: React.CSSProperties = {
  background: "linear-gradient(180deg, #FFFFFF 0%, #F7FBF9 100%)",
  borderRadius: 22,
  border: "1.5px solid rgba(17, 45, 32, 0.06)",
  boxShadow: "0 8px 20px rgba(17, 45, 32, 0.06), inset 0 2px 2px #FFFFFF",
};

const tileMint: React.CSSProperties = {
  background: "linear-gradient(180deg, #EAFBF1 0%, #D9F6E5 100%)",
  borderRadius: 22,
  border: "1.5px solid rgba(34, 197, 94, 0.28)",
  boxShadow: "0 10px 22px rgba(15, 108, 58, 0.08), inset 0 2px 2px rgba(255, 255, 255, 0.94)",
};

const tileRose: React.CSSProperties = {
  background: "linear-gradient(180deg, #FFF0F2 0%, #FDE0E3 100%)",
  borderRadius: 22,
  border: "1.5px solid rgba(220, 38, 38, 0.24)",
  boxShadow: "0 10px 22px rgba(185, 28, 28, 0.08), inset 0 2px 2px rgba(255, 255, 255, 0.94)",
};

const appIconGreen: React.CSSProperties = {
  background: "linear-gradient(160deg, #1B9150 0%, #0E6937 100%)",
  borderRadius: 18,
  boxShadow: "0 8px 18px rgba(14, 105, 55, 0.26), inset 0 2px 3px rgba(255, 255, 255, 0.45)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
};

const appIconRose: React.CSSProperties = {
  background: "linear-gradient(160deg, #EF4444 0%, #B91C1C 100%)",
  borderRadius: 18,
  boxShadow: "0 8px 18px rgba(185, 28, 28, 0.26), inset 0 2px 3px rgba(255, 255, 255, 0.45)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
};

const pillPorcelain: React.CSSProperties = {
  background: "linear-gradient(180deg, #FFFFFF 0%, #F2F7F4 100%)",
  borderRadius: 999,
  border: "1.5px solid rgba(17, 45, 32, 0.08)",
  boxShadow: "0 6px 14px rgba(17, 45, 32, 0.07), inset 0 2px 2px #FFFFFF",
};

const centeredStageStyle: React.CSSProperties = {
  position: "absolute",
  top: 410,
  bottom: 410,
  left: 48,
  right: 48,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
};

/* -------------------------------------------------------------------------- */
/* SCENE 1 (0–4.67s): 3D ORDER GUARD + TELEMETRY (ANTICIPATION LOCK)          */
/* -------------------------------------------------------------------------- */
export const D11A: React.FC = () => {
  const frame = useCurrentFrame();
  const card = anticipationPop(frame, 0, 5, 12, 8);
  // Lock action hits right on "Wajib tahan tangan dulu!" (~3380ms = f101)
  const lockStrike = anticipationStrike(frame, 100, 6, 8, 8);
  const locked = frame >= 101;
  const knobX = interpolate(lockStrike, [-0.22, 0, 1, 1.12], [-14, 0, 10, 12]);
  const holdScale = 1 + (lockStrike < 0 ? lockStrike * 0.14 : (lockStrike - 1) * 0.25);
  const floatY = Math.sin(frame * 0.09) * 3;
  const sheen = interpolate(frame, [20, 95], [-160, 1080], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.96, y: 20, rotateY: -4, curve: "expoOut" },
        { frame: 8, zoom: 1.01, y: -4, rotateY: 1, curve: "appleFluid" },
        { frame: 94, zoom: 1.02, y: 0, rotateY: 0.5, curve: "appleFluid" },
        { frame: 100, zoom: 0.99, y: 6, rotateY: -2, curve: "quintOut" },
        { frame: 112, zoom: 1.05, y: 0, rotateY: 0, curve: "backSoft" },
      ]}
    >
      <div style={centeredStageStyle}>
        <DepthLayer depth={1.0} style={{ width: "100%", display: "flex", justifyContent: "center" }}>
          <div
            style={{
              ...crystalShell,
              width: 920,
              padding: 36,
              opacity: card.opacity,
              transform: `translateY(${card.y + floatY}px) scaleX(${card.scaleX}) scaleY(${card.scaleY}) rotate(${-0.5 + lockStrike * 0.2}deg)`,
            }}
          >
            {/* Sheen Sweep */}
            <div
              style={{
                position: "absolute",
                top: -40,
                left: sheen,
                width: 120,
                height: 620,
                background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent)",
                transform: "rotate(18deg)",
                pointerEvents: "none",
              }}
            />

            {/* Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                <div style={{ ...(locked ? appIconRose : appIconGreen), width: 74, height: 74 }}>
                  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="4" y="11" width="16" height="10" rx="2.5" />
                    <path d={locked ? "M8 11V7a4 4 0 0 1 8 0v4" : "M8 11V7a4 4 0 0 1 7.6-1.7"} />
                  </svg>
                </div>
                <div>
                  <div style={{ fontSize: 30, fontWeight: 800, color: "#111815", letterSpacing: -0.4 }}>
                    XAU/USD • Order Guard
                  </div>
                  <div style={{ fontSize: 20, fontWeight: 600, color: "#5D6D65", marginTop: 2 }}>
                    Pekan Pendek Natal • Spot $3,653
                  </div>
                </div>
              </div>
              <div
                style={{
                  padding: "10px 22px",
                  borderRadius: 999,
                  background: locked ? "#FAC0C5" : "#A7E7C2",
                  color: locked ? "#991B1B" : "#0E5A31",
                  fontSize: 19,
                  fontWeight: 800,
                  letterSpacing: 0.6,
                }}
              >
                {locked ? "LOCKED" : "STANDBY"}
              </div>
            </div>

            {/* 3-Column Metric Telemetry Strip */}
            <div style={{ ...crystalWell, padding: 16, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 22 }}>
              {[
                { label: "MARKET", val: "BUKA", color: "#111815", ms: 1800 },
                { label: "SPREAD", val: "RAWAN", color: "#B91C1C", ms: 2400 },
                { label: "STATUS", val: locked ? "HOLD LOT" : "SIAP ENTRY", color: locked ? "#B91C1C" : "#0F6C3A", ms: 3200 },
              ].map((m, idx) => (
                <div
                  key={m.label}
                  style={{
                    ...tileNeutral,
                    padding: "18px 14px",
                    textAlign: "center",
                    transform: `translateY(${(1 - easeStep(frame, idx * 4 + 10, idx * 4 + 22, "backSoft")) * 18}px)`,
                  }}
                >
                  <div style={{ fontSize: 17, fontWeight: 700, color: "#6F7E76", letterSpacing: 0.5 }}>{m.label}</div>
                  <div style={{ fontSize: 25, fontWeight: 800, color: m.color, marginTop: 4 }}>{m.val}</div>
                </div>
              ))}
            </div>

            {/* Biometric Hold Pill with Anticipation Snap */}
            <div
              style={{
                ...(locked ? tileRose : tileMint),
                padding: "22px 26px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                transform: `scale(${holdScale}) translateX(${knobX * 0.4}px)`,
              }}
            >
              <div>
                <div style={{ fontSize: 26, fontWeight: 800, color: "#111815" }}>
                  {locked ? "TAHAN TANGAN DULU!" : "Open Posisi Emas?"}
                </div>
                <div style={{ fontSize: 19, fontWeight: 600, color: locked ? "#B91C1C" : "#0F6C3A", marginTop: 2 }}>
                  {locked ? "Jangan Terburu Entry di Awal Pekan" : "Menunggu Konfirmasi Market Buka"}
                </div>
              </div>
              <div
                style={{
                  padding: "12px 24px",
                  borderRadius: 999,
                  background: locked
                    ? "linear-gradient(160deg, #EF4444, #B91C1C)"
                    : "linear-gradient(160deg, #1B9150, #0E6937)",
                  color: "#FFFFFF",
                  fontSize: 20,
                  fontWeight: 800,
                  boxShadow: locked ? "0 8px 18px rgba(185,28,28,0.28)" : "0 8px 18px rgba(14,105,55,0.24)",
                  transform: `translateX(${knobX}px)`,
                }}
              >
                {locked ? "TERTAHAN" : "OPEN"}
              </div>
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 2 (4.67–10.10s): MACRO 5-DAY LIQUIDITY MATRIX + STOP LOSS TRAP       */
/* -------------------------------------------------------------------------- */
export const D11B: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const shell = anticipationPop(frame, 0, 4, 11, 6);
  // "nyapu stop loss" hits around 9360ms (local frame ~141)
  const trapStrike = anticipationStrike(frame, 128, 6, 8, 8);
  const rabuPop = 1 + (trapStrike < 0 ? trapStrike * 0.16 : Math.max(0, trapStrike) * 0.06);

  const days = [
    { day: "SEN", num: "21", pct: 82, tag: "82%", tone: "mint" as const, delay: 4 },
    { day: "SEL", num: "22", pct: 55, tag: "55%", tone: "neutral" as const, delay: 8 },
    { day: "RAB", num: "23", pct: 22, tag: "BOM!", tone: "rose" as const, delay: 12 },
    { day: "KAM", num: "24", pct: 0, tag: "TUTUP", tone: "off" as const, delay: 16 },
    { day: "JUM", num: "25", pct: 0, tag: "NATAL", tone: "off" as const, delay: 20 },
  ];

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.97, x: -24, curve: "expoOut" },
        { frame: 18, zoom: 1.0, x: 0, curve: "appleFluid" },
        { frame: 120, zoom: 1.02, y: 0, curve: "appleFluid" },
        { frame: 128, zoom: 0.985, y: 10, curve: "quintOut" },
        { frame: 140, zoom: 1.06, y: 0, curve: "backSoft" },
      ]}
    >
      <div style={centeredStageStyle}>
        <DepthLayer depth={1.0} style={{ width: "100%", display: "flex", justifyContent: "center" }}>
          <div
            style={{
              ...crystalShell,
              width: 936,
              padding: 34,
              opacity: shell.opacity,
              transform: `translateY(${shell.y}px) scaleX(${shell.scaleX}) scaleY(${shell.scaleY})`,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
              <div>
                <div style={{ fontSize: 30, fontWeight: 800, color: "#111815" }}>Kalender Pekan Natal</div>
                <div style={{ fontSize: 19, fontWeight: 600, color: "#5D6D65", marginTop: 2 }}>
                  21 – 25 Desember • 3 Hari Efektif
                </div>
              </div>
              <VoSyncedReveal triggerMs={8480} sceneStartMs={sceneStartMs} direction="scale" curve="backSoft">
                <div
                  style={{
                    padding: "10px 20px",
                    borderRadius: 999,
                    background: "#FAC0C5",
                    color: "#991B1B",
                    fontSize: 18,
                    fontWeight: 800,
                    letterSpacing: 0.5,
                  }}
                >
                  STOP LOSS TRAP
                </div>
              </VoSyncedReveal>
            </div>

            {/* 5-Day Cards with Anticipation Pop & Live Liquidity Bars */}
            <div style={{ ...crystalWell, padding: 14, display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12, marginBottom: 20 }}>
              {days.map((d) => {
                const dp = anticipationPop(frame, d.delay, 4, 9, 5);
                const barFill = d.pct * easeStep(frame, d.delay + 12, d.delay + 34, "quintOut");
                const isRabu = d.day === "RAB";
                const cardStyle =
                  d.tone === "rose"
                    ? tileRose
                    : d.tone === "off"
                      ? { ...tileNeutral, background: "#E9EFEC", opacity: 0.58 }
                      : tileNeutral;

                return (
                  <div
                    key={d.day}
                    style={{
                      ...cardStyle,
                      padding: "18px 10px",
                      textAlign: "center",
                      opacity: d.tone === "off" ? dp.opacity * 0.58 : dp.opacity,
                      transform: `translateY(${dp.y}px) scaleX(${dp.scaleX * (isRabu ? rabuPop : 1)}) scaleY(${dp.scaleY * (isRabu ? rabuPop : 1)})`,
                      boxShadow: isRabu && trapStrike > 0.2 ? "0 16px 34px rgba(185,28,28,0.20)" : cardStyle.boxShadow,
                    }}
                  >
                    <div style={{ fontSize: 17, fontWeight: 800, color: d.tone === "rose" ? "#B91C1C" : "#6D7C74" }}>{d.day}</div>
                    <div style={{ fontSize: 36, fontWeight: 800, color: d.tone === "off" ? "#64756D" : "#111815", lineHeight: 1.15, marginTop: 4 }}>
                      {d.num}
                    </div>
                    {d.pct > 0 ? (
                      <>
                        <div
                          style={{
                            height: 9,
                            borderRadius: 99,
                            background: d.tone === "rose" ? "#F8CFD4" : "#D7EFE1",
                            margin: "12px 8px 6px",
                            overflow: "hidden",
                          }}
                        >
                          <div
                            style={{
                              width: `${barFill}%`,
                              height: "100%",
                              borderRadius: 99,
                              background: d.tone === "rose" ? "#DC2626" : "#16A34A",
                            }}
                          />
                        </div>
                        <div style={{ fontSize: 16, fontWeight: 800, color: d.tone === "rose" ? "#B91C1C" : "#0F6C3A" }}>
                          {d.tag}
                        </div>
                      </>
                    ) : (
                      <div style={{ fontSize: 16, fontWeight: 800, color: "#991B1B", marginTop: 18 }}>{d.tag}</div>
                    )}
                  </div>
                );
              })}
            </div>

            <VoSyncedReveal triggerMs={8300} sceneStartMs={sceneStartMs} direction="scale" curve="backSoft">
              <div style={{ ...tileRose, padding: "18px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 22, fontWeight: 800, color: "#111815" }}>Minggu Terlihat Sepi → Risiko Paling Brutal</span>
                <span style={{ fontSize: 21, fontWeight: 800, color: "#B91C1C" }}>SL SWEEP</span>
              </div>
            </VoSyncedReveal>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3 (10.10–22.73s): HEAD FAKE STAMP + ORDERBOOK THINNING               */
/* -------------------------------------------------------------------------- */
export const D11C: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const shell = anticipationPop(frame, 0, 5, 11, 6);
  // "Salah besar!" at 15260ms -> local frame ~155
  const stampHit = anticipationStrike(frame, 154, 6, 6, 8);
  const showStamp = frame >= 152;
  const shakeX = frame >= 155 && frame <= 165 ? Math.sin((frame - 155) * 2.4) * 9 : 0;

  // Liquidity draining at "tarik likuiditas... orderbook menipis" (19240ms..22600ms -> local f274..375)
  const drainWindup = interpolate(frame, [264, 274], [0, 8], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const drainT = easeStep(frame, 274, 345, "expoOut");
  const askW = Math.round(90 + drainWindup * (1 - drainT) - 70 * drainT);
  const bidW = Math.round(88 + drainWindup * (1 - drainT) - 70 * drainT);
  const spreadW = Math.round(18 - drainWindup * 0.5 * (1 - drainT) + 64 * drainT);
  const depthPct = Math.round(100 - 82 * drainT);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.96, y: 18, curve: "expoOut" },
        { frame: 18, zoom: 1.0, y: 0, curve: "appleFluid" },
        { frame: 146, zoom: 1.01, rotate: 0, curve: "appleFluid" },
        { frame: 153, zoom: 0.965, rotate: 1.6, curve: "quintOut" },
        { frame: 162, zoom: 1.07, rotate: -0.8, curve: "backSoft" },
        { frame: 195, zoom: 1.02, rotate: 0, curve: "appleFluid" },
        { frame: 274, zoom: 1.04, y: -6, curve: "appleFluid" },
      ]}
    >
      <div style={centeredStageStyle}>
        <DepthLayer depth={1.0} style={{ width: "100%", display: "flex", justifyContent: "center" }}>
          <div
            style={{
              ...crystalShell,
              width: 936,
              padding: 34,
              opacity: shell.opacity,
              transform: `translate(${shakeX}px, ${shell.y}px) scaleX(${shell.scaleX}) scaleY(${shell.scaleY})`,
            }}
          >
            {/* Struck Assumption + Stamp */}
            <div style={{ position: "relative", marginBottom: 24 }}>
              <div style={{ ...tileNeutral, padding: "18px 24px", opacity: showStamp ? 0.58 : 1 }}>
                <span
                  style={{
                    fontSize: 24,
                    fontWeight: 800,
                    color: showStamp ? "#6A7770" : "#111815",
                    textDecoration: showStamp ? "line-through" : "none",
                    textDecorationColor: "#DC2626",
                    textDecorationThickness: 4,
                  }}
                >
                  Pekan Natal = Gerak Kalem &amp; Pasang Lot Gede
                </span>
              </div>
              {showStamp && (
                <div
                  style={{
                    position: "absolute",
                    right: -8,
                    top: -16,
                    transform: `rotate(-6deg) scale(${interpolate(stampHit, [-0.22, 0, 1, 1.12], [1.45, 1.35, 1, 0.94])})`,
                    background: "linear-gradient(160deg, #EF4444, #B91C1C)",
                    color: "#FFFFFF",
                    fontSize: 22,
                    fontWeight: 800,
                    padding: "10px 22px",
                    borderRadius: 14,
                    boxShadow: "0 12px 26px rgba(185,28,28,0.34)",
                  }}
                >
                  SALAH BESAR!
                </div>
              )}
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <span style={{ fontSize: 24, fontWeight: 800, color: "#111815" }}>KEDALAMAN ORDERBOOK XAU/USD</span>
              <div
                style={{
                  padding: "9px 20px",
                  borderRadius: 999,
                  background: depthPct < 45 ? "#FAC0C5" : "#A7E7C2",
                  color: depthPct < 45 ? "#991B1B" : "#0E5A31",
                  fontSize: 20,
                  fontWeight: 800,
                }}
              >
                SISA {depthPct}%
              </div>
            </div>

            <div style={{ ...crystalWell, padding: 20, display: "flex", flexDirection: "column", gap: 16, marginBottom: 16 }}>
              {[
                { label: "ASK WALL", pct: askW, color: "#DC2626", track: "rgba(185,28,28,0.12)", val: `${askW}%` },
                { label: "SPREAD GAP", pct: spreadW, color: "#EF4444", track: "rgba(185,28,28,0.12)", val: spreadW > 50 ? "LEBAR" : "NORMAL" },
                { label: "BID BASE", pct: bidW, color: "#16A34A", track: "rgba(15,108,58,0.12)", val: `${bidW}%` },
              ].map((row) => (
                <div key={row.label} style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <span style={{ width: 148, fontSize: 19, fontWeight: 800, color: "#5C6C64" }}>{row.label}</span>
                  <div style={{ flex: 1, height: 22, borderRadius: 99, background: row.track, overflow: "hidden" }}>
                    <div style={{ width: `${Math.min(100, Math.max(8, row.pct))}%`, height: "100%", background: row.color, borderRadius: 99 }} />
                  </div>
                  <span style={{ width: 84, fontSize: 20, fontWeight: 800, color: row.color, textAlign: "right" }}>{row.val}</span>
                </div>
              ))}
            </div>

            <VoSyncedReveal triggerMs={18660} sceneStartMs={sceneStartMs} direction="up" curve="expoOut">
              <div style={{ fontSize: 21, fontWeight: 700, color: "#B91C1C", textAlign: "center" }}>
                Bank Besar Tarik Likuiditas Jelang Libur 24–25 Des
              </div>
            </VoSyncedReveal>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 4 (22.73–32.90s): TWIN 3D COLLISION CARDS (GDP 4,3% + CORE PCE 0,2%) */
/* -------------------------------------------------------------------------- */
export const D11D: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  // Header pill pops first
  const hdr = anticipationPop(frame, 4, 4, 10, 6);
  // GDP pops at "GDP AS 4,3 persen" (~26040ms -> local f99) or slightly before as setup, strikes at f99
  const gdpPop = anticipationPop(frame, 30, 5, 11, 7);
  const pcePop = anticipationPop(frame, 55, 5, 11, 7);
  // Collision pull-apart -> slam together at "ditumpuk rilis bersamaan!" (31380ms -> local f259)
  const collide = anticipationStrike(frame, 258, 6, 7, 8);
  const pullX = interpolate(collide, [-0.22, 0, 1, 1.12], [-18, 0, 8, 6]);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.96, y: 16, curve: "expoOut" },
        { frame: 20, zoom: 1.0, y: 0, curve: "appleFluid" },
        { frame: 250, zoom: 1.0, curve: "appleFluid" },
        { frame: 257, zoom: 0.97, curve: "quintOut" },
        { frame: 266, zoom: 1.055, curve: "backSoft" },
      ]}
    >
      <div style={{ ...centeredStageStyle, gap: 22, perspective: 1100 }}>
        <DepthLayer depth={0.9}>
          <div
            style={{
              ...pillPorcelain,
              padding: "14px 28px",
              display: "inline-flex",
              alignItems: "center",
              gap: 14,
              opacity: hdr.opacity,
              transform: `translateY(${hdr.y}px) scaleX(${hdr.scaleX}) scaleY(${hdr.scaleY})`,
            }}
          >
            <span style={{ width: 14, height: 14, borderRadius: "50%", background: "#DC2626" }} />
            <span style={{ fontSize: 22, fontWeight: 800, color: "#111815" }}>RABU, 23 DESEMBER • 20:30 WIB</span>
            <span style={{ padding: "4px 14px", borderRadius: 999, background: "#FAC0C5", color: "#991B1B", fontSize: 17, fontWeight: 800 }}>
              2× RILIS
            </span>
          </div>
        </DepthLayer>

        {/* Symmetric Twin Tilted 3D Cards (No Boxy Outer Shell!) */}
        <DepthLayer depth={1.05} style={{ width: 936, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
          <div
            style={{
              ...tileRose,
              padding: "30px 28px",
              opacity: gdpPop.opacity,
              transform: `translate(${pullX}px, ${gdpPop.y}px) rotate(-1.8deg) scaleX(${gdpPop.scaleX}) scaleY(${gdpPop.scaleY})`,
              boxShadow: "0 24px 48px rgba(185,28,28,0.12), inset 0 3px 4px rgba(255,255,255,0.95)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 21, fontWeight: 800, color: "#B91C1C" }}>US FINAL GDP</span>
              <span style={{ padding: "4px 14px", borderRadius: 999, background: "#FAC0C5", color: "#991B1B", fontSize: 16, fontWeight: 800 }}>HIGH</span>
            </div>
            <div style={{ fontSize: 66, fontWeight: 800, color: "#111815", lineHeight: 1.08, margin: "16px 0 8px" }}>
              4,3%
            </div>
            <div style={{ fontSize: 20, fontWeight: 700, color: "#5F6E66", marginBottom: 16 }}>Pertumbuhan Q3 AS</div>
            <div style={{ height: 10, borderRadius: 99, background: "#F8CFD4", overflow: "hidden" }}>
              <div style={{ width: `${86 * easeStep(frame, 85, 118, "expoOut")}%`, height: "100%", background: "#DC2626", borderRadius: 99 }} />
            </div>
          </div>

          <div
            style={{
              ...tileMint,
              padding: "30px 28px",
              opacity: pcePop.opacity,
              transform: `translate(${-pullX}px, ${pcePop.y}px) rotate(1.8deg) scaleX(${pcePop.scaleX}) scaleY(${pcePop.scaleY})`,
              boxShadow: "0 24px 48px rgba(15,108,58,0.12), inset 0 3px 4px rgba(255,255,255,0.95)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 21, fontWeight: 800, color: "#0F6C3A" }}>CORE PCE AS</span>
              <span style={{ padding: "4px 14px", borderRadius: 999, background: "#A7E7C2", color: "#0E5A31", fontSize: 16, fontWeight: 800 }}>HIGH</span>
            </div>
            <div style={{ fontSize: 66, fontWeight: 800, color: "#111815", lineHeight: 1.08, margin: "16px 0 8px" }}>
              0,2%
            </div>
            <div style={{ fontSize: 20, fontWeight: 700, color: "#5F6E66", marginBottom: 16 }}>Inflasi Inti Bulanan</div>
            <div style={{ height: 10, borderRadius: 99, background: "#C5F0D8", overflow: "hidden" }}>
              <div style={{ width: `${62 * easeStep(frame, 155, 190, "expoOut")}%`, height: "100%", background: "#16A34A", borderRadius: 99 }} />
            </div>
          </div>
        </DepthLayer>

        <VoSyncedReveal triggerMs={31380} sceneStartMs={sceneStartMs} direction="scale" curve="backSoft">
          <div style={{ ...tileNeutral, width: 936, padding: "20px 28px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 23, fontWeight: 800, color: "#111815" }}>Dua Data Raksasa Ditumpuk Bersamaan</span>
            <span style={{ fontSize: 22, fontWeight: 800, color: "#0F6C3A" }}>SERENTAK</span>
          </div>
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 5 (32.90–37.63s): DUAL-COLUMN PRESSURE CHAMBER                       */
/* -------------------------------------------------------------------------- */
export const D11E: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const shell = anticipationPop(frame, 0, 4, 11, 6);

  // Left volume dips: slight swell 54->62% before plunging to 18% around "volume tipis" (33520ms -> f19)
  const volWind = interpolate(frame, [10, 18, 42], [58, 66, 18], { easing: easeCurve("expoOut"), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // Right data surge: dips down 26->18% before rocketing to 92% at "ledakan data besar" (34620ms -> f52)
  const dataSurge = interpolate(frame, [38, 48, 72], [28, 18, 92], { easing: easeCurve("backSoft"), extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.96, y: 16, curve: "expoOut" },
        { frame: 16, zoom: 1.0, y: 0, curve: "appleFluid" },
        { frame: 46, zoom: 0.985, curve: "quintOut" },
        { frame: 60, zoom: 1.05, curve: "backSoft" },
      ]}
    >
      <div style={centeredStageStyle}>
        <DepthLayer depth={1.0} style={{ width: "100%", display: "flex", justifyContent: "center" }}>
          <div
            style={{
              ...crystalShell,
              width: 936,
              padding: 34,
              opacity: shell.opacity,
              transform: `translateY(${shell.y}px) scaleX(${shell.scaleX}) scaleY(${shell.scaleY})`,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <span style={{ fontSize: 28, fontWeight: 800, color: "#111815" }}>Ketimpangan Pasar Pekan Ini</span>
              <span style={{ padding: "8px 20px", borderRadius: 999, background: "#FAC0C5", color: "#991B1B", fontSize: 18, fontWeight: 800 }}>
                EKSTREM
              </span>
            </div>

            <div style={{ ...crystalWell, padding: 18, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, marginBottom: 18 }}>
              {/* Left column: Volume Tipis */}
              <div style={{ ...tileNeutral, padding: "24px 20px", display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div style={{ fontSize: 20, fontWeight: 800, color: "#64756D", marginBottom: 14 }}>VOLUME PASAR</div>
                <div
                  style={{
                    width: 86,
                    height: 176,
                    borderRadius: 24,
                    background: "#E6EFEA",
                    boxShadow: "inset 0 3px 8px rgba(17,45,32,0.12)",
                    padding: 7,
                    display: "flex",
                    alignItems: "flex-end",
                  }}
                >
                  <div
                    style={{
                      width: "100%",
                      height: `${volWind}%`,
                      borderRadius: 18,
                      background: "linear-gradient(180deg, #4ADE80, #16A34A)",
                    }}
                  />
                </div>
                <div style={{ fontSize: 34, fontWeight: 800, color: "#111815", marginTop: 14 }}>TIPIS</div>
                <div style={{ fontSize: 18, fontWeight: 700, color: "#64756D" }}>{Math.round(volWind)}% Kedalaman</div>
              </div>

              {/* Right column: Ledakan Data */}
              <div style={{ ...tileRose, padding: "24px 20px", display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div style={{ fontSize: 20, fontWeight: 800, color: "#B91C1C", marginBottom: 14 }}>LEDAKAN DATA</div>
                <div
                  style={{
                    width: 86,
                    height: 176,
                    borderRadius: 24,
                    background: "#FAD8DC",
                    boxShadow: "inset 0 3px 8px rgba(185,28,28,0.14)",
                    padding: 7,
                    display: "flex",
                    alignItems: "flex-end",
                  }}
                >
                  <div
                    style={{
                      width: "100%",
                      height: `${dataSurge}%`,
                      borderRadius: 18,
                      background: "linear-gradient(180deg, #F87171, #DC2626)",
                    }}
                  />
                </div>
                <div style={{ fontSize: 34, fontWeight: 800, color: "#B91C1C", marginTop: 14 }}>2× BESAR</div>
                <div style={{ fontSize: 18, fontWeight: 700, color: "#991B1B" }}>GDP + PCE Serentak</div>
              </div>
            </div>

            <VoSyncedReveal triggerMs={36120} sceneStartMs={sceneStartMs} direction="scale" curve="backSoft">
              <div style={{ ...tileRose, padding: "18px 20px", textAlign: "center", fontSize: 22, fontWeight: 800, color: "#991B1B" }}>
                Volume Tipis + Data Besar = Rawan Lonjakan Liar
              </div>
            </VoSyncedReveal>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 6 (37.63–49.40s): OHLC WHIPSAW CANDLE + TWIN REACTION GATES          */
/* -------------------------------------------------------------------------- */
export const D11F: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const topGate = anticipationPop(frame, 8, 4, 10, 6);
  const chartBox = anticipationPop(frame, 2, 4, 10, 6);
  const botGate = anticipationPop(frame, 12, 4, 10, 6);

  // Wick anticipation: squashes to center around f44..50, shoots upper/lower wicks at "nyapu atas bawah" (40300ms -> f80..108)
  const wickSpread = interpolate(frame, [42, 50, 74, 98], [0.18, 0.05, 1.06, 1], {
    easing: easeCurve("expoOut"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const followCandles = easeStep(frame, 106, 145, "appleFluid");

  // Highlight lower 3.644 at 45160ms (local f226) and upper 3.690 at 47380ms (local f292)
  const botFocus = anticipationStrike(frame, 226, 5, 8, 8);
  const topFocus = anticipationStrike(frame, 292, 5, 8, 8);
  const topY = 128 - (128 - 24) * wickSpread;
  const botY = 128 + (242 - 128) * wickSpread;

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.96, y: 14, curve: "expoOut" },
        { frame: 18, zoom: 1.0, y: 0, curve: "appleFluid" },
        { frame: 46, zoom: 0.985, curve: "quintOut" },
        { frame: 66, zoom: 1.045, curve: "backSoft" },
        { frame: 222, zoom: 1.02, y: 12, curve: "appleFluid" },
        { frame: 288, zoom: 1.03, y: -12, curve: "appleFluid" },
      ]}
    >
      <div style={{ ...centeredStageStyle, gap: 18 }}>
        {/* Upper Mint Gate: Tembus 3.690 */}
        <DepthLayer depth={1.0} style={{ width: 936 }}>
          <div
            style={{
              ...tileMint,
              padding: "20px 28px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              opacity: topGate.opacity,
              transform: `translateY(${topGate.y}px) scaleX(${topGate.scaleX * (1 + Math.max(0, topFocus) * 0.035)}) scaleY(${topGate.scaleY * (1 + Math.max(0, topFocus) * 0.035)})`,
              boxShadow: topFocus > 0.2 ? "0 16px 36px rgba(15,108,58,0.18)" : tileMint.boxShadow,
            }}
          >
            <div>
              <div style={{ fontSize: 18, fontWeight: 800, color: "#0F6C3A", letterSpacing: 0.4 }}>KONFIRMASI ATAS</div>
              <div style={{ fontSize: 23, fontWeight: 700, color: "#2D4237" }}>Tembus Resisten Kunci</div>
            </div>
            <span style={{ fontSize: 42, fontWeight: 800, color: "#0F6C3A" }}>3.690 ↑</span>
          </div>
        </DepthLayer>

        {/* Center OHLC Candlestick Terminal */}
        <DepthLayer depth={1.02} style={{ width: 936 }}>
          <div
            style={{
              ...crystalShell,
              padding: "22px 26px",
              opacity: chartBox.opacity,
              transform: `translateY(${chartBox.y}px) scaleX(${chartBox.scaleX}) scaleY(${chartBox.scaleY})`,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <span style={{ fontSize: 22, fontWeight: 800, color: "#111815" }}>XAU/USD • JARUM RILIS</span>
              <VoSyncedReveal triggerMs={42740} sceneStartMs={sceneStartMs} direction="scale" curve="backSoft">
                <span style={{ padding: "6px 16px", borderRadius: 999, background: "#FAC0C5", color: "#991B1B", fontSize: 17, fontWeight: 800 }}>
                  HINDARI ENTRY PAS RILIS
                </span>
              </VoSyncedReveal>
            </div>

            <div style={{ ...crystalWell, padding: "14px 16px" }}>
              <svg viewBox="0 0 820 264" width="100%" height="264" style={{ display: "block" }}>
                <line x1="20" y1="36" x2="690" y2="36" stroke="#16A34A" strokeDasharray="8 8" strokeWidth="2.5" opacity="0.55" />
                <line x1="20" y1="226" x2="690" y2="226" stroke="#DC2626" strokeDasharray="8 8" strokeWidth="2.5" opacity="0.55" />
                <text x="708" y="44" fontSize="24" fontWeight="800" fill="#0F6C3A">3.690</text>
                <text x="708" y="138" fontSize="22" fontWeight="700" fill="#64756D">3.665</text>
                <text x="708" y="234" fontSize="24" fontWeight="800" fill="#B91C1C">3.644</text>

                {/* Pre-release calm candles */}
                {[
                  { x: 64, y1: 112, y2: 176, by: 126, bh: 34, c: "#16A34A" },
                  { x: 140, y1: 100, y2: 164, by: 112, bh: 34, c: "#16A34A" },
                  { x: 216, y1: 110, y2: 172, by: 122, bh: 30, c: "#DC2626" },
                ].map((k) => (
                  <g key={k.x}>
                    <line x1={k.x} y1={k.y1} x2={k.x} y2={k.y2} stroke={k.c} strokeWidth="5" />
                    <rect x={k.x - 16} y={k.by} width="32" height={k.bh} rx="5" fill={k.c} />
                  </g>
                ))}

                {/* Giant Whipsaw Spike Candle with Anticipation Squash -> Shoot */}
                <g>
                  <line x1="336" y1={topY} x2="336" y2={botY} stroke="#DC2626" strokeWidth="7" strokeLinecap="round" />
                  <rect x="316" y="114" width="40" height="32" rx="6" fill="#DC2626" />
                  {wickSpread > 0.65 && (
                    <>
                      <circle cx="336" cy={topY} r="10" fill="#DC2626" />
                      <circle cx="336" cy={botY} r="10" fill="#DC2626" />
                      <rect x="86" y="6" width="218" height="36" rx="10" fill="#FAC0C5" />
                      <text x="104" y="31" fontSize="20" fontWeight="800" fill="#991B1B">SAPU SL ATAS</text>
                      <rect x="64" y="220" width="240" height="36" rx="10" fill="#FAC0C5" />
                      <text x="82" y="245" fontSize="20" fontWeight="800" fill="#991B1B">SAPU SL BAWAH</text>
                    </>
                  )}
                </g>

                {/* Post-release calm recovery candles */}
                {[
                  { x: 468, y1: 108, y2: 170, by: 120, bh: 32, c: "#16A34A" },
                  { x: 552, y1: 72, y2: 138, by: 84, bh: 36, c: "#16A34A" },
                  { x: 636, y1: 48, y2: 112, by: 60, bh: 34, c: "#16A34A" },
                ].map((k, idx) => {
                  const op = interpolate(followCandles, [idx * 0.25, idx * 0.25 + 0.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
                  return (
                    <g key={k.x} opacity={op}>
                      <line x1={k.x} y1={k.y1} x2={k.x} y2={k.y2} stroke={k.c} strokeWidth="5" />
                      <rect x={k.x - 16} y={k.by} width="32" height={k.bh} rx="5" fill={k.c} />
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
        </DepthLayer>

        {/* Lower Rose Gate: Support 3.644 */}
        <DepthLayer depth={1.0} style={{ width: 936 }}>
          <div
            style={{
              ...tileRose,
              padding: "20px 28px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              opacity: botGate.opacity,
              transform: `translateY(${botGate.y}px) scaleX(${botGate.scaleX * (1 + Math.max(0, botFocus) * 0.035)}) scaleY(${botGate.scaleY * (1 + Math.max(0, botFocus) * 0.035)})`,
              boxShadow: botFocus > 0.2 ? "0 16px 36px rgba(185,28,28,0.18)" : tileRose.boxShadow,
            }}
          >
            <div>
              <div style={{ fontSize: 18, fontWeight: 800, color: "#B91C1C", letterSpacing: 0.4 }}>REAKSI BAWAH</div>
              <div style={{ fontSize: 23, fontWeight: 700, color: "#5A383C" }}>Pantau Support Kunci</div>
            </div>
            <span style={{ fontSize: 42, fontWeight: 800, color: "#B91C1C" }}>3.644 ↓</span>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 7 (49.40–54.50s): ALERT CONSOLE CTA (NO PFP, ANTICIPATION CURSOR)    */
/* -------------------------------------------------------------------------- */
export const D11G: React.FC = () => {
  const frame = useCurrentFrame();
  const card = anticipationPop(frame, 0, 5, 11, 6);

  // Cursor glides in (f16..48), anticipates pulling back/up slightly (f48..54), presses button cleanly at f58 ("sekarang")
  const glide = easeStep(frame, 14, 48, "expoOut");
  const pressAnticipation = anticipationStrike(frame, 58, 6, 6, 8);
  const followed = frame >= 60;
  const cursorX = (1 - glide) * 210 + (pressAnticipation < 0 ? -pressAnticipation * 24 : 0);
  const cursorY = (1 - glide) * 140 + (pressAnticipation < 0 ? pressAnticipation * 26 : 0);
  const cursorScale = followed ? 1 : 1 - Math.max(0, pressAnticipation) * 0.14;
  const btnScale = followed ? 1 + Math.max(0, 1 - pressAnticipation) * 0.04 : 1 + Math.min(0, pressAnticipation) * 0.08;
  const bellSwing = followed && frame < 96 ? Math.sin((frame - 60) * 0.7) * 12 * Math.max(0, 1 - (frame - 60) / 36) : 0;

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.96, y: 16, curve: "expoOut" },
        { frame: 18, zoom: 1.0, y: 0, curve: "appleFluid" },
        { frame: 52, zoom: 0.99, curve: "quintOut" },
        { frame: 64, zoom: 1.04, curve: "backSoft" },
      ]}
    >
      <div style={centeredStageStyle}>
        <DepthLayer depth={1.0} style={{ width: "100%", display: "flex", justifyContent: "center" }}>
          <div
            style={{
              ...crystalShell,
              width: 920,
              padding: 36,
              opacity: card.opacity,
              transform: `translateY(${card.y}px) scaleX(${card.scaleX}) scaleY(${card.scaleY})`,
            }}
          >
            {/* Header without Avatar/PFP */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                <div style={{ ...appIconGreen, width: 76, height: 76, transform: `rotate(${bellSwing}deg)` }}>
                  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                  </svg>
                </div>
                <div>
                  <div style={{ fontSize: 32, fontWeight: 800, color: "#111815" }}>Dupoin Jakarta 2</div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: "#0F6C3A", marginTop: 2 }}>@dupoinjkt2 • Daily Brief</div>
                </div>
              </div>
              <div style={{ padding: "10px 22px", borderRadius: 999, background: "#A7E7C2", color: "#0E5A31", fontSize: 18, fontWeight: 800 }}>
                WATCHLIST
              </div>
            </div>

            {/* 3-Chip Level Watchlist Preview */}
            <div style={{ ...crystalWell, padding: 16, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 24 }}>
              {[
                { label: "SUPPORT", val: "3.644", color: "#B91C1C" },
                { label: "RABU 23", val: "GDP+PCE", color: "#111815" },
                { label: "BREAKOUT", val: "3.690", color: "#0F6C3A" },
              ].map((c) => (
                <div key={c.label} style={{ ...tileNeutral, padding: "16px 12px", textAlign: "center" }}>
                  <div style={{ fontSize: 17, fontWeight: 700, color: "#6D7C74" }}>{c.label}</div>
                  <div style={{ fontSize: 26, fontWeight: 800, color: c.color, marginTop: 4 }}>{c.val}</div>
                </div>
              ))}
            </div>

            {/* Interactive Follow Button + Anticipation Cursor */}
            <div
              style={{
                position: "relative",
                background: followed
                  ? "linear-gradient(160deg, #168649 0%, #0A532B 100%)"
                  : appIconGreen.background,
                color: "#FFFFFF",
                padding: "24px 30px",
                borderRadius: 999,
                fontSize: 28,
                fontWeight: 800,
                textAlign: "center",
                boxShadow: "0 16px 34px rgba(14,105,55,0.28), inset 0 2px 3px rgba(255,255,255,0.45)",
                transform: `scale(${btnScale})`,
              }}
            >
              {followed ? "Followed • Update Level Aktif ✓" : "Follow Sekarang"}

              {glide > 0.02 && (
                <svg
                  width="56"
                  height="56"
                  viewBox="0 0 24 24"
                  style={{
                    position: "absolute",
                    right: 48,
                    bottom: -24,
                    transform: `translate(${cursorX}px, ${cursorY}px) scale(${cursorScale})`,
                    opacity: glide,
                    filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.24))",
                    pointerEvents: "none",
                  }}
                >
                  <path d="M5 3l14 9-6 2-3 6z" fill="#FFFFFF" stroke="#0E261A" strokeWidth="1.8" />
                </svg>
              )}
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};
