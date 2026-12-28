import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AlertTriangle,
  BadgeCheck,
  Calculator,
  CheckCircle2,
  ShieldCheck,
  Sliders,
  Target,
  TrendingDown,
  TrendingUp,
  XCircle,
} from "lucide-react";
import { CameraParallaxBackdrop, CameraRig, DepthLayer } from "./CameraRig";
import {
  graphStagger,
  impactRecoil,
  momentumStep,
  springStep,
  VirtualCursor,
  VoSyncedReveal,
} from "./MotionPrimitives";
import { EasingName, STYLE_THEME } from "../theme";

function easeCurve(name: EasingName) {
  const [x1, y1, x2, y2] = STYLE_THEME.easings[name];
  return Easing.bezier(x1, y1, x2, y2);
}

const crystalShell: React.CSSProperties = {
  background:
    "linear-gradient(148deg, rgba(247, 253, 250, 0.97) 0%, rgba(226, 247, 236, 0.94) 58%, rgba(206, 241, 222, 0.95) 100%)",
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
  background: "rgba(226, 238, 231, 0.72)",
  borderRadius: 24,
  border: "1.5px solid rgba(255, 255, 255, 0.88)",
  boxShadow: "inset 0 2px 9px rgba(17, 45, 32, 0.065), 0 2px 0 rgba(255, 255, 255, 0.92)",
  overflow: "hidden",
};

const tileNeutral: React.CSSProperties = {
  background: "linear-gradient(180deg, #FFFFFF 0%, #F7FBF9 100%)",
  borderRadius: 22,
  border: "1.5px solid rgba(17, 45, 32, 0.08)",
  boxShadow: "0 8px 20px rgba(17, 45, 32, 0.06), inset 0 2px 2px #FFFFFF",
};

const tileMint: React.CSSProperties = {
  background: "linear-gradient(180deg, #EAFBF1 0%, #D9F6E5 100%)",
  borderRadius: 22,
  border: "1.5px solid rgba(34, 197, 94, 0.34)",
  boxShadow: "0 10px 22px rgba(15, 108, 58, 0.09), inset 0 2px 2px rgba(255, 255, 255, 0.94)",
};

const tileRose: React.CSSProperties = {
  background: "linear-gradient(180deg, #FFF0F2 0%, #FDE0E3 100%)",
  borderRadius: 22,
  border: "1.5px solid rgba(220, 38, 38, 0.28)",
  boxShadow: "0 10px 22px rgba(185, 28, 28, 0.09), inset 0 2px 2px rgba(255, 255, 255, 0.94)",
};

const appIconGreen: React.CSSProperties = {
  borderRadius: 16,
  background: "linear-gradient(145deg, #1E9C58 0%, #0D6B37 100%)",
  boxShadow: "0 8px 18px rgba(14, 105, 55, 0.28), inset 0 2px 3px rgba(255,255,255,0.45)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
};

const stageCenteredStyle: React.CSSProperties = {
  position: "absolute",
  left: 84,
  right: 84,
  top: 410,
  bottom: 320,
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
};

type OhlcTuple = readonly [number, number, number, number];
type ChartLevel = {
  p: number;
  l: string;
  c: string;
  tc: string;
  pill?: boolean;
};

/**
 * 16–22 dense organic OHLC candlesticks built strictly from 0% with wave + pop spring momentum.
 */
const OhlcStaggerChart: React.FC<{
  candles: readonly OhlcTuple[];
  startFrame: number;
  burstFrames?: number;
  minP: number;
  maxP: number;
  w?: number;
  h?: number;
  padR?: number;
  levels?: ChartLevel[];
  zone?: { top: number; bottom: number; fill: string };
  markerIndex?: number;
  markerLabel?: string;
  alertIndex?: number;
  alertLabel?: string;
}> = ({
  candles,
  startFrame,
  burstFrames = 56,
  minP,
  maxP,
  w = 780,
  h = 286,
  padR = 114,
  levels = [],
  zone,
  markerIndex,
  markerLabel,
  alertIndex,
  alertLabel,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const padL = 16;
  const padY = 18;
  const plotW = w - padL - padR;
  const plotH = h - padY * 2;
  const py = (p: number) => padY + (1 - (p - minP) / Math.max(1, maxP - minP)) * plotH;
  const step = plotW / candles.length;
  const bodyW = Math.max(8, step * 0.68);
  const pulse = (Math.sin(frame * 0.22) + 1) * 0.5;
  const lineProg = momentumStep(frame, startFrame, startFrame + Math.round(burstFrames * 0.55), "whipInOut");

  const tipCandle = candles[Math.max(0, Math.min(candles.length - 1, Math.floor(lineProg * candles.length)))];
  const tipX = padL + (Math.min(candles.length - 1, Math.floor(lineProg * candles.length)) + 0.5) * step;
  const tipY = py(tipCandle[3]);

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ width: "100%", height: "auto", display: "block" }}>
      {zone && (
        <rect
          x={padL}
          y={py(zone.top)}
          width={plotW * lineProg}
          height={Math.max(6, py(zone.bottom) - py(zone.top))}
          rx={6}
          fill={zone.fill}
        />
      )}

      {[0.2, 0.5, 0.8].map((r, i) => (
        <line
          key={i}
          x1={padL}
          y1={padY + r * plotH}
          x2={w - padR}
          y2={padY + r * plotH}
          stroke="rgba(17,45,32,0.08)"
          strokeDasharray="4 5"
        />
      ))}

      {levels.map((lv, i) => {
        const y = py(lv.p);
        return (
          <g key={i} opacity={lineProg}>
            <line
              x1={padL}
              y1={y}
              x2={padL + plotW * lineProg}
              y2={y}
              stroke={lv.c}
              strokeWidth={1.8}
              strokeDasharray="6 5"
            />
            {lv.pill && (
              <rect
                x={w - padR + 8}
                y={y - 13}
                width={padR - 12}
                height={26}
                rx={13}
                fill={lv.c === "#DC2626" ? "#FEE2E2" : "#DCFCE7"}
              />
            )}
            <text
              x={lv.pill ? w - padR + 8 + (padR - 12) / 2 : w - padR + 10}
              y={y + 5}
              textAnchor={lv.pill ? "middle" : "start"}
              fontSize={13.5}
              fontWeight={800}
              fill={lv.tc}
            >
              {lv.l}
            </text>
          </g>
        );
      })}

      {candles.map(([o, hi, lo, c], i) => {
        const grow = graphStagger(frame, startFrame, burstFrames, i, candles.length, fps, "snapInOut", STYLE_THEME.springs.pop);
        if (grow <= 0.005) return null;
        const bull = c >= o;
        const col = bull ? "#15803D" : "#DC2626";
        const cx = padL + (i + 0.5) * step;
        const bTop = py(Math.max(o, c));
        const bBot = py(Math.min(o, c));
        const bh = Math.max(3.5, bBot - bTop);
        const midY = (bTop + bBot) / 2;

        return (
          <g key={i} transform={`translate(${cx}, ${midY}) scale(1, ${grow}) translate(${-cx}, ${-midY})`}>
            <line x1={cx} y1={py(hi)} x2={cx} y2={py(lo)} stroke={col} strokeWidth={2.2} strokeLinecap="round" />
            <rect x={cx - bodyW / 2} y={bTop} width={bodyW} height={bh} rx={2.5} fill={col} />
          </g>
        );
      })}

      {markerIndex !== undefined && (
        (() => {
          const mp = graphStagger(frame, startFrame, burstFrames, markerIndex, candles.length, fps, "snapInOut", STYLE_THEME.springs.pop);
          if (mp <= 0.05) return null;
          const mc = candles[markerIndex];
          const mx = padL + (markerIndex + 0.5) * step;
          const my = py(mc[3]);
          return (
            <g opacity={mp} transform={`translate(${mx}, ${my}) scale(${mp}) translate(${-mx}, ${-my})`}>
              <circle cx={mx} cy={my} r={10 + pulse * 6} fill="rgba(21, 128, 61, 0.2)" />
              <circle cx={mx} cy={my} r={6} fill="#15803D" stroke="#FFFFFF" strokeWidth={2.2} />
              {markerLabel && (
                <g transform={`translate(${mx - 54}, ${my + 16})`}>
                  <rect x={0} y={0} width={108} height={24} rx={12} fill="#15803D" />
                  <text x={54} y={16} textAnchor="middle" fontSize={12} fontWeight={900} fill="#FFFFFF">
                    {markerLabel}
                  </text>
                </g>
              )}
            </g>
          );
        })()
      )}

      {alertIndex !== undefined && (
        (() => {
          const ap = graphStagger(frame, startFrame, burstFrames, alertIndex, candles.length, fps, "snapInOut", STYLE_THEME.springs.pop);
          if (ap <= 0.05) return null;
          const ac = candles[alertIndex];
          const ax = padL + (alertIndex + 0.5) * step;
          const ay = py(ac[3]);
          return (
            <g opacity={ap} transform={`translate(${ax}, ${ay}) scale(${ap}) translate(${-ax}, ${-ay})`}>
              <circle cx={ax} cy={ay} r={11 + pulse * 7} fill="rgba(220, 38, 38, 0.22)" />
              <circle cx={ax} cy={ay} r={6} fill="#DC2626" stroke="#FFFFFF" strokeWidth={2.2} />
              {alertLabel && (
                <g transform={`translate(${ax - 62}, ${ay - 36})`}>
                  <rect x={0} y={0} width={124} height={24} rx={12} fill="#DC2626" />
                  <text x={62} y={16} textAnchor="middle" fontSize={12} fontWeight={900} fill="#FFFFFF">
                    {alertLabel}
                  </text>
                </g>
              )}
            </g>
          );
        })()
      )}

      {lineProg > 0.15 && (
        <circle cx={tipX} cy={tipY} r={5 + pulse * 4} fill="none" stroke="rgba(15, 108, 58, 0.35)" strokeWidth={2} />
      )}
    </svg>
  );
};

/* ============================================================================
 * SCENE 1 — D20A: PARADOX METER (Win Rate 70% vs Saldo -$50)
 * ============================================================================ */
export const D20A: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Radial ring + needle whip cleanly from 0% -> 70% during first 1.8s
  const gaugeProg = momentumStep(frame, 4, 54, "whipInOut");
  const pctDisplay = Math.round(70 * gaugeProg);
  const r = 82;
  const circum = 2 * Math.PI * r;
  const arcLen = circum * 0.72 * gaugeProg;
  const needleAngleDeg = -130 + 260 * 0.7 * gaugeProg;
  const needleRad = ((needleAngleDeg - 90) * Math.PI) / 180;
  const nx = 110 + Math.cos(needleRad) * 62;
  const ny = 110 + Math.sin(needleRad) * 62;

  // Crash drawdown sparkline shoots sharply downward around 4.1s ("saldo akun tetap habis?")
  const crashProg = momentumStep(frame, 96, 152, "whipInOut");
  const crashLoss = Math.round(50 * crashProg);
  const recoil = impactRecoil(frame, 138, fps, 1.0);
  const bigLossRecoil = impactRecoil(frame, 232, fps, 0.85);
  const sheenX = interpolate(frame, [0, 369], [-120, 460]);

  const pulse = (Math.sin(frame * 0.2) + 1) * 0.5;
  const badgePop = springStep(frame, 210, fps, STYLE_THEME.springs.pop);

  // Polyline points for -$50 crash curve
  const pts = "12,24 58,28 96,19 138,26 178,16 218,32 256,88 300,118";
  const pathLen = 360;
  const tipCx = interpolate(crashProg, [0, 0.55, 0.78, 1], [12, 178, 256, 300]);
  const tipCy = interpolate(crashProg, [0, 0.55, 0.78, 1], [24, 16, 88, 118]);

  return (
    <CameraRig
      keyframes={[
        { ms: 0, zoom: 0.94, y: 18, rotateX: 2.5 },
        { ms: 1600, zoom: 1.04, x: -16, y: -4, rotateX: 0, curve: "snapInOut" },
        { ms: 4600, zoom: 1.12, x: 22, y: 8, rotateY: -2, curve: "whipInOut" },
        { ms: 9000, zoom: 1.0, x: 0, y: 0, rotateY: 0, curve: "snapInOut" },
        { ms: 12000, zoom: 1.07, y: -8, curve: "snapInOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.28}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, padding: "0 4px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ ...appIconGreen, width: 34, height: 34, borderRadius: 11 }}>
                <Calculator size={18} color="#FFFFFF" />
              </div>
              <span style={{ fontSize: 20, fontWeight: 900, letterSpacing: "0.06em", color: "#0F6C3A" }}>
                STATISTIK AKUN BULANAN
              </span>
            </div>
            <div
              style={{
                background: "#FEE2E2",
                color: "#B91C1C",
                borderRadius: 999,
                padding: "7px 16px",
                fontSize: 16,
                fontWeight: 900,
                border: "1px solid rgba(220,38,38,0.22)",
              }}
            >
              PARADOKS TRADER
            </div>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.7}>
          <div
            style={{
              ...crystalShell,
              padding: 28,
              transform: `scale(${recoil.scale}) translateY(${recoil.y}px)`,
            }}
          >
            {/* Moving diagonal porcelain highlight sheen */}
            <div
              style={{
                position: "absolute",
                top: -60,
                left: sheenX,
                width: 140,
                height: 920,
                background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent)",
                transform: "rotate(22deg)",
                pointerEvents: "none",
              }}
            />

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22, marginBottom: 22 }}>
              {/* LEFT: Win Rate 70% Radial Gauge */}
              <VoSyncedReveal triggerMs={0} direction="left" floatAmp={3}>
                <div style={{ ...tileMint, padding: "24px 18px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", height: "100%", boxSizing: "border-box" }}>
                  <div style={{ fontSize: 17, fontWeight: 900, color: "#0F6C3A", letterSpacing: "0.05em" }}>
                    WIN RATE KAMU
                  </div>

                  <div style={{ position: "relative", width: 220, height: 210, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <svg width={220} height={210} viewBox="0 0 220 220">
                      <circle
                        cx={110}
                        cy={110}
                        r={r}
                        fill="none"
                        stroke="rgba(15, 108, 58, 0.14)"
                        strokeWidth={18}
                        strokeDasharray={`${circum * 0.72} ${circum}`}
                        strokeLinecap="round"
                        transform="rotate(140 110 110)"
                      />
                      <circle
                        cx={110}
                        cy={110}
                        r={r}
                        fill="none"
                        stroke="#15803D"
                        strokeWidth={18}
                        strokeDasharray={`${arcLen} ${circum}`}
                        strokeLinecap="round"
                        transform="rotate(140 110 110)"
                      />
                      <line x1={110} y1={110} x2={nx} y2={ny} stroke="#111815" strokeWidth={5} strokeLinecap="round" />
                      <circle cx={110} cy={110} r={9} fill="#111815" />
                      <circle cx={nx} cy={ny} r={5} fill="#15803D" />
                    </svg>
                    <div
                      style={{
                        position: "absolute",
                        bottom: 18,
                        fontSize: 52,
                        fontWeight: 900,
                        color: "#111815",
                        fontVariantNumeric: "tabular-nums",
                        lineHeight: 1,
                      }}
                    >
                      {pctDisplay}%
                    </div>
                  </div>

                  <div
                    style={{
                      background: "#A7E7C2",
                      color: "#0E5A31",
                      borderRadius: 999,
                      padding: "8px 18px",
                      fontSize: 17,
                      fontWeight: 900,
                    }}
                  >
                    7 / 10 PROFIT
                  </div>
                </div>
              </VoSyncedReveal>

              {/* RIGHT: Saldo Akun Crash Card */}
              <VoSyncedReveal triggerMs={2400} direction="right" floatAmp={3}>
                <div style={{ ...tileRose, padding: "24px 18px", display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%", boxSizing: "border-box" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 17, fontWeight: 900, color: "#991B1B", letterSpacing: "0.04em" }}>
                      SALDO AKUN
                    </span>
                    <TrendingDown size={22} color="#DC2626" />
                  </div>

                  <div style={{ ...crystalWell, padding: "12px 10px", margin: "10px 0", background: "rgba(255,255,255,0.68)" }}>
                    <svg width={312} height={134} viewBox="0 0 312 134" style={{ width: "100%", height: "auto" }}>
                      <line x1={12} y1={36} x2={300} y2={36} stroke="rgba(17,45,32,0.12)" strokeDasharray="4 4" />
                      <polyline
                        points={pts}
                        fill="none"
                        stroke="#DC2626"
                        strokeWidth={5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeDasharray={pathLen}
                        strokeDashoffset={pathLen * (1 - crashProg)}
                      />
                      {crashProg > 0.04 && (
                        <>
                          <circle cx={tipCx} cy={tipCy} r={10 + pulse * 5} fill="rgba(220,38,38,0.22)" />
                          <circle cx={tipCx} cy={tipCy} r={6} fill="#DC2626" stroke="#FFFFFF" strokeWidth={2} />
                        </>
                      )}
                    </svg>
                  </div>

                  <div>
                    <div
                      style={{
                        fontSize: 52,
                        fontWeight: 900,
                        color: "#B91C1C",
                        fontVariantNumeric: "tabular-nums",
                        lineHeight: 1.05,
                        textAlign: "center",
                      }}
                    >
                      -${crashLoss}
                    </div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: "#991B1B", textAlign: "center", marginTop: 4 }}>
                      HABIS TIAP AKHIR BULAN
                    </div>
                  </div>
                </div>
              </VoSyncedReveal>
            </div>

            {/* Bottom Callout: 1 Salah Besar = Hapus 10 Untung */}
            <VoSyncedReveal triggerMs={6800} direction="up" floatAmp={2}>
              <div
                style={{
                  ...tileNeutral,
                  padding: "18px 22px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  transform: `scale(${bigLossRecoil.scale}) translateY(${bigLossRecoil.y}px)`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 14,
                      background: "#FEE2E2",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <AlertTriangle size={24} color="#DC2626" />
                  </div>
                  <div>
                    <div style={{ fontSize: 22, fontWeight: 900, color: "#111815" }}>
                      1 Kali Salah Besar
                    </div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: "#5E7266" }}>
                      Hapus untung 10 transaksi sebelumnya
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    background: "#FAC0C5",
                    color: "#991B1B",
                    borderRadius: 999,
                    padding: "8px 16px",
                    fontSize: 17,
                    fontWeight: 900,
                    transform: `scale(${0.85 + 0.15 * badgePop})`,
                  }}
                >
                  RISIKO BOCOR
                </div>
              </div>
            </VoSyncedReveal>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* ============================================================================
 * SCENE 2 — D20B: 3D FLOATING TRADE SLIPS (4 Small Profits vs 1 Giant Loss)
 * ============================================================================ */
export const D20B: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const smallSlips = [
    { pair: "XAU/USD • BUY", val: "+$9", rotY: -6, xShift: -12 },
    { pair: "EUR/USD • SELL", val: "+$11", rotY: 5, xShift: 14 },
    { pair: "XAU/USD • BUY", val: "+$10", rotY: -4, xShift: -8 },
    { pair: "GBP/USD • BUY", val: "+$8", rotY: 6, xShift: 10 },
  ];

  // Giant -$42 slip slams down around frame 108 (~3.6s inside S2 -> "hasil akhirnya tetap rugi?")
  const slamProg = springStep(frame, 108, fps, STYLE_THEME.springs.pop);
  const slamRecoil = impactRecoil(frame, 114, fps, 1.15);
  const dimBg = interpolate(slamProg, [0, 1], [1, 0.56]);

  return (
    <CameraRig
      keyframes={[
        { ms: 0, zoom: 0.94, rotateX: 5, y: 16 },
        { ms: 1600, zoom: 1.03, rotateX: 1, y: -4, curve: "snapInOut" },
        { ms: 3400, zoom: 1.12, rotateX: 0, rotateY: -2, y: 8, curve: "whipInOut" },
        { ms: 5000, zoom: 1.02, rotateY: 0, y: 0, curve: "snapInOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={{ ...stageCenteredStyle, perspective: 1100 }}>
        <DepthLayer depth={0.3}>
          <div style={{ textAlign: "center", marginBottom: 18 }}>
            <span
              style={{
                background: "#DCFCE7",
                color: "#0F6C3A",
                borderRadius: 999,
                padding: "8px 20px",
                fontSize: 17,
                fontWeight: 900,
                letterSpacing: "0.05em",
                border: "1.5px solid rgba(21,128,61,0.22)",
              }}
            >
              SERING BENAR TAPI TETAP RUGI?
            </span>
          </div>
        </DepthLayer>

        {/* Stacked 4 Green Profit Slips inside 3D Depth */}
        <DepthLayer depth={0.55}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 16,
              opacity: dimBg,
              transform: `scale(${interpolate(slamProg, [0, 1], [1, 0.93])})`,
            }}
          >
            {smallSlips.map((s, idx) => {
              const p = graphStagger(frame, 4, 48, idx, smallSlips.length, fps, "snapInOut", STYLE_THEME.springs.pop);
              return (
                <div
                  key={idx}
                  style={{
                    ...tileMint,
                    padding: "18px 20px",
                    opacity: p,
                    transform: `perspective(900px) rotateY(${s.rotY}deg) translateY(${(1 - p) * 28}px) translateX(${s.xShift}px) scale(${0.86 + 0.14 * p})`,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                    <span style={{ fontSize: 14, fontWeight: 800, color: "#0F6C3A" }}>{s.pair}</span>
                    <CheckCircle2 size={18} color="#15803D" />
                  </div>
                  <div style={{ fontSize: 36, fontWeight: 900, color: "#111815", fontVariantNumeric: "tabular-nums" }}>
                    {s.val}
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#0E5A31" }}>Tutup cepat biru sedikit</div>
                </div>
              );
            })}
          </div>
        </DepthLayer>

        {/* Giant Crimson Loss Ticket Slamming Foreground */}
        <DepthLayer depth={0.95}>
          <VoSyncedReveal triggerMs={sceneStartMs + 3200} sceneStartMs={sceneStartMs} direction="up" floatAmp={2}>
            <div
              style={{
                ...tileRose,
                marginTop: 22,
                padding: "26px 28px",
                border: "2.5px solid rgba(220, 38, 38, 0.45)",
                boxShadow: "0 28px 60px rgba(185, 28, 28, 0.22), inset 0 2px 3px rgba(255,255,255,0.92)",
                transform: `perspective(1000px) rotateX(${(1 - slamProg) * 14}deg) scale(${slamRecoil.scale * (0.9 + 0.1 * slamProg)}) translateY(${slamRecoil.y}px)`,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <XCircle size={26} color="#DC2626" />
                  <span style={{ fontSize: 20, fontWeight: 900, color: "#991B1B" }}>
                    1 POSISI DITAHAN TANPA SL
                  </span>
                </div>
                <span
                  style={{
                    background: "#DC2626",
                    color: "#FFFFFF",
                    borderRadius: 999,
                    padding: "6px 14px",
                    fontSize: 15,
                    fontWeight: 900,
                  }}
                >
                  HABIS
                </span>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <div style={{ fontSize: 64, fontWeight: 900, color: "#B91C1C", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>
                  -$42
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 19, fontWeight: 900, color: "#111815" }}>Menyapu 4 Profit</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#991B1B" }}>Total bersih tetap minus -$4</div>
                </div>
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* ============================================================================
 * SCENE 3 — D20C: INTERACTIVE ACCURACY SLIDER (0% -> 85% + Reality Check)
 * ============================================================================ */
export const D20C: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Slider glides smoothly 0% -> 85% driven by momentumStep whipInOut (synced 1.0s -> 5.8s)
  const slideProg = momentumStep(frame, 18, 168, "whipInOut");
  const accPct = Math.round(85 * slideProg);
  const trackFillW = 732 * (accPct / 100);

  // At ~6.8s ("Mereka mengira makin sering benar, akun pasti otomatis untung"), Reality badge slams
  const warningPop = springStep(frame, 206, fps, STYLE_THEME.springs.pop);
  const trapRecoil = impactRecoil(frame, 246, fps, 0.9);
  const pulse = (Math.sin(frame * 0.24) + 1) * 0.5;

  return (
    <CameraRig
      keyframes={[
        { ms: 0, zoom: 0.95, y: 14 },
        { ms: 2200, zoom: 1.04, x: 18, y: -4, curve: "snapInOut" },
        { ms: 5600, zoom: 1.11, x: -16, y: 6, curve: "whipInOut" },
        { ms: 8600, zoom: 1.0, x: 0, y: 0, curve: "snapInOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.35}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ ...appIconGreen, width: 34, height: 34, borderRadius: 11 }}>
                <Sliders size={18} color="#FFFFFF" />
              </div>
              <span style={{ fontSize: 20, fontWeight: 900, letterSpacing: "0.06em", color: "#0F6C3A" }}>
                JEBAKAN PEMULA
              </span>
            </div>
            <span
              style={{
                background: "#FEE2E2",
                color: "#B91C1C",
                borderRadius: 999,
                padding: "7px 16px",
                fontSize: 16,
                fontWeight: 900,
              }}
            >
              OBSESI WIN RATE
            </span>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.7}>
          <div style={{ ...crystalShell, padding: 30, transform: `scale(${trapRecoil.scale}) translateY(${trapRecoil.y}px)` }}>
            {/* Top Slider Card */}
            <div style={{ ...tileNeutral, padding: "26px 28px", marginBottom: 22 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 20 }}>
                <div>
                  <div style={{ fontSize: 17, fontWeight: 900, color: "#5E7266", letterSpacing: "0.05em" }}>
                    TARGET AKURASI TEKNIK
                  </div>
                  <div style={{ fontSize: 25, fontWeight: 900, color: "#111815", marginTop: 2 }}>
                    Mencari Sinyal 80–90%
                  </div>
                </div>
                <div
                  style={{
                    fontSize: 58,
                    fontWeight: 900,
                    color: accPct >= 75 ? "#0F6C3A" : "#111815",
                    fontVariantNumeric: "tabular-nums",
                    lineHeight: 1,
                  }}
                >
                  {accPct}%
                </div>
              </div>

              {/* Custom SVG Track + Live Animated Thumb */}
              <div style={{ position: "relative", padding: "12px 0 8px" }}>
                <svg width={764} height={54} viewBox="0 0 764 54" style={{ width: "100%", height: "auto", overflow: "visible" }}>
                  <defs>
                    <linearGradient id="sliderMint" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#6EE7B7" />
                      <stop offset="100%" stopColor="#15803D" />
                    </linearGradient>
                  </defs>
                  <rect x={16} y={17} width={732} height={20} rx={10} fill="rgba(17,45,32,0.09)" />
                  <rect x={16} y={17} width={trackFillW} height={20} rx={10} fill="url(#sliderMint)" />

                  {/* Tick marks */}
                  {[0, 25, 50, 75, 100].map((t, idx) => (
                    <g key={idx}>
                      <line x1={16 + 732 * (t / 100)} y1={44} x2={16 + 732 * (t / 100)} y2={50} stroke="#8C9690" strokeWidth={2} />
                      <text x={16 + 732 * (t / 100)} y={64} textAnchor="middle" fontSize={14} fontWeight={800} fill="#5E7266">
                        {t}%
                      </text>
                    </g>
                  ))}

                  {/* Glowing Porcelain Knob */}
                  <circle cx={16 + trackFillW} cy={27} r={24 + pulse * 4} fill="rgba(21,128,61,0.16)" />
                  <circle cx={16 + trackFillW} cy={27} r={19} fill="#FFFFFF" stroke="#15803D" strokeWidth={5} />
                </svg>
              </div>

              <div
                style={{
                  marginTop: 22,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  background: "#FFF0F2",
                  borderRadius: 16,
                  padding: "12px 18px",
                  border: "1.5px solid rgba(220,38,38,0.22)",
                  transform: `scale(${0.86 + 0.14 * warningPop})`,
                  opacity: Math.max(0.25, warningPop),
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <AlertTriangle size={22} color="#DC2626" />
                  <span style={{ fontSize: 19, fontWeight: 900, color: "#111815" }}>
                    Akurasi Tinggi ≠ Otomatis Untung
                  </span>
                </div>
                <span style={{ background: "#DC2626", color: "#FFFFFF", borderRadius: 999, padding: "5px 14px", fontSize: 14, fontWeight: 900 }}>
                  TIDAK JAMIN PROFIT
                </span>
              </div>
            </div>

            {/* Bottom 2-Column Myth vs Fact */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
              <VoSyncedReveal triggerMs={sceneStartMs + 4200} sceneStartMs={sceneStartMs} direction="left">
                <div style={{ ...tileMint, padding: "20px 22px" }}>
                  <div style={{ fontSize: 15, fontWeight: 900, color: "#0F6C3A", marginBottom: 4 }}>ASUMSI PEMULA</div>
                  <div style={{ fontSize: 23, fontWeight: 900, color: "#111815" }}>Makin Sering Benar</div>
                  <div style={{ fontSize: 17, fontWeight: 700, color: "#0E5A31", marginTop: 4 }}>= Pasti Cuan Tebal</div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={sceneStartMs + 6800} sceneStartMs={sceneStartMs} direction="right">
                <div style={{ ...tileRose, padding: "20px 22px" }}>
                  <div style={{ fontSize: 15, fontWeight: 900, color: "#991B1B", marginBottom: 4 }}>REALITA AKUN</div>
                  <div style={{ fontSize: 23, fontWeight: 900, color: "#111815" }}>Salah Kelola R:R</div>
                  <div style={{ fontSize: 17, fontWeight: 700, color: "#B91C1C", marginTop: 4 }}>= Tetap Minus Akhir Bulan</div>
                </div>
              </VoSyncedReveal>
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* ============================================================================
 * SCENE 4 — D20D: 18-CANDLE EXECUTION DISSECTION (Cut +$10 Early vs Hold -$40)
 * ============================================================================ */
const S4_CANDLES: readonly OhlcTuple[] = [
  [100, 103, 98, 102],
  [102, 105, 100, 104],
  [104, 106, 101, 103],
  [103, 109, 102, 108],
  [108, 112, 106, 111],
  [111, 113, 109, 110],
  [110, 116, 109, 115], // idx 6 -> CUT +$10 early here!
  [115, 124, 114, 123],
  [123, 132, 122, 130],
  [130, 138, 128, 136],
  [136, 142, 131, 135],
  [135, 137, 127, 129],
  [129, 131, 121, 122],
  [122, 124, 114, 116],
  [116, 118, 104, 105],
  [105, 107, 94, 96],
  [96, 98, 86, 88],
  [88, 91, 80, 82], // idx 17 -> HOLD -$40 danger bottom!
];

export const D20D: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // VO beats:
  // ~6.3s rel (190f): "Begitu posisi baru biru sedikit langsung buru-buru ditutup"
  // ~11.0s rel (330f): "Tapi giliran rugi malah ditahan terus"
  const holdRecoil = impactRecoil(frame, 345, fps, 1.05);

  return (
    <CameraRig
      keyframes={[
        { ms: 0, zoom: 0.94, y: 16 },
        { ms: 3000, zoom: 1.02, x: -12, y: 0, curve: "snapInOut" },
        { ms: 6600, zoom: 1.12, x: -24, y: -12, rotateY: 2, curve: "whipInOut" },
        { ms: 11200, zoom: 1.14, x: 26, y: 16, rotateY: -2, curve: "whipInOut" },
        { ms: 14500, zoom: 1.0, x: 0, y: 0, rotateY: 0, curve: "snapInOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.35}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <span style={{ fontSize: 20, fontWeight: 900, letterSpacing: "0.06em", color: "#0F6C3A" }}>
              KEBIASAAN TERBALIK SAAT ENTRY
            </span>
            <span style={{ background: "#DCFCE7", color: "#0F6C3A", borderRadius: 999, padding: "6px 15px", fontSize: 15, fontWeight: 900 }}>
              PSIKOLOGI EKSEKUSI
            </span>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.7}>
          <div style={{ ...crystalShell, padding: 26, transform: `scale(${holdRecoil.scale}) translateY(${holdRecoil.y}px)` }}>
            <div style={{ ...crystalWell, padding: "14px 12px", marginBottom: 20 }}>
              <OhlcStaggerChart
                candles={S4_CANDLES}
                startFrame={18}
                burstFrames={350}
                minP={76}
                maxP={146}
                w={780}
                h={320}
                padR={128}
                zone={{ top: 96, bottom: 78, fill: "rgba(220,38,38,0.13)" }}
                levels={[
                  { p: 136, l: "TP +$40", c: "#15803D", tc: "#0F6C3A", pill: true },
                  { p: 115, l: "CUT +$10", c: "#15803D", tc: "#0F6C3A" },
                  { p: 82, l: "HOLD -$40", c: "#DC2626", tc: "#991B1B", pill: true },
                ]}
                markerIndex={6}
                markerLabel="CUT +$10"
                alertIndex={17}
                alertLabel="HOLD -$40"
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
              <VoSyncedReveal triggerMs={sceneStartMs + 6000} sceneStartMs={sceneStartMs} direction="left">
                <div style={{ ...tileMint, padding: "18px 20px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                    <span style={{ fontSize: 16, fontWeight: 900, color: "#0F6C3A" }}>BARU BIRU SEDIKIT</span>
                    <TrendingUp size={20} color="#15803D" />
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 900, color: "#111815" }}>Buru-buru Tutup +$10</div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#0E5A31", marginTop: 4 }}>Takut harga berbalik arah</div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={sceneStartMs + 10800} sceneStartMs={sceneStartMs} direction="right">
                <div style={{ ...tileRose, padding: "18px 20px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                    <span style={{ fontSize: 16, fontWeight: 900, color: "#991B1B" }}>GILIRAN RUGI</span>
                    <TrendingDown size={20} color="#DC2626" />
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 900, color: "#B91C1C" }}>Ditahan Terus -$40</div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#991B1B", marginTop: 4 }}>Berharap harga memantul</div>
                </div>
              </VoSyncedReveal>
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* ============================================================================
 * SCENE 5 — D20E: 5x2 MATRIX 10-TRADE SIMULATOR (7x +$10 vs 3x -$40 = -$50)
 * ============================================================================ */
export const D20E: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // VO:
  // 42.44s (rel 43f) -> "7 kali menang ... +$10, totalnya $70"
  // 47.50s (rel 195f) -> "3 kali kalah ... rugi $40, total rugi $120"
  // 53.58s (rel 377f) -> "Saldo akun tetap minus $50"
  const winBarProg = momentumStep(frame, 44, 155, "whipInOut");
  const lossBarProg = momentumStep(frame, 196, 330, "whipInOut");
  const netSlam = springStep(frame, 372, fps, STYLE_THEME.springs.pop);
  const netRecoil = impactRecoil(frame, 376, fps, 1.15);

  const winSum = Math.round(70 * winBarProg);
  const lossSum = Math.round(120 * lossBarProg);

  return (
    <CameraRig
      keyframes={[
        { ms: 0, zoom: 0.94, y: 14 },
        { ms: 2000, zoom: 1.04, x: -16, y: -4, curve: "snapInOut" },
        { ms: 7200, zoom: 1.11, x: 18, y: 4, rotateY: -2, curve: "whipInOut" },
        { ms: 12600, zoom: 1.14, x: 0, y: 14, rotateY: 0, curve: "whipInOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.35}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <span style={{ fontSize: 20, fontWeight: 900, letterSpacing: "0.06em", color: "#0F6C3A" }}>
              SIMULASI HITUNGAN 10 TRADE
            </span>
            <span style={{ background: "#DCFCE7", color: "#0F6C3A", borderRadius: 999, padding: "6px 15px", fontSize: 15, fontWeight: 900 }}>
              WIN RATE 70%
            </span>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.7}>
          <div style={{ ...crystalShell, padding: 26, transform: `scale(${netRecoil.scale}) translateY(${netRecoil.y}px)` }}>
            {/* 5x2 Matrix Grid */}
            <div style={{ ...crystalWell, padding: 16, marginBottom: 20 }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12 }}>
                {Array.from({ length: 10 }, (_, idx) => {
                  const isWin = idx < 7;
                  const p = isWin
                    ? graphStagger(frame, 42, 108, idx, 7, fps, "snapInOut", STYLE_THEME.springs.pop)
                    : graphStagger(frame, 195, 125, idx - 7, 3, fps, "snapInOut", STYLE_THEME.springs.pop);
                  return (
                    <div
                      key={idx}
                      style={{
                        ...(isWin ? tileMint : tileRose),
                        padding: "14px 8px",
                        textAlign: "center",
                        opacity: p,
                        transform: `scale(${0.72 + 0.28 * p}) translateY(${(1 - p) * 18}px)`,
                      }}
                    >
                      <div style={{ fontSize: 12, fontWeight: 800, color: isWin ? "#0F6C3A" : "#991B1B" }}>
                        T{idx + 1} • {isWin ? "WIN" : "LOSS"}
                      </div>
                      <div
                        style={{
                          fontSize: 25,
                          fontWeight: 900,
                          color: isWin ? "#111815" : "#B91C1C",
                          fontVariantNumeric: "tabular-nums",
                          marginTop: 2,
                        }}
                      >
                        {isWin ? "+$10" : "-$40"}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Dual Sum Bar Comparison */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
              <div style={{ ...tileMint, padding: "16px 20px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8 }}>
                  <span style={{ fontSize: 16, fontWeight: 900, color: "#0F6C3A" }}>7x MENANG</span>
                  <span style={{ fontSize: 32, fontWeight: 900, color: "#15803D", fontVariantNumeric: "tabular-nums" }}>
                    +${winSum}
                  </span>
                </div>
                <div style={{ height: 12, borderRadius: 999, background: "rgba(15,108,58,0.14)", overflow: "hidden" }}>
                  <div style={{ width: `${58 * winBarProg}%`, height: "100%", borderRadius: 999, background: "#15803D" }} />
                </div>
              </div>

              <div style={{ ...tileRose, padding: "16px 20px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8 }}>
                  <span style={{ fontSize: 16, fontWeight: 900, color: "#991B1B" }}>3x KALAH</span>
                  <span style={{ fontSize: 32, fontWeight: 900, color: "#B91C1C", fontVariantNumeric: "tabular-nums" }}>
                    -${lossSum}
                  </span>
                </div>
                <div style={{ height: 12, borderRadius: 999, background: "rgba(185,28,28,0.14)", overflow: "hidden" }}>
                  <div style={{ width: `${100 * lossBarProg}%`, height: "100%", borderRadius: 999, background: "#DC2626" }} />
                </div>
              </div>
            </div>

            {/* Net Crash Result */}
            <VoSyncedReveal triggerMs={sceneStartMs + 12200} sceneStartMs={sceneStartMs} direction="up" floatAmp={2}>
              <div
                style={{
                  ...tileRose,
                  padding: "20px 26px",
                  border: "2px solid rgba(220,38,38,0.42)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  transform: `scale(${0.92 + 0.08 * netSlam})`,
                }}
              >
                <div>
                  <div style={{ fontSize: 16, fontWeight: 900, color: "#991B1B", letterSpacing: "0.04em" }}>
                    HASIL AKHIR BERSIH
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 900, color: "#111815" }}>
                    $70 Untung − $120 Rugi
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <span style={{ fontSize: 48, fontWeight: 900, color: "#B91C1C", fontVariantNumeric: "tabular-nums" }}>
                    -$50
                  </span>
                  <span style={{ background: "#DC2626", color: "#FFFFFF", borderRadius: 999, padding: "8px 16px", fontSize: 16, fontWeight: 900 }}>
                    TEKOR
                  </span>
                </div>
              </div>
            </VoSyncedReveal>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* ============================================================================
 * SCENE 6 — D20F: DUAL EQUITY LADDER CURVE (-$50 vs +$20)
 * ============================================================================ */
export const D20F: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // VO beats:
  // 55.82s (start): "Bandingkan dengan rasio 1:2" -> Red baseline draws quickly (frames 12..105)
  // 58.06s (rel 82f): "Menang cuma 40% ... 4x untung $80, 6x rugi $10 -> bersih +$20" -> Green R:R curve draws (frames 82..325)
  const redProg = momentumStep(frame, 12, 108, "whipInOut");
  const greenProg = momentumStep(frame, 82, 332, "whipInOut");
  const netPop = springStep(frame, 305, fps, STYLE_THEME.springs.pop);
  const pulse = (Math.sin(frame * 0.22) + 1) * 0.5;

  const redPts = "36,158 106,144 176,130 246,116 316,174 386,160 456,220 526,204 596,190 666,256";
  const greenPts = "36,158 106,176 176,142 246,160 316,122 386,140 456,156 526,112 596,128 666,74";

  const redEndX = interpolate(redProg, [0, 0.35, 0.65, 1], [36, 246, 456, 666]);
  const redEndY = interpolate(redProg, [0, 0.35, 0.65, 1], [158, 116, 220, 256]);
  const greenEndX = interpolate(greenProg, [0, 0.35, 0.72, 1], [36, 246, 526, 666]);
  const greenEndY = interpolate(greenProg, [0, 0.35, 0.72, 1], [158, 160, 112, 74]);

  return (
    <CameraRig
      keyframes={[
        { ms: 0, zoom: 0.94, y: 14 },
        { ms: 3200, zoom: 1.05, x: -16, y: 6, curve: "snapInOut" },
        { ms: 8500, zoom: 1.12, x: 22, y: -10, rotateY: 2, curve: "whipInOut" },
        { ms: 12000, zoom: 1.0, x: 0, y: 0, rotateY: 0, curve: "snapInOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.35}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <span style={{ fontSize: 20, fontWeight: 900, letterSpacing: "0.06em", color: "#0F6C3A" }}>
              PERBANDINGAN KURVA MODAL
            </span>
            <span style={{ background: "#15803D", color: "#FFFFFF", borderRadius: 999, padding: "7px 16px", fontSize: 15, fontWeight: 900 }}>
              RASIO R:R 1:2
            </span>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.7}>
          <div style={{ ...crystalShell, padding: 26 }}>
            <div style={{ ...crystalWell, padding: "14px 14px", marginBottom: 20 }}>
              <svg width={780} height={290} viewBox="0 0 780 290" style={{ width: "100%", height: "auto" }}>
                {/* Zero baseline */}
                <line x1={36} y1={158} x2={680} y2={158} stroke="rgba(17,45,32,0.22)" strokeWidth={1.6} strokeDasharray="6 5" />
                <text x={690} y={163} fontSize={14} fontWeight={800} fill="#5E7266">$0</text>

                {/* Subtle grid lines */}
                <line x1={36} y1={74} x2={680} y2={74} stroke="rgba(21,128,61,0.16)" strokeDasharray="4 4" />
                <line x1={36} y1={256} x2={680} y2={256} stroke="rgba(220,38,38,0.16)" strokeDasharray="4 4" />

                {/* Red Dashed Line: 70% Win Tanpa R:R -> -$50 */}
                <polyline
                  points={redPts}
                  fill="none"
                  stroke="#DC2626"
                  strokeWidth={4}
                  strokeDasharray="10 7"
                  pathLength={1}
                  strokeDashoffset={1 - redProg}
                  opacity={redProg > 0.01 ? 0.9 : 0}
                />
                {redProg > 0.05 && (
                  <>
                    <circle cx={redEndX} cy={redEndY} r={6} fill="#DC2626" stroke="#FFFFFF" strokeWidth={2} />
                    {redProg > 0.9 && (
                      <g transform="translate(674, 240)">
                        <rect x={0} y={0} width={96} height={30} rx={15} fill="#FEE2E2" />
                        <text x={48} y={20} textAnchor="middle" fontSize={15} fontWeight={900} fill="#B91C1C">-$50</text>
                      </g>
                    )}
                  </>
                )}

                {/* Solid Emerald Line: 40% Win R:R 1:2 -> +$20 */}
                <polyline
                  points={greenPts}
                  fill="none"
                  stroke="#15803D"
                  strokeWidth={5.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  pathLength={1}
                  strokeDashoffset={1 - greenProg}
                  opacity={greenProg > 0.01 ? 1 : 0}
                />
                {greenProg > 0.04 && (
                  <>
                    <circle cx={greenEndX} cy={greenEndY} r={11 + pulse * 5} fill="rgba(21,128,61,0.22)" />
                    <circle cx={greenEndX} cy={greenEndY} r={7} fill="#15803D" stroke="#FFFFFF" strokeWidth={2.5} />
                    {greenProg > 0.88 && (
                      <g transform={`translate(674, 56) scale(${0.85 + 0.15 * netPop})`}>
                        <rect x={0} y={0} width={96} height={32} rx={16} fill="#15803D" />
                        <text x={48} y={21} textAnchor="middle" fontSize={16} fontWeight={900} fill="#FFFFFF">+$20</text>
                      </g>
                    )}
                  </>
                )}
              </svg>

              <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 10px 2px", fontSize: 15, fontWeight: 800 }}>
                <span style={{ color: "#B91C1C" }}>-- 70% Win Tanpa R:R (-$50)</span>
                <span style={{ color: "#0F6C3A" }}>— 40% Win R:R 1:2 (+$20 NET)</span>
              </div>
            </div>

            {/* 3 Breakdown Tiles */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <VoSyncedReveal triggerMs={sceneStartMs + 4400} sceneStartMs={sceneStartMs} direction="left">
                <div style={{ ...tileMint, padding: "18px 20px" }}>
                  <div style={{ fontSize: 15, fontWeight: 900, color: "#0F6C3A" }}>4x MENANG (+$20)</div>
                  <div style={{ fontSize: 38, fontWeight: 900, color: "#111815", fontVariantNumeric: "tabular-nums" }}>+$80</div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={sceneStartMs + 7000} sceneStartMs={sceneStartMs} direction="right">
                <div style={{ ...tileRose, padding: "18px 20px" }}>
                  <div style={{ fontSize: 15, fontWeight: 900, color: "#991B1B" }}>6x KALAH (-$10)</div>
                  <div style={{ fontSize: 38, fontWeight: 900, color: "#B91C1C", fontVariantNumeric: "tabular-nums" }}>-$60</div>
                </div>
              </VoSyncedReveal>
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* ============================================================================
 * SCENE 7 — D20G: LIGHT-PORCELAIN iPHONE 9:19.5 + R:R 1:2 PLANNER + CTA
 * ============================================================================ */
export const D20G: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Mini step equity chart inside phone draws from 0% smoothly right at start
  const stepProg = momentumStep(frame, 18, 175, "whipInOut");
  const pulse = (Math.sin(frame * 0.22) + 1) * 0.5;

  // Permanent CTA starts around 74.622s -> rel ms ~7122ms -> frame ~214..232
  const clickStartF = 205;
  const clickTapF = 236;
  const clicked = frame >= clickTapF;
  const pressDip = frame >= clickTapF && frame < clickTapF + 7 ? 0.94 : 1;
  const rippleP = clicked
    ? interpolate(frame - clickTapF, [0, 22], [0, 1], {
        easing: easeCurve("expoOut"),
        extrapolateRight: "clamp",
      })
    : 0;

  // Balanced 10-step equity line inside phone SVG (w=370, h=110): ends cleanly above baseline at +$20
  const eqPts = "14,72 52,82 90,82 128,58 166,68 204,44 242,54 280,64 318,38 356,22";
  const tipX = interpolate(stepProg, [0, 0.35, 0.72, 1], [14, 128, 280, 356]);
  const tipY = interpolate(stepProg, [0, 0.35, 0.72, 1], [72, 58, 64, 22]);

  return (
    <CameraRig
      keyframes={[
        { ms: 0, zoom: 0.94, y: 18 },
        { ms: 2600, zoom: 1.0, y: 0, curve: "snapInOut" },
        { ms: 7200, zoom: 1.08, y: -24, curve: "whipInOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          ...stageCenteredStyle,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <DepthLayer depth={0.78}>
          <div
            style={{
              width: 495,
              aspectRatio: "9 / 19.5",
              position: "relative",
              margin: "0 auto",
            }}
          >
            {/* Outer Dark Titanium Bezel wrapping bright White-Mint screen */}
            <div
              style={{
                width: "100%",
                height: "100%",
                borderRadius: 56,
                padding: 15,
                background: "linear-gradient(155deg, #27322D 0%, #0E1512 52%, #1E2823 100%)",
                boxShadow:
                  "0 36px 76px rgba(10, 30, 20, 0.28), 0 10px 26px rgba(10, 30, 20, 0.16), inset 0 2px 3px rgba(255,255,255,0.28)",
                position: "relative",
                boxSizing: "border-box",
              }}
            >
              {/* Hardware Side Buttons */}
              <div style={{ position: "absolute", left: -4, top: 185, width: 4, height: 52, borderRadius: 2, background: "#2A3630" }} />
              <div style={{ position: "absolute", left: -4, top: 255, width: 4, height: 76, borderRadius: 2, background: "#2A3630" }} />
              <div style={{ position: "absolute", right: -4, top: 225, width: 4, height: 92, borderRadius: 2, background: "#2A3630" }} />

              {/* Bright White-Mint Porcelain iPhone Screen */}
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: 43,
                  background: "linear-gradient(175deg, #F4FBF7 0%, #E2F5EC 100%)",
                  padding: "20px 22px 24px",
                  boxSizing: "border-box",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  overflow: "hidden",
                }}
              >
                {/* iOS Status Bar + Dynamic Island */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 8px" }}>
                  <span style={{ fontSize: 17, fontWeight: 800, color: "#111815" }}>09:15</span>
                  <div style={{ width: 122, height: 32, borderRadius: 999, background: "#0F172A" }} />
                  <span style={{ fontSize: 16, fontWeight: 800, color: "#0F6C3A" }}>5G</span>
                </div>

                {/* Top App Header */}
                <div style={{ ...tileNeutral, padding: "10px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <ShieldCheck size={17} color="#0F6C3A" />
                    <span style={{ fontSize: 14.5, fontWeight: 800, color: "#0F6C3A" }}>TRADING JOURNAL</span>
                  </div>
                  <span style={{ background: "#DCFCE7", color: "#0F6C3A", borderRadius: 999, padding: "4px 10px", fontSize: 12.5, fontWeight: 900 }}>
                    R:R 1:2 AKTIF
                  </span>
                </div>

                {/* Hero Mini Card: R:R Planner + Step Equity Area Chart */}
                <VoSyncedReveal triggerMs={sceneStartMs} sceneStartMs={sceneStartMs} direction="up">
                  <div style={{ ...tileMint, padding: 14 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13.5, fontWeight: 800, color: "#0F6C3A", marginBottom: 4 }}>
                      <span>R:R PLANNER</span>
                      <span style={{ color: "#111815" }}>SL -$10 | TP +$20</span>
                    </div>
                    <div style={{ fontSize: 19, fontWeight: 900, color: "#111815", marginBottom: 8 }}>
                      Jaga Kerugian Tetap Kecil
                    </div>
                    <div style={{ ...crystalWell, padding: 8, borderRadius: 16 }}>
                      <svg width={380} height={120} viewBox="0 0 380 120" style={{ width: "100%", height: "auto", display: "block" }}>
                        <defs>
                          <linearGradient id="eqArea" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="rgba(21,128,61,0.28)" />
                            <stop offset="100%" stopColor="rgba(21,128,61,0.02)" />
                          </linearGradient>
                          <clipPath id="eqReveal">
                            <rect x={0} y={0} width={380 * stepProg} height={120} />
                          </clipPath>
                        </defs>
                        <line x1={14} y1={72} x2={366} y2={72} stroke="rgba(17,45,32,0.18)" strokeDasharray="4 4" />
                        <text x={14} y={64} fontSize={12} fontWeight={800} fill="#5E7266">$0</text>
                        <g clipPath="url(#eqReveal)">
                          <polygon points={`${eqPts} 356,112 14,112`} fill="url(#eqArea)" />
                          <polyline
                            points={eqPts}
                            fill="none"
                            stroke="#15803D"
                            strokeWidth={4}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </g>
                        {stepProg > 0.05 && (
                          <>
                            <circle cx={tipX} cy={tipY} r={8 + pulse * 4} fill="rgba(21,128,61,0.22)" />
                            <circle cx={tipX} cy={tipY} r={5.5} fill="#15803D" stroke="#FFFFFF" strokeWidth={2} />
                            {stepProg > 0.9 && (
                              <g transform="translate(298, 4)">
                                <rect x={0} y={0} width={68} height={22} rx={11} fill="#15803D" />
                                <text x={34} y={15} textAnchor="middle" fontSize={12} fontWeight={900} fill="#FFFFFF">+$20</text>
                              </g>
                            )}
                          </>
                        )}
                      </svg>
                    </div>
                  </div>
                </VoSyncedReveal>

                {/* Two Bottom KPI Cards */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <VoSyncedReveal triggerMs={sceneStartMs + 1400} sceneStartMs={sceneStartMs} direction="left">
                    <div style={{ ...tileNeutral, padding: "10px 12px", textAlign: "center" }}>
                      <div style={{ fontSize: 12.5, fontWeight: 800, color: "#0F6C3A" }}>NET 10 TRADE</div>
                      <div style={{ fontSize: 19, fontWeight: 900, color: "#15803D" }}>+$20 Profit</div>
                    </div>
                  </VoSyncedReveal>
                  <VoSyncedReveal triggerMs={sceneStartMs + 2600} sceneStartMs={sceneStartMs} direction="right">
                    <div style={{ ...tileNeutral, padding: "10px 12px", textAlign: "center" }}>
                      <div style={{ fontSize: 12.5, fontWeight: 800, color: "#5E7266" }}>MIN WIN RATE</div>
                      <div style={{ fontSize: 19, fontWeight: 900, color: "#111815" }}>34% Impas</div>
                    </div>
                  </VoSyncedReveal>
                </div>

                {/* Dupoin Account Badge */}
                <VoSyncedReveal triggerMs={sceneStartMs + 4200} sceneStartMs={sceneStartMs} direction="up">
                  <div style={{ ...tileNeutral, padding: "12px 14px", display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ ...appIconGreen, width: 46, height: 46, fontSize: 19, fontWeight: 900, color: "#FFFFFF" }}>
                      D2
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 18, fontWeight: 900, color: "#111815", display: "flex", alignItems: "center", gap: 5 }}>
                        Dupoin Jakarta 2 <BadgeCheck size={17} color="#15803D" />
                      </div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: "#5E7266" }}>@dupoinjkt2</div>
                    </div>
                    <Target size={20} color="#15803D" />
                  </div>
                </VoSyncedReveal>

                {/* Follow CTA Button + Home Bar */}
                <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "center" }}>
                  <div
                    style={{
                      width: "100%",
                      borderRadius: 18,
                      padding: "16px 20px",
                      background: clicked ? "#0E6937" : "#15803D",
                      color: "#FFFFFF",
                      fontSize: 22,
                      fontWeight: 900,
                      textAlign: "center",
                      position: "relative",
                      overflow: "hidden",
                      transform: `scale(${pressDip})`,
                      boxShadow: "0 10px 24px rgba(14, 105, 55, 0.32)",
                    }}
                  >
                    {clicked && rippleP > 0 && rippleP < 1 && (
                      <div
                        style={{
                          position: "absolute",
                          left: "50%",
                          top: "50%",
                          width: 240 * rippleP,
                          height: 240 * rippleP,
                          transform: "translate(-50%, -50%)",
                          borderRadius: "50%",
                          background: "rgba(255,255,255,0.28)",
                          opacity: 1 - rippleP,
                        }}
                      />
                    )}
                    {clicked ? "Mengikuti @dupoinjkt2 ✓" : "Follow Sekarang"}
                  </div>
                  <div style={{ width: 138, height: 6, borderRadius: 999, background: "rgba(15, 23, 42, 0.2)" }} />
                </div>
              </div>
            </div>

            {/* VirtualCursor clicking Follow button dead-center */}
            <VirtualCursor
              fromX={410}
              fromY={760}
              toX={248}
              toY={976}
              startFrame={clickStartF}
              clickFrame={clickTapF}
            />
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};
