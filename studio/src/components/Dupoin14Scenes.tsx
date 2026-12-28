import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { noise2D } from "@remotion/noise";
import { ShieldAlert, TrendingUp, AlertTriangle, CheckCircle2, XCircle, Crosshair, BadgeCheck, Bell, Layers, Target } from "lucide-react";
import { CameraParallaxBackdrop, CameraRig, DepthLayer, ExplodeSatellite } from "./CameraRig";
import { FrostedCard, VirtualCursor, VoSyncedReveal } from "./MotionPrimitives";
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
  return interpolate(frame, [start, Math.max(start + 1, end)], [0, 1], {
    easing: easeCurve(curve),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

function anticipationStrike(
  frame: number,
  triggerFrame: number,
  fps: number,
): number {
  const w = Math.round((5 / 30) * fps);
  const s = Math.round((7 / 30) * fps);
  const st = Math.round((8 / 30) * fps);
  return interpolate(
    frame,
    [triggerFrame - w, triggerFrame, triggerFrame + s, triggerFrame + s + st],
    [0, -0.2, 1.12, 1],
    {
      easing: easeCurve("expoOut"),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
}

/* Shared Tactile Porcelain + Pastel Glass Tokens (aligned with STYLE_THEME) */
const crystalShell: React.CSSProperties = {
  background:
    "linear-gradient(148deg, rgba(247, 253, 250, 0.96) 0%, rgba(226, 247, 236, 0.92) 58%, rgba(206, 241, 222, 0.93) 100%)",
  backdropFilter: "blur(24px) saturate(165%)",
  WebkitBackdropFilter: "blur(24px) saturate(165%)",
  borderRadius: 36,
  border: "2px solid rgba(255, 255, 255, 0.96)",
  boxShadow:
    "0 28px 64px rgba(17, 45, 32, 0.11), 0 8px 20px rgba(17, 45, 32, 0.05), inset 0 3px 5px rgba(255, 255, 255, 0.98)",
  position: "relative",
  overflow: "hidden",
};

const crystalWell: React.CSSProperties = {
  background: "rgba(226, 238, 231, 0.65)",
  borderRadius: 24,
  border: "1.5px solid rgba(255, 255, 255, 0.85)",
  boxShadow: "inset 0 2px 9px rgba(17, 45, 32, 0.065), 0 2px 0 rgba(255, 255, 255, 0.92)",
};

const tileNeutral: React.CSSProperties = {
  background: "linear-gradient(180deg, #FFFFFF 0%, #F7FBF9 100%)",
  borderRadius: 22,
  border: "1.5px solid rgba(17, 45, 32, 0.07)",
  boxShadow: "0 8px 20px rgba(17, 45, 32, 0.06), inset 0 2px 2px #FFFFFF",
};

const tileMint: React.CSSProperties = {
  background: "linear-gradient(180deg, #EAFBF1 0%, #D9F6E5 100%)",
  borderRadius: 22,
  border: "1.5px solid rgba(34, 197, 94, 0.30)",
  boxShadow: "0 10px 22px rgba(15, 108, 58, 0.09), inset 0 2px 2px rgba(255, 255, 255, 0.94)",
};

const tileRose: React.CSSProperties = {
  background: "linear-gradient(180deg, #FFF0F2 0%, #FDE0E3 100%)",
  borderRadius: 22,
  border: "1.5px solid rgba(220, 38, 38, 0.25)",
  boxShadow: "0 10px 22px rgba(185, 28, 28, 0.09), inset 0 2px 2px rgba(255, 255, 255, 0.94)",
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

const stageCenteredStyle: React.CSSProperties = {
  position: "absolute",
  top: 465,
  bottom: 320,
  left: 88,
  right: 88,
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  gap: 20,
};

type OhlcTuple = readonly [number, number, number, number];

/* -------------------------------------------------------------------------- */
/* SCENE 1 (0.0–8.5s): EXECUTION TERMINAL + VO-SYNCED SL HIT & REBOUND        */
/* -------------------------------------------------------------------------- */
const S1_CANDLES: readonly OhlcTuple[] = [
  [3674, 3678, 3668, 3670], [3670, 3673, 3664, 3666], [3666, 3669, 3660, 3662], // C2: BUY $3,662
  [3662, 3667, 3659, 3665], [3665, 3668, 3657, 3659], [3659, 3661, 3653, 3655],
  [3655, 3657, 3646, 3654], // C6: Wick pierces SL $3,648 -> $855 equity drop!
  [3654, 3664, 3652, 3663], [3663, 3672, 3661, 3670], [3670, 3678, 3668, 3676],
  [3676, 3680, 3672, 3674], [3674, 3686, 3673, 3684], [3684, 3692, 3682, 3690],
  [3690, 3696, 3688, 3694],
];

export const D14A: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);
  const candleEase = easeCurve("backSoft");

  // 2-beat chart reveal aligned to real VO:
  // Beat 1 (0.1s..2.8s): C0..C6 approach & pierce SL $3,648 ("tapi saldo terus kepotong")
  // Beat 2 (5.6s..8.2s): C7..C13 rocket up to $3,694 ("nyentuh SL dulu, baru balik kencang")
  const phase1 = easeStep(frame, sf(0.1), sf(2.7), "quintOut");
  const phase2 = easeStep(frame, sf(5.6), sf(8.1), "expoOut");
  const shown = phase1 * 7 + phase2 * 7;

  const slHitP = easeStep(frame, sf(2.35), sf(2.95), "backSoft");
  const reboundP = easeStep(frame, sf(6.4), sf(8.0), "expoOut");
  const slStrike = anticipationStrike(frame, sf(2.45), fps);

  const w = 800;
  const h = 360;
  const padL = 18;
  const padR = 96;
  const padT = 26;
  const padB = 40;
  const minP = 3642;
  const maxP = 3699;
  const py = (p: number) => padT + ((maxP - p) / (maxP - minP)) * (h - padT - padB);
  const slot = (w - padL - padR) / S1_CANDLES.length;
  const bodyW = slot * 0.62;

  const entryY = py(3662);
  const slY = py(3648);
  const tpY = py(3694);
  const buyX = padL + 2 * slot + slot / 2;
  const buyY = py(3669);
  const hitX = padL + 6 * slot + slot / 2;
  const hitY = py(3646);
  const topX = padL + 13 * slot + slot / 2;
  const topY = py(3694);

  const pulse = 0.5 + 0.5 * Math.sin((frame / fps) * 7.5);
  const equityVal = Math.round(
    interpolate(frame, [sf(2.2), sf(3.1)], [1000, 855], {
      easing: easeCurve("expoOut"),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );

  return (
    <CameraRig
      keyframes={[
        { ms: 0, zoom: 1.0, y: 0, curve: "expoOut" },
        { ms: 2400, zoom: 1.04, y: -12, rotateX: 1.3, curve: "appleFluid" },
        { ms: 6200, zoom: 1.08, y: 14, rotateX: 0, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={1.04} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
          <VoSyncedReveal triggerMs={0} focusEndMs={2200} direction="left">
            <div style={{ ...tileMint, padding: "22px 24px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <span style={{ fontSize: 17, fontWeight: 800, color: "#0E5A31" }}>ANALISIS ARAH</span>
                <CheckCircle2 size={24} color="#0F6C3A" />
              </div>
              <div style={{ fontSize: 38, fontWeight: 800, color: "#0F6C3A", lineHeight: 1.1 }}>BUY +320 PIPS</div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10, paddingTop: 8, borderTop: "1px solid rgba(15,108,58,0.16)" }}>
                <span style={{ fontSize: 16, fontWeight: 700, color: "#111815" }}>Entry $3,662</span>
                <span style={{ fontSize: 16, fontWeight: 800, color: "#0E5A31" }}>TP $3,694 ✓</span>
              </div>
            </div>
          </VoSyncedReveal>

          <VoSyncedReveal triggerMs={1980} direction="right">
            <div
              style={{
                ...tileRose,
                padding: "22px 24px",
                transform: `scale(${1 + Math.max(0, slStrike) * 0.045})`,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <span style={{ fontSize: 17, fontWeight: 800, color: "#991B1B" }}>HASIL AKUN RIIL</span>
                <XCircle size={24} color="#B91C1C" />
              </div>
              <div style={{ fontSize: 38, fontWeight: 800, color: "#B91C1C", fontVariantNumeric: "tabular-nums", lineHeight: 1.1 }}>
                ${equityVal} (-14,5%)
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10, paddingTop: 8, borderTop: "1px solid rgba(185,28,28,0.16)" }}>
                <span style={{ fontSize: 16, fontWeight: 700, color: "#111815" }}>SL $3,648</span>
                <span style={{ fontSize: 16, fontWeight: 800, color: "#B91C1C" }}>-$145 HIT</span>
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>

        <DepthLayer depth={0.99}>
          <FrostedCard width="100%" padding="22px 26px">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ ...appIconGreen, width: 48, height: 48 }}>
                  <TrendingUp size={24} color="#FFFFFF" />
                </div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 800, color: "#5B6B63" }}>XAU/USD • M15 EKSEKUSI ORDER</div>
                  <div style={{ fontSize: 32, fontWeight: 800, color: "#111815", lineHeight: 1.12 }}>
                    Sentuh SL → Baru Terbang
                  </div>
                </div>
              </div>
              <span
                style={{
                  padding: "8px 16px",
                  borderRadius: 999,
                  background: reboundP > 0.35 ? "#A7E7C2" : "#FAC0C5",
                  color: reboundP > 0.35 ? "#0E5A31" : "#991B1B",
                  fontSize: 17,
                  fontWeight: 800,
                }}
              >
                {reboundP > 0.35 ? "TARGET $3,694 ✓" : "KENA SL $3,648"}
              </span>
            </div>

            <div style={{ ...crystalWell, padding: 12, height: 420 }}>
              <svg viewBox={`0 0 ${w} ${h}`} width="100%" height="100%">
                {[3694, 3678, 3662, 3648].map((lvl) => (
                  <line key={lvl} x1={padL} y1={py(lvl)} x2={w - padR} y2={py(lvl)} stroke="rgba(17,45,32,0.08)" strokeWidth={1.5} />
                ))}

                <rect x={padL} y={tpY} width={w - padL - padR} height={entryY - tpY} fill="rgba(22,163,74,0.09)" />
                <rect x={padL} y={entryY} width={w - padL - padR} height={slY - entryY} fill="rgba(220,38,38,0.08)" />

                <line x1={padL} y1={tpY} x2={w - padR} y2={tpY} stroke="#15803D" strokeWidth={2} strokeDasharray="8 6" />
                <rect x={w - padR + 8} y={tpY - 14} width={84} height={28} rx={8} fill="#0F6C3A" />
                <text x={w - padR + 50} y={tpY + 5} textAnchor="middle" fill="#FFFFFF" fontSize={15} fontWeight={800}>$3,694</text>

                <line x1={padL} y1={entryY} x2={w - padR} y2={entryY} stroke="#475569" strokeWidth={2} strokeDasharray="5 5" />
                <rect x={w - padR + 8} y={entryY - 14} width={84} height={28} rx={8} fill="#334155" />
                <text x={w - padR + 50} y={entryY + 5} textAnchor="middle" fill="#FFFFFF" fontSize={15} fontWeight={800}>$3,662</text>

                <line x1={padL} y1={slY} x2={w - padR} y2={slY} stroke="#DC2626" strokeWidth={3} strokeDasharray="9 7" />
                <rect x={w - padR + 8} y={slY - 14} width={84} height={28} rx={8} fill="#DC2626" />
                <text x={w - padR + 50} y={slY + 5} textAnchor="middle" fill="#FFFFFF" fontSize={15} fontWeight={800}>$3,648</text>

                {/* Non-linear backSoft eased candles */}
                {S1_CANDLES.map(([o, hi, lo, cl], i) => {
                  const rawP = Math.max(0, Math.min(1, shown - i));
                  if (rawP <= 0.02) return null;
                  const localP = candleEase(rawP);
                  const bull = cl >= o;
                  const col = bull ? "#0F7A42" : "#DC2626";
                  const cx = padL + i * slot + slot / 2;
                  const x = cx - bodyW / 2;
                  const yHi = py(hi);
                  const yLo = py(lo);
                  const yTop = py(Math.max(o, cl));
                  const yBot = py(Math.min(o, cl));
                  const bh = Math.max(4, (yBot - yTop) * localP);
                  const midY = (yTop + yBot) / 2;
                  return (
                    <g key={i} opacity={Math.min(1, rawP * 1.6)}>
                      <line x1={cx} y1={midY + (yHi - midY) * localP} x2={cx} y2={midY + (yLo - midY) * localP} stroke={col} strokeWidth={i === 6 ? 4.5 : 3.5} strokeLinecap="round" />
                      <rect x={x} y={midY - bh / 2} width={bodyW} height={bh} rx={3.5} fill={col} />
                    </g>
                  );
                })}

                {/* BUY $3,662 pill directly anchored above Candle #2 */}
                {shown > 2.2 && (
                  <g opacity={Math.min(1, (shown - 2.2) * 1.8)}>
                    <rect x={buyX - 54} y={buyY - 40} width={108} height={26} rx={13} fill="#0F172A" />
                    <text x={buyX} y={buyY - 22} textAnchor="middle" fill="#6EE7B7" fontSize={13.5} fontWeight={800}>
                      BUY $3,662
                    </text>
                  </g>
                )}

                {slHitP > 0.05 && (
                  <g opacity={Math.min(1, slHitP)}>
                    <circle cx={hitX} cy={hitY} r={18 + pulse * 9} fill="rgba(220,38,38,0.22)" />
                    <circle cx={hitX} cy={hitY} r={8} fill="#DC2626" stroke="#FFFFFF" strokeWidth={3} />
                    <rect x={hitX - 110} y={hitY + 12} width={220} height={30} rx={15} fill="#B91C1C" />
                    <text x={hitX} y={hitY + 32} textAnchor="middle" fill="#FFFFFF" fontSize={14.5} fontWeight={800}>
                      SL $3,648 TERSENTUH!
                    </text>
                  </g>
                )}

                {reboundP > 0.25 && (
                  <g opacity={reboundP}>
                    <circle cx={topX} cy={topY} r={15 + pulse * 7} fill="rgba(22,163,74,0.28)" />
                    <circle cx={topX} cy={topY} r={7} fill="#0F6C3A" stroke="#FFFFFF" strokeWidth={2.5} />
                  </g>
                )}
              </svg>
            </div>
          </FrostedCard>
        </DepthLayer>

        <DepthLayer depth={1.06}>
          <VoSyncedReveal triggerMs={4340} direction="up">
            <div style={{ ...tileNeutral, padding: "18px 24px", display: "grid", gridTemplateColumns: "1fr 1px 1fr 1px 1fr", alignItems: "center", gap: 14 }}>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#64748B" }}>LOT • RISIKO</div>
                <div style={{ fontSize: 21, fontWeight: 800, color: "#111815" }}>0.50 Lot (-$145)</div>
              </div>
              <div style={{ height: 34, background: "rgba(15,23,42,0.12)" }} />
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#B91C1C" }}>TERKENA SWEEP</div>
                <div style={{ fontSize: 21, fontWeight: 800, color: "#B91C1C" }}>Kurang 20 Pips</div>
              </div>
              <div style={{ height: 34, background: "rgba(15,23,42,0.12)" }} />
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#0E5A31" }}>HASIL AKHIR</div>
                <div style={{ fontSize: 21, fontWeight: 800, color: "#0F6C3A" }}>Terbang +320 Pips</div>
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 2 (8.5–10.8s): DARK OBSIDIAN MYTH BUSTER + EXPLODING SATELLITES      */
/* -------------------------------------------------------------------------- */
export const D14B: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);
  // Stamp slams right on "curang" (9850ms -> 1.35s relative)
  const stampP = anticipationStrike(frame, sf(1.35), fps);
  const showStamp = frame >= sf(1.2);
  const slashP = easeStep(frame, sf(1.3), sf(1.65), "expoOut");

  return (
    <CameraRig
      keyframes={[
        { ms: 0, zoom: 0.96, rotateY: -2.2, curve: "expoOut" },
        { ms: 1200, zoom: 1.03, rotateY: 1.6, curve: "appleFluid" },
        { ms: 2200, zoom: 1.08, rotateY: 0, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop tint="rgba(220, 38, 38, 0.12)" />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={1.06} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
          <ExplodeSatellite triggerMs={8550} sceneStartMs={sceneStartMs} offsetX={-6} offsetY={-4}>
            <div style={{ ...tileRose, padding: "24px 22px", textAlign: "center" }}>
              <div style={{ fontSize: 17, fontWeight: 800, color: "#991B1B" }}>ASUMSI #1</div>
              <div style={{ fontSize: 27, fontWeight: 800, color: "#111815", marginTop: 6 }}>"Bandar Incer Akun"</div>
            </div>
          </ExplodeSatellite>

          <ExplodeSatellite triggerMs={8950} sceneStartMs={sceneStartMs} offsetX={6} offsetY={-4}>
            <div style={{ ...tileNeutral, padding: "24px 22px", textAlign: "center" }}>
              <div style={{ fontSize: 17, fontWeight: 800, color: "#64748B" }}>ASUMSI #2</div>
              <div style={{ fontSize: 27, fontWeight: 800, color: "#111815", marginTop: 6 }}>"Salah Broker"</div>
            </div>
          </ExplodeSatellite>
        </DepthLayer>

        <DepthLayer depth={1.0} style={{ position: "relative" }}>
          <FrostedCard variant="dark" width="100%" padding="40px 38px">
            <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 18 }}>
              <div style={{ width: 68, height: 68, borderRadius: 20, background: "rgba(239,68,68,0.20)", border: "2px solid rgba(248,113,113,0.48)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <ShieldAlert size={36} color="#FCA5A5" />
              </div>
              <div>
                <div style={{ fontSize: 19, fontWeight: 700, color: "#94A3B8", letterSpacing: 1 }}>ANGGAPAN UMUM TRADER</div>
                <div style={{ fontSize: 44, fontWeight: 800, color: "#FFFFFF", lineHeight: 1.12 }}>
                  Pasar Sengaja Curang?
                </div>
              </div>
            </div>
            <div style={{ fontSize: 25, color: "#E2E8F0", lineHeight: 1.45, marginBottom: 22 }}>
              Bukan market-nya yang ngincar akun kamu — melainkan ada <span style={{ color: "#6EE7B7", fontWeight: 800 }}>tumpukan order lawan</span> di area yang terlalu rapi.
            </div>
            <div style={{ display: "flex", gap: 14 }}>
              <div style={{ flex: 1, padding: "16px 18px", borderRadius: 16, background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.14)", position: "relative" }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: "#94A3B8" }}>YANG DIKIRA</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: "#FCA5A5", marginTop: 2, opacity: 1 - slashP * 0.35 }}>Dicurangi Pasar</div>
                {slashP > 0.05 && (
                  <div style={{ position: "absolute", left: 16, top: "62%", width: `${slashP * 74}%`, height: 3, borderRadius: 99, background: "#EF4444" }} />
                )}
              </div>
              <div style={{ flex: 1, padding: "16px 18px", borderRadius: 16, background: "rgba(16,185,129,0.16)", border: "1px solid rgba(52,211,153,0.34)" }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: "#A7F3D0" }}>KENYATAANNYA</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: "#FFFFFF", marginTop: 2 }}>Jemput Likuiditas</div>
              </div>
            </div>
          </FrostedCard>

          {showStamp && (
            <div
              style={{
                position: "absolute",
                right: 32,
                top: -22,
                padding: "12px 26px",
                borderRadius: 18,
                background: "linear-gradient(135deg, #DC2626 0%, #991B1B 100%)",
                color: "#FFFFFF",
                fontSize: 24,
                fontWeight: 800,
                letterSpacing: 1,
                border: "3px solid #FFFFFF",
                boxShadow: "0 18px 36px rgba(185,28,28,0.35)",
                transform: `rotate(5deg) scale(${0.7 + 0.3 * Math.max(0, stampP)})`,
              }}
            >
              MITOS! INI FAKTA ASLINYA
            </div>
          )}
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3 (10.8–24.1s): 2-PHASE VO-SYNCED LIQUIDITY SWEEP + 20-CANDLE OHLC   */
/* -------------------------------------------------------------------------- */
const SWEEP_CANDLES: readonly OhlcTuple[] = [
  [78, 86, 70, 72], [72, 75, 58, 60], [60, 64, 48, 52], [52, 62, 50, 60], [60, 67, 56, 65],
  [65, 68, 52, 54], [54, 57, 47, 50], [50, 58, 48, 56], [56, 63, 52, 58], [58, 60, 47, 49],
  [49, 53, 46, 51],
  [51, 52, 24, 48], // C11: Price pushed through support ("didorong tembus sebentar")
  [48, 56, 20, 54], // C12: Long sweep needle ("nyisain sumbu panjang")
  [54, 67, 52, 65], [65, 75, 61, 73], [73, 78, 64, 67], [67, 74, 63, 72],
  [72, 85, 70, 83], [83, 94, 80, 91], [91, 98, 87, 96], // ("lalu berbalik arah")
];

export const D14C: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);
  const candleEase = easeCurve("backSoft");

  // 10.8s sceneStartMs:
  // 0.2s..4.5s (11.0s..15.3s): C0..C10 build super clean 3-touch Support
  // 3.3s..6.2s (14.1s..17.0s): SL Liquidity Pool Heatmap surges ("numpukin stop loss")
  // 9.4s..13.0s (20.2s..23.8s): C11..C19 sweep & reverse ("tembus sebentar, nyisain sumbu, berbalik arah")
  const buildSupport = easeStep(frame, sf(0.2), sf(4.5), "quintOut");
  const heatP = easeStep(frame, sf(3.3), sf(6.2), "expoOut");
  const sweepBreak = easeStep(frame, sf(9.2), sf(12.9), "expoOut");
  const shownCount = buildSupport * 11 + sweepBreak * 9;

  const sweepFlash = easeStep(frame, sf(9.4), sf(10.6), "expoOut");
  const pulse = 0.5 + 0.5 * Math.sin((frame / fps) * 8);

  const w = 820;
  const h = 470;
  const padL = 20;
  const padR = 112;
  const padT = 28;
  const padB = 34;
  const py = (v: number) => padT + ((100 - v) / 82) * (h - padT - padB);
  const supY = py(47);
  const slot = (w - padL - padR) / SWEEP_CANDLES.length;
  const bodyW = slot * 0.68;

  const lastTipX = padL + 19 * slot + slot / 2;
  const lastTipY = py(96);

  return (
    <CameraRig
      keyframes={[
        { ms: 0, zoom: 0.98, y: 10, curve: "expoOut" },
        { ms: 4200, zoom: 1.03, y: 0, curve: "appleFluid" },
        { ms: 9600, zoom: 1.08, y: 18, rotateX: 1.4, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={1.03}>
          <div style={{ ...tileNeutral, padding: "20px 26px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ ...appIconGreen, width: 52, height: 52 }}>
                <Crosshair size={26} color="#FFFFFF" />
              </div>
              <div>
                <div style={{ fontSize: 17, fontWeight: 800, color: "#5B6B63" }}>LIKUIDITAS PASAR</div>
                <div style={{ fontSize: 34, fontWeight: 800, color: "#111815" }}>Anatomi Sapu Stop Loss</div>
              </div>
            </div>
            <span
              style={{
                padding: "9px 18px",
                borderRadius: 999,
                background: sweepFlash > 0.4 ? "#A7E7C2" : "#FAC0C5",
                color: sweepFlash > 0.4 ? "#0E5A31" : "#991B1B",
                fontSize: 18,
                fontWeight: 800,
              }}
            >
              {sweepFlash > 0.4 ? "SUMBU + BALIK ARAH" : "TUMPUKAN SL"}
            </span>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.99}>
          <div style={{ ...crystalShell, padding: "20px 22px" }}>
            <div style={{ ...crystalWell, padding: 12, height: 500 }}>
              <svg viewBox={`0 0 ${w} ${h}`} width="100%" height="100%">
                {/* Eased Red Stop-Loss Pool Heatmap */}
                <rect
                  x={padL}
                  y={supY + 4}
                  width={w - padL - padR}
                  height={py(19) - supY}
                  rx={10}
                  fill={`rgba(220, 38, 38, ${(0.16 * heatP).toFixed(3)})`}
                />

                {/* Pulsing Orderbook Liquidity Depth Bars right side below Support */}
                {heatP > 0.05 && [0, 1, 2, 3].map((row) => {
                  const barW = (36 + ((row * 19) % 44)) * heatP;
                  const by = supY + 18 + row * 24;
                  return (
                    <rect
                      key={row}
                      x={w - padR - barW - 6}
                      y={by}
                      width={barW}
                      height={14}
                      rx={4}
                      fill="rgba(220, 38, 38, 0.28)"
                    />
                  );
                })}

                <line x1={padL} y1={supY} x2={w - padR} y2={supY} stroke="#B91C1C" strokeWidth={3.5} strokeDasharray="10 8" />

                <text x={w - padR + 10} y={supY + 6} fill="#B91C1C" fontSize={19} fontWeight={800}>
                  SUPPORT
                </text>
                {heatP > 0.12 && (
                  <text x={padL + 16} y={py(26)} fill="#991B1B" fontSize={21} fontWeight={800} opacity={heatP}>
                    TUMPUKAN ORDER SL ({Math.round(heatP * 1420)} ORDER)
                  </text>
                )}

                {SWEEP_CANDLES.map(([o, hi, lo, cl], i) => {
                  const rawP = Math.max(0, Math.min(1, shownCount - i));
                  if (rawP <= 0.02) return null;
                  const localP = candleEase(rawP);
                  const bull = cl >= o;
                  const col = bull ? "#0F7A42" : "#DC2626";
                  const cx = padL + i * slot + slot / 2;
                  const x = cx - bodyW / 2;
                  const yHi = py(hi);
                  const yLo = py(lo);
                  const yTop = py(Math.max(o, cl));
                  const yBot = py(Math.min(o, cl));
                  const bh = Math.max(5, (yBot - yTop) * localP);
                  const midY = (yTop + yBot) / 2;
                  const isSweepCandle = i === 11 || i === 12;

                  return (
                    <g key={i} opacity={Math.min(1, rawP * 1.5)}>
                      {isSweepCandle && sweepFlash > 0.1 && (
                        <circle cx={cx} cy={yLo} r={16 + pulse * 9} fill="rgba(220,38,38,0.22)" />
                      )}
                      <line
                        x1={cx}
                        y1={midY + (yHi - midY) * localP}
                        x2={cx}
                        y2={midY + (yLo - midY) * localP}
                        stroke={col}
                        strokeWidth={isSweepCandle ? 5 : 3.8}
                        strokeLinecap="round"
                      />
                      <rect x={x} y={midY - bh / 2} width={bodyW} height={bh} rx={3.5} fill={col} />
                    </g>
                  );
                })}

                {sweepBreak > 0.9 && (
                  <g opacity={Math.min(1, (sweepBreak - 0.9) * 10)}>
                    <circle cx={lastTipX} cy={lastTipY} r={14 + pulse * 8} fill="rgba(22,163,74,0.26)" />
                    <circle cx={lastTipX} cy={lastTipY} r={7} fill="#0F6C3A" stroke="#FFFFFF" strokeWidth={2.5} />
                  </g>
                )}
              </svg>
            </div>
          </div>
        </DepthLayer>

        <DepthLayer depth={1.04} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
          <VoSyncedReveal triggerMs={11840} sceneStartMs={sceneStartMs} focusEndMs={14080} direction="up">
            <div style={{ ...tileNeutral, padding: "20px 18px" }}>
              <div style={{ fontSize: 16, fontWeight: 800, color: "#64748B" }}>TAHAP 1</div>
              <div style={{ fontSize: 23, fontWeight: 800, color: "#111815", marginTop: 4 }}>Support Rapi</div>
            </div>
          </VoSyncedReveal>

          <VoSyncedReveal triggerMs={14080} sceneStartMs={sceneStartMs} focusEndMs={20240} direction="up">
            <div style={{ ...tileRose, padding: "20px 18px" }}>
              <div style={{ fontSize: 16, fontWeight: 800, color: "#991B1B" }}>TAHAP 2</div>
              <div style={{ fontSize: 23, fontWeight: 800, color: "#B91C1C", marginTop: 4 }}>Disapu Order</div>
            </div>
          </VoSyncedReveal>

          <VoSyncedReveal triggerMs={20240} sceneStartMs={sceneStartMs} direction="up">
            <div style={{ ...tileMint, padding: "20px 18px" }}>
              <div style={{ fontSize: 16, fontWeight: 800, color: "#0E5A31" }}>TAHAP 3</div>
              <div style={{ fontSize: 23, fontWeight: 800, color: "#0F6C3A", marginTop: 4 }}>Sumbu + Balik!</div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 4 (24.1–33.0s): VO-SYNCED LOT VS SL RISK GAUGE + CURVED CURSOR CLICK */
/* -------------------------------------------------------------------------- */
export const D14D: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);
  const tSec = frame / Math.max(1, fps);

  // "Justru jebakan!" hits at 27080ms -> relative 2.98s! Cursor clicks DILEBARIN ASAL at 2.85s
  const clickFrame = sf(2.85);
  const modeWide = frame >= clickFrame;
  const gaugeRaw = interpolate(frame, [sf(2.75), sf(4.8)], [0.24, 0.92], {
    easing: easeCurve("backSoft"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Organic high-risk micro-tremor once red danger zone is reached (non-static living needle!)
  const dangerTremor = modeWide && frame > sf(4.6) ? noise2D("gauge-jit", tSec * 2.4, 0) * 0.015 : 0;
  const gaugeP = Math.max(0.18, Math.min(0.96, gaugeRaw + dangerTremor));
  const warnStrike = anticipationStrike(frame, sf(4.75), fps);

  const cx = 230;
  const cy = 232;
  const r = 176;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const activeDeg = 180 + 180 * gaugeP;
  const pt = (deg: number): [number, number] => [cx + r * Math.cos(toRad(deg)), cy + r * Math.sin(toRad(deg))];
  const [sx, sy] = pt(180);
  const [ex, ey] = pt(360);
  const [ax, ay] = pt(activeDeg);
  const nx = cx + (r - 28) * Math.cos(toRad(activeDeg));
  const ny = cy + (r - 28) * Math.sin(toRad(activeDeg));

  const riskUsd = Math.round(
    interpolate(gaugeRaw, [0.24, 0.92], [100, 400], {
      easing: easeCurve("expoOut"),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );

  return (
    <CameraRig
      keyframes={[
        { ms: 0, zoom: 0.96, y: 10, curve: "expoOut" },
        { ms: 2800, zoom: 1.03, y: 0, curve: "appleFluid" },
        { ms: 5800, zoom: 1.07, y: 8, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop tint="rgba(220, 38, 38, 0.14)" />
      {/* Put VirtualCursor directly inside stageCenteredStyle so (680, 42) clicks exact center of right toggle card */}
      <div style={stageCenteredStyle}>
        <DepthLayer depth={1.04} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div style={{ ...tileNeutral, padding: "22px 20px", textAlign: "center", opacity: modeWide ? 0.65 : 1 }}>
            <div style={{ fontSize: 17, fontWeight: 700, color: "#64748B" }}>OPSI NORMAL</div>
            <div style={{ fontSize: 27, fontWeight: 800, color: "#0F6C3A", marginTop: 4 }}>SL 20 • Lot 0.50</div>
          </div>
          <div
            style={{
              ...(modeWide ? tileRose : tileNeutral),
              padding: "22px 20px",
              textAlign: "center",
              border: modeWide ? "2.5px solid #DC2626" : "1.5px solid rgba(17,45,32,0.08)",
            }}
          >
            <div style={{ fontSize: 17, fontWeight: 800, color: "#991B1B" }}>DILEBARIN ASAL</div>
            <div style={{ fontSize: 27, fontWeight: 800, color: "#B91C1C", marginTop: 4 }}>SL 80 • Tetap 0.50</div>
          </div>
        </DepthLayer>

        <DepthLayer depth={1.0}>
          <FrostedCard
            variant={modeWide ? "danger" : "white"}
            width="100%"
            padding="32px 34px"
            style={{ alignItems: "center", gap: 22 }}
          >
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 19, fontWeight: 800, color: modeWide ? "#991B1B" : "#5B6B63", letterSpacing: 0.6 }}>
                SIMULATOR RISIKO PER POSISI
              </div>
              <div style={{ fontSize: 76, fontWeight: 800, color: modeWide ? "#B91C1C" : "#111815", fontVariantNumeric: "tabular-nums", lineHeight: 1.05, marginTop: 4 }}>
                -${riskUsd}
              </div>
            </div>

            <div style={{ width: 460, height: 265, overflow: "hidden" }}>
              <svg viewBox="0 0 460 265" width="100%" height="100%">
                <path d={`M ${sx.toFixed(1)} ${sy.toFixed(1)} A ${r} ${r} 0 0 1 ${ex.toFixed(1)} ${ey.toFixed(1)}`} fill="none" stroke="rgba(17,45,32,0.10)" strokeWidth={30} strokeLinecap="round" />
                <path d={`M ${sx.toFixed(1)} ${sy.toFixed(1)} A ${r} ${r} 0 0 1 ${ax.toFixed(1)} ${ay.toFixed(1)}`} fill="none" stroke={modeWide ? "#DC2626" : "#16A34A"} strokeWidth={30} strokeLinecap="round" />
                <line x1={cx} y1={cy} x2={nx} y2={ny} stroke="#111815" strokeWidth={10} strokeLinecap="round" />
                <circle cx={ax} cy={ay} r={13} fill={modeWide ? "#DC2626" : "#16A34A"} stroke="#FFFFFF" strokeWidth={4} />
                <circle cx={cx} cy={cy} r={16} fill="#111815" />
              </svg>
            </div>

            <div style={{ display: "flex", gap: 16, width: "100%", justifyContent: "center" }}>
              <span style={{ padding: "11px 24px", borderRadius: 999, background: "#FFFFFF", fontSize: 22, fontWeight: 800, color: "#111815" }}>
                Risiko: {Math.round(gaugeP * 100)}% Modal
              </span>
              <span style={{ padding: "11px 24px", borderRadius: 999, background: modeWide ? "#B91C1C" : "#A7E7C2", fontSize: 22, fontWeight: 800, color: modeWide ? "#FFFFFF" : "#0E5A31" }}>
                {modeWide ? "BAHAYA JEBOL 4X!" : "TERUKUR"}
              </span>
            </div>
          </FrostedCard>
        </DepthLayer>

        <DepthLayer depth={1.06}>
          <VoSyncedReveal triggerMs={28860} sceneStartMs={sceneStartMs} direction="up">
            <div
              style={{
                ...tileRose,
                padding: "22px 26px",
                display: "flex",
                alignItems: "center",
                gap: 16,
                transform: `scale(${1 + Math.max(0, warnStrike) * 0.035})`,
              }}
            >
              <AlertTriangle size={32} color="#B91C1C" />
              <div style={{ fontSize: 23, fontWeight: 800, color: "#111815" }}>
                SL lebar tanpa kecilin lot = <span style={{ color: "#B91C1C" }}>saldo habis sekali kena</span>
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>

        <VirtualCursor fromX={310} fromY={470} toX={678} toY={220} startFrame={sf(1.2)} clickFrame={clickFrame} />
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 5 (33.0–40.9s): 7-CANDLE RECLAIM BLUEPRINT + SYNCED VO CHECKLIST     */
/* -------------------------------------------------------------------------- */
const S5_CANDLES: readonly OhlcTuple[] = [
  [3674, 3678, 3665, 3667],
  [3667, 3670, 3656, 3658],
  [3658, 3661, 3651, 3653],
  [3653, 3655, 3647, 3650],
  [3650, 3652, 3632, 3651],
  [3651, 3669, 3649, 3667],
  [3667, 3682, 3665, 3679],
];

export const D14E: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);

  // Synced to real VO: 35.1s "nyapu sumbu", 36.7s "tutup balik", 39.2s "SL di balik ekor"
  const sweepP = easeStep(frame, sf(0.35), sf(2.6), "backSoft");
  const closeP = easeStep(frame, sf(3.1), sf(5.1), "expoOut");
  const slSafeP = easeStep(frame, sf(5.4), sf(7.0), "expoOut");
  const pulse = 0.5 + 0.5 * Math.sin((frame / fps) * 7.5);

  const cw = 390;
  const ch = 460;
  const padL = 14;
  const padR = 62;
  const padT = 26;
  const padB = 54;
  const py = (p: number) => padT + ((3686 - p) / (3686 - 3628)) * (ch - padT - padB);
  const slot = (cw - padL - padR) / S5_CANDLES.length;
  const bw = slot * 0.58;

  return (
    <CameraRig
      keyframes={[
        { ms: 0, zoom: 0.96, y: 12, curve: "expoOut" },
        { ms: 3200, zoom: 1.03, x: -10, y: 0, curve: "appleFluid" },
        { ms: 6600, zoom: 1.07, x: 8, y: 8, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={1.03}>
          <div style={{ ...tileMint, padding: "20px 26px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ ...appIconGreen, width: 52, height: 52 }}>
                <Target size={26} color="#FFFFFF" />
              </div>
              <div>
                <div style={{ fontSize: 17, fontWeight: 800, color: "#0E5A31" }}>ATURAN EKSEKUSI BERSIH</div>
                <div style={{ fontSize: 34, fontWeight: 800, color: "#111815" }}>Entry Pasca Sapu Sumbu</div>
              </div>
            </div>
            <span style={{ padding: "9px 18px", borderRadius: 999, background: "#0F6C3A", color: "#FFFFFF", fontSize: 18, fontWeight: 800 }}>
              R:R 1 : 2,8
            </span>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.99} style={{ height: 640, display: "grid", gridTemplateColumns: "1.12fr 1fr", gap: 18 }}>
          <div style={{ ...crystalShell, padding: 18, display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <span style={{ fontSize: 17, fontWeight: 800, color: "#0E5A31" }}>BLUEPRINT RECLAIM</span>
              <span style={{ fontSize: 15, fontWeight: 700, color: "#5B6B63" }}>M15 • KONFIRMASI</span>
            </div>
            <div style={{ ...crystalWell, flex: 1, padding: 10 }}>
              <svg viewBox={`0 0 ${cw} ${ch}`} width="100%" height="100%">
                {[3680, 3665, 3650, 3634].map((lvl) => (
                  <g key={lvl}>
                    <line x1={padL} y1={py(lvl)} x2={cw - padR} y2={py(lvl)} stroke="rgba(17,45,32,0.08)" strokeWidth={1.5} />
                    <text x={cw - padR + 6} y={py(lvl) + 5} fill="#64748B" fontSize={14} fontWeight={700}>{lvl}</text>
                  </g>
                ))}

                {closeP > 0.05 && (
                  <g opacity={closeP}>
                    <rect x={padL + 4 * slot} y={py(3682)} width={3 * slot} height={py(3653) - py(3682)} rx={6} fill="rgba(22,163,74,0.14)" stroke="rgba(22,163,74,0.42)" strokeWidth={1.5} />
                    <rect x={padL + 4 * slot} y={py(3653)} width={3 * slot} height={py(3631) - py(3653)} rx={6} fill="rgba(220,38,38,0.11)" stroke="rgba(220,38,38,0.34)" strokeWidth={1.5} />
                  </g>
                )}

                <line x1={padL} y1={py(3650)} x2={cw - padR} y2={py(3650)} stroke="#0F6C3A" strokeWidth={2.5} strokeDasharray="7 5" />

                {S5_CANDLES.map(([o, hi, lo, cl], i) => {
                  const prog = i < 4 ? 1 : i === 4 ? sweepP : closeP;
                  if (prog <= 0.02) return null;
                  const bull = cl >= o;
                  const col = bull ? "#0F7A42" : "#DC2626";
                  const cx = padL + i * slot + slot / 2;
                  const x = cx - bw / 2;
                  const yHi = py(hi);
                  const yLo = py(lo);
                  const yTop = py(Math.max(o, cl));
                  const yBot = py(Math.min(o, cl));
                  const bh = Math.max(5, (yBot - yTop) * prog);
                  const midY = (yTop + yBot) / 2;
                  const vh = (12 + ((hi - lo) / 24) * 24) * prog;
                  return (
                    <g key={i} opacity={Math.min(1, prog * 1.3)}>
                      <rect x={x} y={ch - 14 - vh} width={bw} height={vh} rx={3} fill={col} opacity={0.22} />
                      {i === 4 && sweepP > 0.4 && (
                        <circle cx={cx} cy={yLo} r={14 + pulse * 6} fill="rgba(22,163,74,0.22)" />
                      )}
                      <line x1={cx} y1={midY + (yHi - midY) * prog} x2={cx} y2={midY + (yLo - midY) * prog} stroke={col} strokeWidth={i === 4 ? 5 : 4} strokeLinecap="round" />
                      <rect x={x} y={midY - bh / 2} width={bw} height={bh} rx={4} fill={col} />
                    </g>
                  );
                })}

                {closeP > 0.05 && (
                  <g opacity={closeP}>
                    <rect x={padL + 3.8 * slot} y={py(3682) - 34} width={136} height={26} rx={13} fill="#0F6C3A" />
                    <text x={padL + 3.8 * slot + 68} y={py(3682) - 16} textAnchor="middle" fill="#FFFFFF" fontSize={13.5} fontWeight={800}>TARGET +290p</text>
                  </g>
                )}

                {slSafeP > 0.05 && (
                  <g opacity={slSafeP}>
                    <line x1={padL} y1={py(3630)} x2={cw - padR} y2={py(3630)} stroke="#0F6C3A" strokeWidth={3} strokeDasharray="8 6" />
                    <rect x={padL + 8} y={py(3630) - 34} width={226} height={28} rx={14} fill="#A7E7C2" />
                    <text x={padL + 121} y={py(3630) - 15} textAnchor="middle" fill="#0E5A31" fontSize={14} fontWeight={800}>
                      SL DI BALIK EKOR ($3,630)
                    </text>
                  </g>
                )}
              </svg>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 14 }}>
            <VoSyncedReveal triggerMs={33400} sceneStartMs={sceneStartMs} focusEndMs={36000} direction="right" style={{ flex: 1, display: "flex" }}>
              <div style={{ ...tileNeutral, flex: 1, padding: "18px 20px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ padding: "4px 12px", borderRadius: 999, background: "#FEE2E2", color: "#991B1B", fontSize: 14, fontWeight: 800 }}>01 • TUNGGU</span>
                  <Crosshair size={20} color="#B91C1C" />
                </div>
                <div style={{ fontSize: 25, fontWeight: 800, color: "#111815", lineHeight: 1.15 }}>Biarin Sapu Sumbu</div>
                <div style={{ fontSize: 16, fontWeight: 600, color: "#475569", lineHeight: 1.35 }}>Tahan buy limit di area terlalu rapi sebelum likuiditas keambil.</div>
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal triggerMs={36000} sceneStartMs={sceneStartMs} focusEndMs={38400} direction="right" style={{ flex: 1, display: "flex" }}>
              <div style={{ ...tileMint, flex: 1, padding: "18px 20px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ padding: "4px 12px", borderRadius: 999, background: "#A7E7C2", color: "#0E5A31", fontSize: 14, fontWeight: 800 }}>02 • RECLAIM</span>
                  <CheckCircle2 size={20} color="#0F6C3A" />
                </div>
                <div style={{ fontSize: 25, fontWeight: 800, color: "#0F6C3A", lineHeight: 1.15 }}>Tutup Di Dalam Area</div>
                <div style={{ fontSize: 16, fontWeight: 600, color: "#111815", lineHeight: 1.35 }}>Candle konfirmasi tutup di atas $3,650 tanda buyer masuk.</div>
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal triggerMs={38400} sceneStartMs={sceneStartMs} direction="right" style={{ flex: 1, display: "flex" }}>
              <div style={{ ...tileMint, flex: 1, padding: "18px 20px", border: "2px solid #16A34A", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ padding: "4px 12px", borderRadius: 999, background: "#0F6C3A", color: "#FFFFFF", fontSize: 14, fontWeight: 800 }}>03 • EKSEKUSI</span>
                  <Layers size={20} color="#0F6C3A" />
                </div>
                <div style={{ fontSize: 25, fontWeight: 800, color: "#111815", lineHeight: 1.15 }}>SL Di Balik Ekor</div>
                <div style={{ fontSize: 16, fontWeight: 600, color: "#0E5A31", lineHeight: 1.35 }}>Pasang SL aman di $3,630 dengan lot terukur (1% risiko).</div>
              </div>
            </VoSyncedReveal>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 6 (40.9–45.77s): DENSE LIGHT PORCELAIN 9:19.5 IPHONE @DUPOINJKT2     */
/* -------------------------------------------------------------------------- */
export const D14F: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);

  const phonePop = easeStep(frame, 0, sf(0.45), "expoOut");
  // CTA starts ~41143ms -> "sekarang," peaks ~42900ms (2.0s into D14F)
  const clickFrame = sf(2.0);
  const btnStrike = anticipationStrike(frame, clickFrame, fps);
  const btnFollowed = frame >= clickFrame + sf(0.1);
  const pulse = 0.5 + 0.5 * Math.sin((frame / fps) * 7);

  return (
    <CameraRig
      keyframes={[
        { ms: 0, zoom: 0.96, y: 16, curve: "expoOut" },
        { ms: 1400, zoom: 1.0, y: 0, curve: "appleFluid" },
        { ms: 4200, zoom: 1.04, y: -4, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          paddingTop: 120,
        }}
      >
        <DepthLayer depth={1.04} style={{ display: "flex", justifyContent: "center" }}>
          <div
            style={{
              width: 520,
              aspectRatio: "9 / 19.5",
              borderRadius: 68,
              background: "linear-gradient(145deg, #E2E8F0 0%, #94A3B8 52%, #475569 100%)",
              padding: 13,
              boxShadow: "0 44px 90px rgba(17, 45, 32, 0.24), inset 0 0 0 2px rgba(255,255,255,0.65)",
              opacity: Math.min(1, phonePop * 1.4),
              transform: `translateY(${(1 - phonePop) * 34}px) scale(${0.95 + 0.05 * phonePop})`,
              position: "relative",
            }}
          >
            <div style={{ position: "absolute", left: -6, top: "22%", width: 6, height: 48, borderRadius: "4px 0 0 4px", background: "#64748B" }} />
            <div style={{ position: "absolute", left: -6, top: "29%", width: 6, height: 48, borderRadius: "4px 0 0 4px", background: "#64748B" }} />
            <div style={{ position: "absolute", right: -6, top: "26%", width: 6, height: 76, borderRadius: "0 4px 4px 0", background: "#64748B" }} />

            <div
              style={{
                width: "100%",
                height: "100%",
                borderRadius: 58,
                background: "linear-gradient(180deg, #F6FCF9 0%, #E7F7EE 58%, #F2FBF6 100%)",
                padding: "22px 24px 18px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                overflow: "hidden",
                gap: 12,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 10px" }}>
                <span style={{ fontSize: 17, fontWeight: 700, color: "#111815" }}>09:41</span>
                <div style={{ width: 118, height: 28, borderRadius: 999, backgroundColor: "#0F172A" }} />
                <span style={{ fontSize: 16, fontWeight: 700, color: "#0F6C3A" }}>5G</span>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 4px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontSize: 19, fontWeight: 800, color: "#111815" }}>@dupoinjkt2</span>
                  <BadgeCheck size={20} color="#0F6C3A" />
                </div>
                <div style={{ padding: "5px 12px", borderRadius: 999, background: "#A7E7C2", fontSize: 13, fontWeight: 800, color: "#0E5A31", display: "flex", alignItems: "center", gap: 5 }}>
                  <Bell size={14} /> LIVE
                </div>
              </div>

              <div style={{ ...tileNeutral, padding: "18px 20px", display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div style={{ ...appIconGreen, width: 60, height: 60 }}>
                    <span style={{ fontSize: 22, fontWeight: 800, color: "#FFFFFF" }}>D2</span>
                  </div>
                  <div>
                    <div style={{ fontSize: 23, fontWeight: 800, color: "#111815" }}>Dupoin Jakarta 2</div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: "#0F6C3A" }}>Peta Level Emas &amp; Risiko</div>
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, background: "rgba(226,238,231,0.55)", padding: "8px 10px", borderRadius: 14, textAlign: "center" }}>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: "#111815" }}>Harian</div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: "#5B6B63" }}>Level Kunci</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: "#0F6C3A" }}>XAU/USD</div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: "#5B6B63" }}>Fokus Utama</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: "#111815" }}>Gratis</div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: "#5B6B63" }}>Edukasi</div>
                  </div>
                </div>

                <div
                  style={{
                    background: btnFollowed
                      ? "linear-gradient(180deg, #16A34A 0%, #0E6937 100%)"
                      : "linear-gradient(180deg, #111815 0%, #1E293B 100%)",
                    color: "#FFFFFF",
                    textAlign: "center",
                    padding: "14px 18px",
                    borderRadius: 999,
                    fontSize: 20,
                    fontWeight: 800,
                    transform: `scale(${1 + Math.max(0, btnStrike) * 0.04})`,
                  }}
                >
                  {btnFollowed ? "Mengikuti @dupoinjkt2 ✓" : "Follow Sekarang"}
                </div>
              </div>

              <div style={{ ...tileMint, padding: "16px 18px", display: "flex", flexDirection: "column", gap: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                    <span style={{ width: 9, height: 9, borderRadius: "50%", background: "#16A34A", opacity: pulse }} />
                    <span style={{ fontSize: 14, fontWeight: 800, color: "#0E5A31" }}>RADAR LEVEL PENTING</span>
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 800, color: "#0F6C3A" }}>RECLAIM WATCH</span>
                </div>
                <svg viewBox="0 0 360 72" width="100%" height={68}>
                  <path d="M 8 44 L 68 38 L 124 54 L 164 62 L 212 36 L 274 22 L 348 12" fill="none" stroke="#0F6C3A" strokeWidth={4} strokeLinecap="round" />
                  <circle cx={164} cy={62} r={6} fill="#DC2626" stroke="#FFFFFF" strokeWidth={2} />
                  <circle cx={348} cy={12} r={6} fill="#16A34A" stroke="#FFFFFF" strokeWidth={2} />
                </svg>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <div style={{ background: "rgba(255,255,255,0.75)", borderRadius: 12, padding: "8px 12px" }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: "#5B6B63" }}>RECLAIM ZONE</div>
                    <div style={{ fontSize: 20, fontWeight: 800, color: "#111815" }}>$3,650</div>
                  </div>
                  <div style={{ background: "rgba(255,255,255,0.75)", borderRadius: 12, padding: "8px 12px" }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: "#5B6B63" }}>SL AMAN EKOR</div>
                    <div style={{ fontSize: 20, fontWeight: 800, color: "#0F6C3A" }}>$3,630</div>
                  </div>
                </div>
              </div>

              <VoSyncedReveal triggerMs={42400} sceneStartMs={sceneStartMs} direction="up">
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <div style={{ ...tileNeutral, padding: "12px 14px" }}>
                    <div style={{ fontSize: 12, fontWeight: 800, color: "#0E5A31" }}>PLAYBOOK</div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: "#111815", marginTop: 2 }}>Sapu Sumbu</div>
                  </div>
                  <div style={{ ...tileRose, padding: "12px 14px" }}>
                    <div style={{ fontSize: 12, fontWeight: 800, color: "#991B1B" }}>ANTI-MC</div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: "#B91C1C", marginTop: 2 }}>Ukur Lot SL</div>
                  </div>
                </div>
              </VoSyncedReveal>

              <div style={{ display: "flex", justifyContent: "center" }}>
                <div style={{ width: 124, height: 8, borderRadius: 999, background: "rgba(15, 23, 42, 0.25)" }} />
              </div>
            </div>

            {/* VirtualCursor inside 520px iPhone container -> (260, 428) hits dead-center of Follow button */}
            <VirtualCursor fromX={420} fromY={760} toX={260} toY={428} startFrame={sf(0.65)} clickFrame={clickFrame} />
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};
