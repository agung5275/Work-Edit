import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AlertTriangle,
  BadgeCheck,
  Clock,
  Cpu,
  Globe,
  Landmark,
  Target,
  TrendingDown,
  TrendingUp,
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
  borderRadius: 34,
  border: "2px solid rgba(255, 255, 255, 0.96)",
  boxShadow:
    "0 28px 64px rgba(17, 45, 32, 0.12), 0 8px 20px rgba(17, 45, 32, 0.05), inset 0 3px 5px rgba(255, 255, 255, 0.98)",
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
  borderRadius: 24,
  border: "1.5px solid rgba(17, 45, 32, 0.08)",
  boxShadow: "0 14px 32px rgba(17, 45, 32, 0.08), inset 0 2px 2px #FFFFFF",
};

const tileMint: React.CSSProperties = {
  background: "linear-gradient(180deg, #EAFBF1 0%, #D9F6E5 100%)",
  borderRadius: 24,
  border: "1.5px solid rgba(34, 197, 94, 0.36)",
  boxShadow: "0 16px 34px rgba(15, 108, 58, 0.11), inset 0 2px 2px rgba(255, 255, 255, 0.94)",
};

const tileRose: React.CSSProperties = {
  background: "linear-gradient(180deg, #FFF0F2 0%, #FDE0E3 100%)",
  borderRadius: 24,
  border: "1.5px solid rgba(220, 38, 38, 0.30)",
  boxShadow: "0 16px 34px rgba(185, 28, 28, 0.11), inset 0 2px 2px rgba(255, 255, 255, 0.94)",
};

const tileEmerald: React.CSSProperties = {
  background: "linear-gradient(135deg, #0E6937 0%, #178248 100%)",
  borderRadius: 30,
  border: "2px solid rgba(255, 255, 255, 0.38)",
  boxShadow: "0 24px 56px rgba(14, 105, 55, 0.28), inset 0 2px 3px rgba(255,255,255,0.3)",
  color: "#FFFFFF",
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
  bg?: string;
  pill?: boolean;
};

/**
 * 18-candle tight organic OHLC chart with strictly candle-gated markers (no phantom floating dots).
 */
const OhlcStaggerChart: React.FC<{
  candles: readonly OhlcTuple[];
  startFrame: number;
  burstFrames: number;
  minP: number;
  maxP: number;
  w?: number;
  h?: number;
  padR?: number;
  levels?: ChartLevel[];
  zone?: { top: number; bottom: number; fill: string };
  markerDot?: { idx: number; triggerFrame: number; color?: string };
  secondDot?: { idx: number; triggerFrame: number; color?: string };
}> = ({
  candles,
  startFrame,
  burstFrames,
  minP,
  maxP,
  w = 780,
  h = 330,
  padR = 114,
  levels = [],
  zone,
  markerDot,
  secondDot,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const padL = 16;
  const padY = 18;
  const plotW = w - padL - padR;
  const plotH = h - padY * 2;
  const py = (p: number) => padY + (1 - (p - minP) / Math.max(1, maxP - minP)) * plotH;
  const step = plotW / candles.length;
  const bodyW = Math.max(9, step * 0.7);
  const pulse = (Math.sin(frame * 0.22) + 1) * 0.5;
  const guideProg = momentumStep(frame, startFrame, startFrame + Math.round(burstFrames * 0.55), "whipInOut");

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ width: "100%", height: "auto", display: "block" }}>
      {zone && (
        <rect
          x={padL}
          y={py(zone.top)}
          width={plotW * guideProg}
          height={Math.max(8, py(zone.bottom) - py(zone.top))}
          rx={6}
          fill={zone.fill}
        />
      )}

      {[0.22, 0.5, 0.78].map((r, i) => (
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
          <g key={i} opacity={guideProg}>
            <line
              x1={padL}
              y1={y}
              x2={padL + plotW * guideProg}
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
                fill={lv.bg || (lv.c === "#DC2626" ? "#FEE2E2" : "#DCFCE7")}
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
            <line x1={cx} y1={py(hi)} x2={cx} y2={py(lo)} stroke={col} strokeWidth={2.3} strokeLinecap="round" />
            <rect x={cx - bodyW / 2} y={bTop} width={bodyW} height={bh} rx={2.5} fill={col} />
          </g>
        );
      })}

      {markerDot && (() => {
        const candleGrow = graphStagger(frame, startFrame, burstFrames, markerDot.idx, candles.length, fps, "snapInOut", STYLE_THEME.springs.pop);
        const gate = interpolate(candleGrow, [0.7, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const mp = springStep(frame, markerDot.triggerFrame, fps, STYLE_THEME.springs.pop) * gate;
        if (mp <= 0.04) return null;
        const mc = candles[markerDot.idx];
        const mx = padL + (markerDot.idx + 0.5) * step;
        const my = py(mc[3]);
        const col = markerDot.color || "#DC2626";
        return (
          <g opacity={mp} transform={`translate(${mx}, ${my}) scale(${mp}) translate(${-mx}, ${-my})`}>
            <circle cx={mx} cy={my} r={12 + pulse * 6} fill={col === "#DC2626" ? "rgba(220,38,38,0.22)" : "rgba(21,128,61,0.22)"} />
            <circle cx={mx} cy={my} r={6.5} fill={col} stroke="#FFFFFF" strokeWidth={2.2} />
          </g>
        );
      })()}

      {secondDot && (() => {
        const candleGrow = graphStagger(frame, startFrame, burstFrames, secondDot.idx, candles.length, fps, "snapInOut", STYLE_THEME.springs.pop);
        const gate = interpolate(candleGrow, [0.7, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const sp = springStep(frame, secondDot.triggerFrame, fps, STYLE_THEME.springs.pop) * gate;
        if (sp <= 0.04) return null;
        const sc = candles[secondDot.idx];
        const sx = padL + (secondDot.idx + 0.5) * step;
        const sy = py(sc[3]);
        const col = secondDot.color || "#15803D";
        return (
          <g opacity={sp} transform={`translate(${sx}, ${sy}) scale(${sp}) translate(${-sx}, ${-sy})`}>
            <circle cx={sx} cy={sy} r={12 + pulse * 6} fill="rgba(21,128,61,0.22)" />
            <circle cx={sx} cy={sy} r={6.5} fill={col} stroke="#FFFFFF" strokeWidth={2.2} />
          </g>
        );
      })()}
    </svg>
  );
};

/* ============================================================================
 * SCENE 1 — D21A: FLOATING HOLIDAY CLOCK + SHOCK SLAB (0ms - 8833ms)
 * NO monolithic outer box! True asymmetric layered layout with edge clock + 3D tilt.
 * ============================================================================ */
export const D21A: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // VO: 0-4.9s ("Banyak trader mengira pasar semalam mati kutu... tutup cepat jelang Natal")
  // 5.0-8.6s ("Padahal kalau kamu lengah, posisi kamu bisa langsung kena kejutan besar")
  const clockProg = momentumStep(frame, 4, 128, "whipInOut");
  const surgeNum = Math.round(50 * momentumStep(frame, 145, 222, "whipInOut"));
  const shockRecoil = impactRecoil(frame, 165, fps, 1.05);
  const pulse = (Math.sin(frame * 0.22) + 1) * 0.5;
  const handAngleDeg = -90 + 240 * clockProg;
  const handRad = (handAngleDeg * Math.PI) / 180;
  const hx = 140 + Math.cos(handRad) * 82;
  const hy = 140 + Math.sin(handRad) * 82;

  return (
    <CameraRig
      keyframes={[
        { ms: 0, zoom: 0.94, y: 18, rotateX: 3 },
        { ms: 2600, zoom: 1.04, x: -24, y: 0, rotateX: 0, rotateY: 2.5, curve: "snapInOut" },
        { ms: 6200, zoom: 1.12, x: 26, y: -6, rotateY: -2.5, curve: "whipInOut" },
        { ms: 8500, zoom: 1.02, x: 0, y: 0, rotateY: 0, curve: "snapInOut" },
      ]}
    >
      <CameraParallaxBackdrop />

      {/* Giant ambient display anchor on deep background plane */}
      <DepthLayer depth={0.16}>
        <div
          style={{
            position: "absolute",
            top: 455,
            left: -20,
            fontSize: 210,
            fontWeight: 900,
            color: "rgba(15, 108, 58, 0.065)",
            letterSpacing: "-0.04em",
            lineHeight: 0.9,
            userSelect: "none",
          }}
        >
          01:00
        </div>
      </DepthLayer>

      <div style={{ ...stageCenteredStyle, perspective: 1100 }}>
        {/* Header strip floating free (no wrapper shell) */}
        <DepthLayer depth={0.35}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ ...appIconGreen, width: 38, height: 38, borderRadius: 12 }}>
                <Clock size={20} color="#FFFFFF" />
              </div>
              <span style={{ fontSize: 20, fontWeight: 900, letterSpacing: "0.06em", color: "#0F6C3A" }}>
                SESI MALAM NATAL • 24 DES
              </span>
            </div>
            <span style={{ background: "#FEE2E2", color: "#B91C1C", borderRadius: 999, padding: "7px 16px", fontSize: 16, fontWeight: 900 }}>
              TUTUP 01:00 WIB
            </span>
          </div>
        </DepthLayer>

        {/* Two detached asymmetric slabs floating in 3D space */}
        <DepthLayer depth={0.68}>
          <div style={{ display: "grid", gridTemplateColumns: "0.9fr 1.1fr", gap: 20, alignItems: "stretch" }}>
            {/* LEFT: Edge-anchored Holiday Session Dial Card */}
            <VoSyncedReveal triggerMs={0} direction="left" floatAmp={4}>
              <div
                style={{
                  ...tileNeutral,
                  padding: "24px 16px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "space-between",
                  height: "100%",
                  transform: "perspective(900px) rotateY(7deg)",
                }}
              >
                <div style={{ fontSize: 15, fontWeight: 900, color: "#5E7266", letterSpacing: "0.05em" }}>
                  DURASI PERDAGANGAN
                </div>
                <svg width={240} height={240} viewBox="0 0 280 280" style={{ width: "100%", maxWidth: 240, height: "auto" }}>
                  <circle cx={140} cy={140} r={108} fill="rgba(21,128,61,0.06)" stroke="rgba(15,108,58,0.16)" strokeWidth={18} />
                  <circle
                    cx={140}
                    cy={140}
                    r={108}
                    fill="none"
                    stroke="#15803D"
                    strokeWidth={18}
                    strokeDasharray={`${2 * Math.PI * 108 * 0.68 * clockProg} ${2 * Math.PI * 108}`}
                    strokeLinecap="round"
                    transform="rotate(-90 140 140)"
                  />
                  <line x1={140} y1={140} x2={hx} y2={hy} stroke="#111815" strokeWidth={7} strokeLinecap="round" />
                  <circle cx={140} cy={140} r={11} fill="#111815" />
                  <circle cx={hx} cy={hy} r={7 + pulse * 3} fill="#DC2626" />
                </svg>
                <div style={{ fontSize: 22, fontWeight: 900, color: "#111815" }}>Tutup Lebih Awal</div>
              </div>
            </VoSyncedReveal>

            {/* RIGHT: Floating +$50/oz Shock Slab reacting cleanly at 5s */}
            <VoSyncedReveal triggerMs={4600} direction="right" floatAmp={3}>
              <div
                style={{
                  ...tileMint,
                  padding: "26px 22px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  height: "100%",
                  border: "2px solid rgba(21,128,61,0.42)",
                  transform: `perspective(900px) rotateY(-6deg) scale(${shockRecoil.scale}) translateY(${shockRecoil.y}px)`,
                }}
              >
                <div>
                  <span style={{ background: "#15803D", color: "#FFFFFF", borderRadius: 999, padding: "5px 14px", fontSize: 13.5, fontWeight: 900 }}>
                    VOLUME TIPIS ≠ DIAM
                  </span>
                  <div style={{ fontSize: 60, fontWeight: 900, color: "#0F6C3A", marginTop: 14, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>
                    +${surgeNum}
                  </div>
                  <div style={{ fontSize: 17, fontWeight: 800, color: "#0E5A31", marginTop: 4 }}>per ons Emas</div>
                </div>

                <div style={{ ...tileNeutral, padding: "14px 16px", marginTop: 16 }}>
                  <div style={{ fontSize: 14, fontWeight: 900, color: "#5E7266" }}>PERGERAKAN PENUTUPAN</div>
                  <div style={{ fontSize: 19, fontWeight: 900, color: "#111815", marginTop: 2 }}>
                    Pantulan Kilat Saat Ritel Lengah
                  </div>
                </div>
              </div>
            </VoSyncedReveal>
          </div>
        </DepthLayer>

        {/* Foreground detached Rose Alert Pill */}
        <DepthLayer depth={0.95}>
          <VoSyncedReveal triggerMs={5200} direction="up" floatAmp={2}>
            <div
              style={{
                ...tileRose,
                marginTop: 22,
                padding: "18px 24px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                border: "2px solid rgba(220,38,38,0.36)",
                transform: `scale(${shockRecoil.scale}) translateY(${shockRecoil.y}px)`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <AlertTriangle size={26} color="#DC2626" />
                <span style={{ fontSize: 23, fontWeight: 900, color: "#111815" }}>
                  Lengah = Kena Kejutan Pembukaan!
                </span>
              </div>
              <span style={{ background: "#DC2626", color: "#FFFFFF", borderRadius: 999, padding: "7px 16px", fontSize: 15, fontWeight: 900 }}>
                WASPADA
              </span>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* ============================================================================
 * SCENE 2 — D21B: 3D DETACHED MACRO SLABS (US 10Y 5,03% vs DXY 106,26)
 * 8833ms - 21250ms (12.80s) -> covers Question + US10Y 5.03% + DXY 106.26
 * ============================================================================ */
export const D21B: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // VO beats inside 12.80s S2:
  // 0-3.8s ("Memangnya apa yang terjadi... berita lagi sepi?") -> Question Header glows cleanly
  // 5.2-9.5s (frames 155..275): "Imbal hasil obligasi AS 10 tahun berat di 5,03 persen" -> US10Y yield bars & counter sweep 0->5.03%
  // 9.6-12.5s (frames 285..365): "Dan indeks dolar bertahan di 106,26" -> DXY polyline & counter sweep smoothly
  const qPop = springStep(frame, 8, fps, STYLE_THEME.springs.pop);
  const yieldProg = momentumStep(frame, 132, 224, "whipInOut");
  const dxyProg = momentumStep(frame, 232, 312, "whipInOut");

  const yieldStr = (5.03 * yieldProg).toFixed(2).replace(".", ",");
  const dxyVal = (106.26 * interpolate(dxyProg, [0, 1], [0.96, 1])).toFixed(2).replace(".", ",");
  const barHeights = [0.42, 0.62, 0.78, 0.96];
  const pulse = (Math.sin(frame * 0.22) + 1) * 0.5;
  const dxyCx = interpolate(dxyProg, [0, 1], [14, 300]);
  const dxyCy = interpolate(dxyProg, [0, 0.4, 0.7, 1], [34, 24, 42, 54]);

  return (
    <CameraRig
      keyframes={[
        { ms: 0, zoom: 0.94, y: 16 },
        { ms: 3400, zoom: 1.0, y: 0, curve: "snapInOut" },
        { ms: 6800, zoom: 1.1, x: -24, y: 4, rotateY: 2.5, curve: "whipInOut" },
        { ms: 10200, zoom: 1.1, x: 24, y: 4, rotateY: -2.5, curve: "whipInOut" },
        { ms: 12200, zoom: 1.01, x: 0, y: 0, rotateY: 0, curve: "snapInOut" },
      ]}
    >
      <CameraParallaxBackdrop />

      {/* Deep background numeric tension */}
      <DepthLayer depth={0.16}>
        <div
          style={{
            position: "absolute",
            top: 470,
            right: -10,
            fontSize: 196,
            fontWeight: 900,
            color: "rgba(220, 38, 38, 0.055)",
            letterSpacing: "-0.04em",
            userSelect: "none",
          }}
        >
          5,03%
        </div>
      </DepthLayer>

      <div style={{ ...stageCenteredStyle, perspective: 1200 }}>
        {/* Question Header Badge right at 0s–4s */}
        <DepthLayer depth={0.4}>
          <div
            style={{
              ...tileNeutral,
              padding: "16px 24px",
              marginBottom: 22,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              transform: `scale(${0.9 + 0.1 * qPop})`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Globe size={22} color="#0F6C3A" />
              <span style={{ fontSize: 20, fontWeight: 900, color: "#111815" }}>
                Berita AS Sepi — Kok Tetap Berat?
              </span>
            </div>
            <span style={{ background: "#DCFCE7", color: "#0F6C3A", borderRadius: 999, padding: "5px 14px", fontSize: 14, fontWeight: 900 }}>
              CEK DATA
            </span>
          </div>
        </DepthLayer>

        {/* Two detached 3D Perspective Macro Slabs (NO outer shell) */}
        <DepthLayer depth={0.75}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
            {/* LEFT: US 10Y YIELD 5,03% tilted slab */}
            <VoSyncedReveal triggerMs={sceneStartMs + 3800} sceneStartMs={sceneStartMs} direction="left" floatAmp={4}>
              <div
                style={{
                  ...tileRose,
                  padding: "26px 22px",
                  border: "2px solid rgba(220,38,38,0.34)",
                  transform: "perspective(1000px) rotateY(8deg)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 15, fontWeight: 900, color: "#991B1B" }}>US 10Y YIELD</span>
                  <TrendingUp size={20} color="#DC2626" />
                </div>
                <div style={{ fontSize: 64, fontWeight: 900, color: "#B91C1C", margin: "10px 0 14px", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>
                  {yieldStr}%
                </div>

                <div style={{ ...crystalWell, padding: "14px 12px", background: "rgba(255,255,255,0.72)", display: "flex", alignItems: "flex-end", gap: 10, height: 120 }}>
                  {barHeights.map((bh, idx) => {
                    const g = graphStagger(frame, 145, 95, idx, barHeights.length, fps, "snapInOut", STYLE_THEME.springs.pop);
                    return (
                      <div
                        key={idx}
                        style={{
                          flex: 1,
                          height: `${bh * 100 * g}%`,
                          borderRadius: 8,
                          background: idx === 3 ? "#DC2626" : "rgba(220,38,38,0.45)",
                        }}
                      />
                    );
                  })}
                </div>
                <div style={{ fontSize: 15, fontWeight: 800, color: "#991B1B", marginTop: 12 }}>
                  OBLIGASI MASIH BERAT
                </div>
              </div>
            </VoSyncedReveal>

            {/* RIGHT: DXY 106,26 tilted slab */}
            <VoSyncedReveal triggerMs={sceneStartMs + 7200} sceneStartMs={sceneStartMs} direction="right" floatAmp={4}>
              <div
                style={{
                  ...tileNeutral,
                  padding: "26px 22px",
                  border: "2px solid rgba(15,108,58,0.22)",
                  transform: "perspective(1000px) rotateY(-8deg)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 15, fontWeight: 900, color: "#5E7266" }}>DXY INDEX</span>
                  <span style={{ background: "#FEE2E2", color: "#B91C1C", borderRadius: 999, padding: "3px 10px", fontSize: 13, fontWeight: 900 }}>
                    -0,10%
                  </span>
                </div>
                <div style={{ fontSize: 58, fontWeight: 900, color: "#111815", margin: "10px 0 14px", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>
                  {dxyVal}
                </div>

                <div style={{ ...crystalWell, padding: "12px 10px", height: 120, display: "flex", alignItems: "center" }}>
                  <svg width={312} height={90} viewBox="0 0 312 90" style={{ width: "100%", height: "auto" }}>
                    <polyline
                      points="14,34 86,26 158,38 228,32 300,54"
                      fill="none"
                      stroke="#15803D"
                      strokeWidth={5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      pathLength={1}
                      strokeDashoffset={1 - dxyProg}
                    />
                    {dxyProg > 0.05 && (
                      <>
                        <circle cx={dxyCx} cy={dxyCy} r={10 + pulse * 5} fill="rgba(21,128,61,0.22)" />
                        <circle cx={dxyCx} cy={dxyCy} r={6} fill="#15803D" stroke="#FFFFFF" strokeWidth={2} />
                      </>
                    )}
                  </svg>
                </div>
                <div style={{ fontSize: 15, fontWeight: 800, color: "#0F6C3A", marginTop: 12 }}>
                  BERTAHAN DI ATAS 106
                </div>
              </div>
            </VoSyncedReveal>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.9}>
          <VoSyncedReveal triggerMs={sceneStartMs + 9500} sceneStartMs={sceneStartMs} direction="up" floatAmp={2}>
            <div style={{ ...tileMint, marginTop: 20, padding: "16px 24px", textAlign: "center" }}>
              <span style={{ fontSize: 20, fontWeight: 900, color: "#0F6C3A" }}>
                Wajar banyak mengira emas bakal terkunci lesu...
              </span>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* ============================================================================
 * SCENE 3 — D21C: GIANT BACKGROUND 7.430 + FLOATING EMERALD S&P + TECH TILES
 * 21250ms - 28600ms (7.80s) -> NO outer white box! Floating Bento depth layers!
 * ============================================================================ */
export const D21C: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // VO: "Tapi di penutupan tipis, faktanya berbalik. Indeks Wall Street naik 0,71% ke 7.430."
  const spProg = momentumStep(frame, 48, 172, "whipInOut");
  const spVal = Math.round(7378 + 52.93 * spProg).toLocaleString("id-ID");
  const pctStr = (0.71 * spProg).toFixed(2).replace(".", ",");
  const recoil = impactRecoil(frame, 88, fps, 0.9);
  const tech = [
    { t: "META", c: "+1,4%", bar: 0.92 },
    { t: "AAPL", c: "+1,1%", bar: 0.78 },
    { t: "MSFT", c: "+0,9%", bar: 0.68 },
    { t: "GOOG", c: "+0,8%", bar: 0.62 },
  ];

  return (
    <CameraRig
      keyframes={[
        { ms: 0, zoom: 0.94, y: 16 },
        { ms: 2600, zoom: 1.07, x: -12, y: -6, rotateY: 2, curve: "whipInOut" },
        { ms: 5600, zoom: 1.12, x: 16, y: 6, rotateY: -2, curve: "snapInOut" },
        { ms: 7500, zoom: 1.02, x: 0, y: 0, rotateY: 0, curve: "snapInOut" },
      ]}
    >
      <CameraParallaxBackdrop />

      {/* Giant Backdrop Number Layer */}
      <DepthLayer depth={0.16}>
        <div
          style={{
            position: "absolute",
            top: 430,
            left: 50,
            right: 50,
            textAlign: "center",
            fontSize: 215,
            fontWeight: 900,
            color: "rgba(15, 108, 58, 0.075)",
            letterSpacing: "-0.04em",
            lineHeight: 0.9,
            userSelect: "none",
          }}
        >
          7.430
        </div>
      </DepthLayer>

      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.35}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <span style={{ fontSize: 20, fontWeight: 900, letterSpacing: "0.06em", color: "#0F6C3A" }}>
              FAKTA PENUTUPAN BERBALIK
            </span>
            <span style={{ background: "#15803D", color: "#FFFFFF", borderRadius: 999, padding: "7px 16px", fontSize: 15, fontWeight: 900 }}>
              WALL STREET RALLY
            </span>
          </div>
        </DepthLayer>

        {/* Elevated Deep-Emerald S&P 500 Hero Slab */}
        <DepthLayer depth={0.72}>
          <div
            style={{
              ...tileEmerald,
              padding: "28px 30px",
              marginBottom: 22,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              transform: `scale(${recoil.scale}) translateY(${recoil.y}px)`,
            }}
          >
            <div>
              <div style={{ fontSize: 15, fontWeight: 800, color: "#A7F3D0", letterSpacing: "0.06em" }}>
                S&amp;P 500 • PENUTUPAN 24 DES
              </div>
              <div style={{ fontSize: 72, fontWeight: 900, color: "#FFFFFF", fontVariantNumeric: "tabular-nums", lineHeight: 1.05, marginTop: 4 }}>
                {spVal}
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <span
                style={{
                  background: "#FFFFFF",
                  color: "#0E6937",
                  borderRadius: 999,
                  padding: "8px 18px",
                  fontSize: 26,
                  fontWeight: 900,
                  display: "inline-block",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                +{pctStr}%
              </span>
              <div style={{ fontSize: 16, fontWeight: 800, color: "#A7F3D0", marginTop: 8 }}>+52,49 Poin</div>
            </div>
          </div>
        </DepthLayer>

        {/* 4 Independent Floating Tech Heatmap Tiles (NO outer enclosing card) */}
        <DepthLayer depth={0.92}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 18 }}>
            {tech.map((item, idx) => {
              const p = graphStagger(frame, 74, 78, idx, tech.length, fps, "snapInOut", STYLE_THEME.springs.pop);
              return (
                <div
                  key={idx}
                  style={{
                    ...tileMint,
                    padding: "18px 12px",
                    textAlign: "center",
                    opacity: p,
                    transform: `translateY(${(1 - p) * 28}px) scale(${0.86 + 0.14 * p})`,
                  }}
                >
                  <div style={{ fontSize: 17, fontWeight: 900, color: "#111815" }}>{item.t}</div>
                  <div style={{ fontSize: 25, fontWeight: 900, color: "#15803D", margin: "6px 0 8px" }}>{item.c}</div>
                  <div style={{ height: 7, borderRadius: 999, background: "rgba(15,108,58,0.14)", overflow: "hidden" }}>
                    <div style={{ width: `${item.bar * 100 * p}%`, height: "100%", borderRadius: 999, background: "#15803D" }} />
                  </div>
                </div>
              );
            })}
          </div>

          <VoSyncedReveal triggerMs={sceneStartMs + 3400} sceneStartMs={sceneStartMs} direction="up" floatAmp={2}>
            <div style={{ ...tileNeutral, padding: "16px 22px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 19, fontWeight: 900, color: "#111815" }}>
                Profit-Taking DXY Dorong Reli Saham &amp; Komoditas
              </span>
              <span style={{ background: "#DCFCE7", color: "#0F6C3A", borderRadius: 999, padding: "6px 14px", fontSize: 14, fontWeight: 900 }}>
                RISK ON
              </span>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* ============================================================================
 * SCENE 4 — D21D: GOLD 18-CANDLE REBOUND ($3,606 -> $3,656)
 * 28600ms - 38120ms (10.00s) -> Giant backdrop $3,656 + full crystal chart + live surge pill
 * ============================================================================ */
const GOLD_18: readonly OhlcTuple[] = [
  [3630, 3634, 3622, 3624],
  [3624, 3626, 3616, 3618],
  [3618, 3621, 3610, 3612],
  [3612, 3615, 3606, 3608], // idx 3: flush $3,606 low
  [3608, 3611, 3605, 3609],
  [3609, 3616, 3607, 3615],
  [3615, 3624, 3614, 3623],
  [3623, 3627, 3619, 3620],
  [3620, 3630, 3618, 3628],
  [3628, 3638, 3627, 3636],
  [3636, 3640, 3631, 3633],
  [3633, 3642, 3632, 3641],
  [3641, 3649, 3639, 3648],
  [3648, 3651, 3643, 3645],
  [3645, 3654, 3644, 3652],
  [3652, 3659, 3649, 3657],
  [3657, 3661, 3652, 3654],
  [3654, 3658, 3651, 3656], // idx 17: close $3,656
];

export const D21D: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // VO: 28.6-32.8s ("sempat tertekan di 3.606 dolar") -> flush hits at frame ~75
  // 33.0-37.9s ("justru melesat hampir 50 dolar ke 3.656 dolar per ons") -> stair surge frames 115..255
  const surgeProg = momentumStep(frame, 118, 252, "whipInOut");
  const livePrice = Math.round(3606 + 50 * surgeProg).toLocaleString("id-ID");
  const surgeRecoil = impactRecoil(frame, 200, fps, 0.95);

  return (
    <CameraRig
      keyframes={[
        { ms: 0, zoom: 0.94, y: 16 },
        { ms: 3200, zoom: 1.09, x: -28, y: 14, rotateY: 2.5, curve: "snapInOut" },
        { ms: 7200, zoom: 1.12, x: 26, y: -10, rotateY: -2.5, curve: "whipInOut" },
        { ms: 9600, zoom: 1.02, x: 0, y: 0, rotateY: 0, curve: "snapInOut" },
      ]}
    >
      <CameraParallaxBackdrop />

      {/* Giant Backdrop Numeral $3,656 */}
      <DepthLayer depth={0.16}>
        <div
          style={{
            position: "absolute",
            top: 430,
            left: 30,
            right: 30,
            textAlign: "center",
            fontSize: 190,
            fontWeight: 900,
            color: "rgba(15, 108, 58, 0.065)",
            letterSpacing: "-0.04em",
            userSelect: "none",
          }}
        >
          $3.656
        </div>
      </DepthLayer>

      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.35}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <span style={{ fontSize: 20, fontWeight: 900, letterSpacing: "0.06em", color: "#0F6C3A" }}>
              XAU/USD • REBOUND SESI 24 DES
            </span>
            <span style={{ background: "#15803D", color: "#FFFFFF", borderRadius: 999, padding: "7px 16px", fontSize: 16, fontWeight: 900 }}>
              +${Math.round(50 * surgeProg)}/oz
            </span>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.7}>
          <div style={{ ...crystalShell, padding: 26, transform: `scale(${surgeRecoil.scale}) translateY(${surgeRecoil.y}px)` }}>
            <div style={{ ...crystalWell, padding: "14px 12px", marginBottom: 18 }}>
              <OhlcStaggerChart
                candles={GOLD_18}
                startFrame={6}
                burstFrames={242}
                minP={3600}
                maxP={3665}
                h={340}
                padR={106}
                zone={{ top: 3610, bottom: 3604, fill: "rgba(220,38,38,0.14)" }}
                levels={[
                  { p: 3656, l: "$3.656", c: "#15803D", tc: "#0F6C3A", bg: "#DCFCE7", pill: true },
                  { p: 3606, l: "$3.606", c: "#DC2626", tc: "#991B1B", bg: "#FEE2E2", pill: true },
                ]}
                markerDot={{ idx: 3, triggerFrame: 45, color: "#DC2626" }}
                secondDot={{ idx: 17, triggerFrame: 235, color: "#15803D" }}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <VoSyncedReveal triggerMs={sceneStartMs + 1600} sceneStartMs={sceneStartMs} direction="left">
                <div style={{ ...tileRose, padding: "16px 20px" }}>
                  <div style={{ fontSize: 14, fontWeight: 900, color: "#991B1B" }}>TERTEKAN AWAL</div>
                  <div style={{ fontSize: 34, fontWeight: 900, color: "#B91C1C" }}>$3.606</div>
                </div>
              </VoSyncedReveal>
              <VoSyncedReveal triggerMs={sceneStartMs + 4200} sceneStartMs={sceneStartMs} direction="right">
                <div style={{ ...tileMint, padding: "16px 20px" }}>
                  <div style={{ fontSize: 14, fontWeight: 900, color: "#0F6C3A" }}>PENUTUPAN MELESAT</div>
                  <div style={{ fontSize: 34, fontWeight: 900, color: "#15803D", fontVariantNumeric: "tabular-nums" }}>
                    ${livePrice}
                  </div>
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
 * SCENE 5 — D21E: EDGE-CROPPED GIANT 82% BOJ DIAL + KAZUO UEDA POLICY BRIEF
 * 38120ms - 48133ms (10.37s) -> Break layout completely with edge-cropped dial on right!
 * ============================================================================ */
export const D21E: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // VO: 38.3-45.8s ("Bos Bank Sentral Jepang, Kazuo Ueda... lemahnya yen & belanja teknologi memicu inflasi")
  // 46.0-47.8s ("Membuka peluang suku bunga naik lagi") -> Giant dial sweeps to 82% cleanly around frames 150..275!
  const driverProg = momentumStep(frame, 68, 195, "whipInOut");
  const hikeProg = momentumStep(frame, 120, 275, "whipInOut");
  const hikePct = Math.round(82 * hikeProg);
  const r = 190;
  const circum = 2 * Math.PI * r;
  const arcLen = circum * 0.65 * hikeProg;
  const recoil = impactRecoil(frame, 238, fps, 0.9);
  const pulse = (Math.sin(frame * 0.22) + 1) * 0.5;

  return (
    <CameraRig
      keyframes={[
        { ms: 0, zoom: 0.94, y: 14 },
        { ms: 3400, zoom: 1.06, x: -20, y: -4, rotateY: 2, curve: "snapInOut" },
        { ms: 7600, zoom: 1.12, x: 24, y: 6, rotateY: -2, curve: "whipInOut" },
        { ms: 9800, zoom: 1.02, x: 0, y: 0, rotateY: 0, curve: "snapInOut" },
      ]}
    >
      <CameraParallaxBackdrop />

      {/* EDGE-CROPPED GIANT 82% BOJ HAWKISH DIAL OVERLAPPING RIGHT CANVAS EDGE */}
      <DepthLayer depth={0.48}>
        <div
          style={{
            position: "absolute",
            right: -195,
            top: 560,
            width: 530,
            height: 530,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(255,255,255,0.92) 48%, rgba(253,224,227,0.85) 100%)",
            boxShadow: "0 30px 70px rgba(185, 28, 28, 0.16), inset 0 4px 10px #FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg width={490} height={490} viewBox="0 0 490 490">
            <circle
              cx={245}
              cy={245}
              r={205}
              fill="none"
              stroke="rgba(220,38,38,0.16)"
              strokeWidth={26}
              strokeDasharray={`${2 * Math.PI * 205 * 0.65} ${2 * Math.PI * 205}`}
              strokeLinecap="round"
              transform="rotate(145 245 245)"
            />
            <circle
              cx={245}
              cy={245}
              r={205}
              fill="none"
              stroke="#DC2626"
              strokeWidth={26}
              strokeDasharray={`${2 * Math.PI * 205 * 0.65 * hikeProg} ${2 * Math.PI * 205}`}
              strokeLinecap="round"
              transform="rotate(145 245 245)"
            />
          </svg>
          <div style={{ position: "absolute", left: 104, textAlign: "left" }}>
            <div style={{ fontSize: 15.5, fontWeight: 900, color: "#991B1B", letterSpacing: "0.06em" }}>PELUANG HIKE</div>
            <div style={{ fontSize: 74, fontWeight: 900, color: "#B91C1C", lineHeight: 0.95, fontVariantNumeric: "tabular-nums" }}>
              {hikePct}%
            </div>
            <div style={{ fontSize: 14.5, fontWeight: 800, color: "#111815", marginTop: 4 }}>
              BoJ Suku Bunga Naik
            </div>
          </div>
        </div>
      </DepthLayer>

      {/* Left Column Policy Brief & AI/Yen Drivers (No outer white card wrapping whole screen) */}
      <div
        style={{
          position: "absolute",
          left: 84,
          width: 575,
          top: 430,
          bottom: 340,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 18,
        }}
      >
        <DepthLayer depth={0.75}>
          <VoSyncedReveal triggerMs={sceneStartMs} sceneStartMs={sceneStartMs} direction="left" floatAmp={3}>
            <div style={{ ...tileEmerald, padding: "24px 26px", transform: `scale(${recoil.scale}) translateY(${recoil.y}px)` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                <Landmark size={20} color="#A7F3D0" />
                <span style={{ fontSize: 14.5, fontWeight: 800, color: "#A7F3D0", letterSpacing: "0.06em" }}>
                  TOKYO • PIDATO AKHIR TAHUN
                </span>
              </div>
              <div style={{ fontSize: 32, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.12 }}>
                Gubernur BoJ Kazuo Ueda
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>

        <DepthLayer depth={0.88}>
          <VoSyncedReveal triggerMs={sceneStartMs + 2800} sceneStartMs={sceneStartMs} direction="left" floatAmp={2}>
            <div style={{ ...tileNeutral, padding: "20px 22px", marginBottom: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Cpu size={20} color="#15803D" />
                  <span style={{ fontSize: 20, fontWeight: 900, color: "#111815" }}>Belanja AI &amp; Chip</span>
                </div>
                <span style={{ fontSize: 18, fontWeight: 900, color: "#15803D" }}>MEMICU BIAYA</span>
              </div>
              <div style={{ height: 12, borderRadius: 999, background: "rgba(15,108,58,0.12)", overflow: "hidden" }}>
                <div style={{ width: `${78 * driverProg}%`, height: "100%", borderRadius: 999, background: "#15803D" }} />
              </div>
            </div>
          </VoSyncedReveal>

          <VoSyncedReveal triggerMs={sceneStartMs + 4200} sceneStartMs={sceneStartMs} direction="left" floatAmp={2}>
            <div style={{ ...tileRose, padding: "20px 22px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <span style={{ fontSize: 20, fontWeight: 900, color: "#111815" }}>Kurs Yen Lemah</span>
                <span style={{ fontSize: 18, fontWeight: 900, color: "#B91C1C" }}>161,80–162</span>
              </div>
              <div style={{ height: 12, borderRadius: 999, background: "rgba(220,38,38,0.15)", overflow: "hidden" }}>
                <div style={{ width: `${88 * driverProg}%`, height: "100%", borderRadius: 999, background: "#DC2626" }} />
              </div>
            </div>
          </VoSyncedReveal>

          <VoSyncedReveal triggerMs={sceneStartMs + 7200} sceneStartMs={sceneStartMs} direction="up">
            <div
              style={{
                ...tileRose,
                marginTop: 14,
                padding: "16px 20px",
                border: "2px solid rgba(220,38,38,0.38)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span style={{ fontSize: 19, fontWeight: 900, color: "#991B1B" }}>Peluang Hike Lanjutan</span>
              <span
                style={{
                  width: 14 + pulse * 4,
                  height: 14 + pulse * 4,
                  borderRadius: "50%",
                  background: "#DC2626",
                  boxShadow: "0 0 12px rgba(220,38,38,0.5)",
                }}
              />
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* ============================================================================
 * SCENE 6 — D21F: LIGHT-PORCELAIN iPHONE 9:19.5 CTA (48133ms - 53600ms -> 6.00s)
 * ============================================================================ */
export const D21F: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const eqProg = momentumStep(frame, 4, 88, "whipInOut");
  const pulse = (Math.sin(frame * 0.22) + 1) * 0.5;

  const clickStartF = 85;
  const clickTapF = 122;
  const clicked = frame >= clickTapF;
  const pressDip = frame >= clickTapF && frame < clickTapF + 7 ? 0.94 : 1;
  const rippleP = clicked
    ? interpolate(frame - clickTapF, [0, 22], [0, 1], {
        easing: easeCurve("expoOut"),
        extrapolateRight: "clamp",
      })
    : 0;

  const eqPts = "14,92 66,86 118,90 170,68 222,74 274,42 326,28 366,18";
  const tipX = interpolate(eqProg, [0, 0.35, 0.72, 1], [14, 170, 274, 366]);
  const tipY = interpolate(eqProg, [0, 0.35, 0.72, 1], [92, 68, 42, 18]);

  return (
    <CameraRig
      keyframes={[
        { ms: 0, zoom: 0.94, y: 18 },
        { ms: 2000, zoom: 1.01, y: 0, curve: "snapInOut" },
        { ms: 4600, zoom: 1.08, y: -22, curve: "whipInOut" },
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
              <div style={{ position: "absolute", left: -4, top: 185, width: 4, height: 52, borderRadius: 2, background: "#2A3630" }} />
              <div style={{ position: "absolute", left: -4, top: 255, width: 4, height: 76, borderRadius: 2, background: "#2A3630" }} />
              <div style={{ position: "absolute", right: -4, top: 225, width: 4, height: 92, borderRadius: 2, background: "#2A3630" }} />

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
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 8px" }}>
                  <span style={{ fontSize: 17, fontWeight: 800, color: "#111815" }}>09:15</span>
                  <div style={{ width: 122, height: 32, borderRadius: 999, background: "#0F172A" }} />
                  <span style={{ fontSize: 16, fontWeight: 800, color: "#0F6C3A" }}>5G</span>
                </div>

                <div style={{ ...tileNeutral, padding: "10px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 14.5, fontWeight: 800, color: "#0F6C3A" }}>MARKET BRIEFING • 24 DES</span>
                  <span style={{ background: "#DCFCE7", color: "#0F6C3A", borderRadius: 999, padding: "4px 10px", fontSize: 12.5, fontWeight: 900 }}>
                    RECAP
                  </span>
                </div>

                <VoSyncedReveal triggerMs={sceneStartMs} sceneStartMs={sceneStartMs} direction="up">
                  <div style={{ ...tileMint, padding: 14 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13.5, fontWeight: 800, color: "#0F6C3A", marginBottom: 4 }}>
                      <span>GOLD REBOUND</span>
                      <span style={{ color: "#111815" }}>+$50/oz</span>
                    </div>
                    <div style={{ fontSize: 19, fontWeight: 900, color: "#111815", marginBottom: 8 }}>
                      Pantulan $3.606 → $3.656
                    </div>
                    <div style={{ ...crystalWell, padding: 8, borderRadius: 16 }}>
                      <svg width={380} height={116} viewBox="0 0 380 116" style={{ width: "100%", height: "auto", display: "block" }}>
                        <defs>
                          <linearGradient id="d21Eq" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="rgba(21,128,61,0.28)" />
                            <stop offset="100%" stopColor="rgba(21,128,61,0.02)" />
                          </linearGradient>
                          <clipPath id="d21Clip">
                            <rect x={0} y={0} width={380 * eqProg} height={116} />
                          </clipPath>
                        </defs>
                        <g clipPath="url(#d21Clip)">
                          <polygon points={`${eqPts} 366,110 14,110`} fill="url(#d21Eq)" />
                          <polyline points={eqPts} fill="none" stroke="#15803D" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
                        </g>
                        {eqProg > 0.05 && (
                          <>
                            <circle cx={tipX} cy={tipY} r={8 + pulse * 4} fill="rgba(21,128,61,0.22)" />
                            <circle cx={tipX} cy={tipY} r={5.5} fill="#15803D" stroke="#FFFFFF" strokeWidth={2} />
                            {eqProg > 0.88 && (
                              <g transform="translate(294, 4)">
                                <rect x={0} y={0} width={78} height={22} rx={11} fill="#15803D" />
                                <text x={39} y={15} textAnchor="middle" fontSize={12} fontWeight={900} fill="#FFFFFF">$3.656</text>
                              </g>
                            )}
                          </>
                        )}
                      </svg>
                    </div>
                  </div>
                </VoSyncedReveal>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <div style={{ ...tileNeutral, padding: "10px 12px", textAlign: "center" }}>
                    <div style={{ fontSize: 12.5, fontWeight: 800, color: "#0F6C3A" }}>GOLD CLOSE</div>
                    <div style={{ fontSize: 19, fontWeight: 900, color: "#15803D" }}>$3.656</div>
                  </div>
                  <div style={{ ...tileNeutral, padding: "10px 12px", textAlign: "center" }}>
                    <div style={{ fontSize: 12.5, fontWeight: 800, color: "#5E7266" }}>S&amp;P 500</div>
                    <div style={{ fontSize: 19, fontWeight: 900, color: "#111815" }}>7.430</div>
                  </div>
                </div>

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
