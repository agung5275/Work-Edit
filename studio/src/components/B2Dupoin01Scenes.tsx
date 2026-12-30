import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AlertTriangle,
  Calendar,
  Check,
  Clock,
  TrendingDown,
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
import { STYLE_THEME } from "../theme";

const crystalShell: React.CSSProperties = {
  background:
    "linear-gradient(148deg, rgba(255, 255, 255, 0.97) 0%, rgba(235, 251, 242, 0.95) 60%, rgba(220, 247, 232, 0.95) 100%)",
  backdropFilter: "blur(24px) saturate(155%)",
  WebkitBackdropFilter: "blur(24px) saturate(155%)",
  borderRadius: 34,
  border: "2px solid rgba(255, 255, 255, 0.98)",
  boxShadow:
    "0 28px 64px rgba(17, 45, 32, 0.10), 0 8px 20px rgba(17, 45, 32, 0.05), inset 0 3px 5px #FFFFFF",
  position: "relative",
  overflow: "hidden",
};

const crystalWell: React.CSSProperties = {
  background: "rgba(229, 243, 235, 0.72)",
  borderRadius: 24,
  border: "1.5px solid rgba(255, 255, 255, 0.92)",
  boxShadow: "inset 0 2px 9px rgba(17, 45, 32, 0.06), 0 2px 0 rgba(255, 255, 255, 0.92)",
  overflow: "hidden",
};

const tileNeutral: React.CSSProperties = {
  background: "linear-gradient(180deg, #FFFFFF 0%, #F7FBF9 100%)",
  borderRadius: 24,
  border: "1.5px solid rgba(17, 45, 32, 0.07)",
  boxShadow: "0 14px 32px rgba(17, 45, 32, 0.07), inset 0 2px 2px #FFFFFF",
};

const tileMint: React.CSSProperties = {
  background: "linear-gradient(180deg, #EEFCF3 0%, #DCFCE7 100%)",
  borderRadius: 24,
  border: "1.5px solid rgba(34, 197, 94, 0.30)",
  boxShadow: "0 16px 34px rgba(15, 108, 58, 0.09), inset 0 2px 2px rgba(255, 255, 255, 0.95)",
};

const tileRose: React.CSSProperties = {
  background: "linear-gradient(180deg, #FFF2F3 0%, #FFE4E6 100%)",
  borderRadius: 24,
  border: "1.5px solid rgba(239, 68, 68, 0.28)",
  boxShadow: "0 16px 34px rgba(220, 38, 38, 0.09), inset 0 2px 2px rgba(255, 255, 255, 0.95)",
};

type Candle = { o: number; h: number; l: number; c: number };

const S1_CANDLES: Candle[] = [
  { o: 84, h: 89, l: 77, c: 88 },
  { o: 88, h: 92, l: 83, c: 90 },
  { o: 90, h: 91, l: 72, c: 75 },
  { o: 75, h: 78, l: 61, c: 63 },
  { o: 63, h: 67, l: 60, c: 65 },
  { o: 65, h: 74, l: 63, c: 72 },
  { o: 72, h: 78, l: 69, c: 76 },
  { o: 76, h: 77, l: 54, c: 57 },
  { o: 57, h: 60, l: 49, c: 52 },
  { o: 52, h: 55, l: 48, c: 53 },
  { o: 53, h: 62, l: 51, c: 60 },
  { o: 60, h: 63, l: 52, c: 54 },
  { o: 54, h: 56, l: 33, c: 36 },
  { o: 36, h: 39, l: 25, c: 28 },
  { o: 28, h: 35, l: 24, c: 33 },
  { o: 33, h: 40, l: 30, c: 38 },
  { o: 38, h: 39, l: 24, c: 27 },
  { o: 27, h: 30, l: 20, c: 23 },
];

const S5_CANDLES: Candle[] = [
  { o: 49, h: 54, l: 45, c: 52 },
  { o: 52, h: 55, l: 47, c: 48 },
  { o: 48, h: 52, l: 46, c: 50 },
  { o: 50, h: 55, l: 48, c: 53 },
  { o: 53, h: 54, l: 47, c: 49 },
  { o: 49, h: 52, l: 46, c: 51 },
  { o: 51, h: 54, l: 47, c: 48 },
  { o: 48, h: 51, l: 46, c: 50 },
  { o: 50, h: 92, l: 48, c: 63 },
  { o: 63, h: 66, l: 8, c: 35 },
  { o: 35, h: 41, l: 23, c: 26 },
  { o: 26, h: 36, l: 24, c: 33 },
  { o: 33, h: 42, l: 31, c: 39 },
  { o: 39, h: 41, l: 29, c: 31 },
  { o: 31, h: 34, l: 25, c: 27 },
  { o: 27, h: 33, l: 25, c: 30 },
  { o: 30, h: 32, l: 21, c: 24 },
  { o: 24, h: 27, l: 19, c: 21 },
];

const S7_CANDLES: Candle[] = [
  { o: 76, h: 83, l: 73, c: 81 },
  { o: 81, h: 85, l: 72, c: 74 },
  { o: 74, h: 76, l: 61, c: 64 },
  { o: 64, h: 69, l: 58, c: 67 },
  { o: 67, h: 73, l: 64, c: 71 },
  { o: 71, h: 72, l: 57, c: 59 },
  { o: 59, h: 63, l: 55, c: 61 },
  { o: 61, h: 62, l: 45, c: 48 },
  { o: 48, h: 51, l: 37, c: 40 },
  { o: 40, h: 45, l: 36, c: 43 },
  { o: 43, h: 44, l: 29, c: 32 },
  { o: 32, h: 36, l: 28, c: 34 },
  { o: 34, h: 35, l: 19, c: 22 },
  { o: 22, h: 25, l: 15, c: 17 },
  { o: 17, h: 21, l: 14, c: 19 },
  { o: 19, h: 20, l: 10, c: 13 },
];

function renderCandles(
  candles: Candle[],
  frame: number,
  fps: number,
  startFrame: number,
  durationFrames: number,
  xStart: number,
  xStep: number,
  bodyW: number,
  plotTop: number,
  plotHeight: number,
) {
  const yOf = (val: number) => plotTop + plotHeight * (1 - val / 100);
  return candles.map((c, idx) => {
    const prog = graphStagger(frame, startFrame, durationFrames, idx, candles.length, fps, "snapInOut");
    if (prog <= 0.001) return null;
    const isBull = c.c >= c.o;
    const color = isBull ? "#16A34A" : "#DC2626";
    const fill = isBull ? "#22C55E" : "#EF4444";
    const cx = xStart + idx * xStep;
    const yOpen = yOf(c.o);
    const yClose = yOf(c.c);
    const yHigh = yOf(c.h);
    const yLow = yOf(c.l);
    const bodyTop = Math.min(yOpen, yClose);
    const bodyH = Math.max(4, Math.abs(yClose - yOpen)) * prog;
    const wickTop = yOpen - (yOpen - yHigh) * prog;
    const wickBot = yOpen + (yLow - yOpen) * prog;
    const curBodyTop = isBull ? yOpen - bodyH : yOpen;

    return (
      <g key={idx} opacity={Math.min(1, prog * 1.4)}>
        <line x1={cx} y1={wickTop} x2={cx} y2={wickBot} stroke={color} strokeWidth={3.2} strokeLinecap="round" />
        <rect x={cx - bodyW / 2} y={Math.min(bodyTop, curBodyTop)} width={bodyW} height={bodyH} rx={3} fill={fill} />
      </g>
    );
  });
}

// SCENE 1 (0ms - 3767ms): Spot Emas $3.600 + 18-Candle Organic OHLC
export const B2D01A: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const priceCount = Math.round(
    interpolate(momentumStep(frame, 4, 42, "whipInOut"), [0, 1], [3642, 3600]),
  );
  const pulse = 1 + 0.08 * Math.sin(frame * 0.16);
  const badgeRecoil = impactRecoil(frame, 65, fps);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.96, y: 22, curve: "snapInOut" },
        { frame: 55, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 115, zoom: 1.07, y: -10, curve: "whipInOut" },
      ]}
      drift={4}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          left: 84,
          right: 84,
          top: 430,
          bottom: 340,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 24,
        }}
      >
        <DepthLayer depth={0.9} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", padding: "0 6px" }}>
          <VoSyncedReveal triggerMs={150} sceneStartMs={sceneStartMs} direction="up" distance={24}>
            <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: "0.08em", color: "#15803D" }}>
              XAU / USD • SPOT
            </div>
            <div style={{ fontSize: 94, fontWeight: 900, color: "#111815", lineHeight: 0.98, letterSpacing: "-0.03em" }}>
              ${priceCount.toLocaleString("id-ID")}
            </div>
          </VoSyncedReveal>
          <VoSyncedReveal triggerMs={1400} sceneStartMs={sceneStartMs} direction="up" distance={18}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 10, transform: `scale(${badgeRecoil.scale}) translateY(${badgeRecoil.y}px)` }}>
              <div style={{ background: "#FEE2E2", color: "#DC2626", padding: "10px 22px", borderRadius: 999, fontSize: 23, fontWeight: 900, display: "flex", alignItems: "center", gap: 8 }}>
                <TrendingDown size={22} strokeWidth={2.8} />
                -1,25% HARI INI
              </div>
              <div style={{ fontSize: 22, fontWeight: 700, color: "#64748B" }}>Menguji Support Kritis</div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>

        <DepthLayer depth={1.0}>
          <VoSyncedReveal triggerMs={350} sceneStartMs={sceneStartMs} direction="up" distance={30}>
            <div style={{ ...crystalShell, padding: 28 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <span style={{ fontSize: 21, fontWeight: 900, color: "#15803D", letterSpacing: "0.06em" }}>STRUKTUR M15 • 18 CANDLE</span>
                <span style={{ background: "#DCFCE7", color: "#15803D", padding: "7px 18px", borderRadius: 999, fontSize: 20, fontWeight: 800 }}>ZONA $3.600</span>
              </div>
              <div style={{ ...crystalWell, padding: "18px 16px" }}>
                <svg viewBox="0 0 820 430" width="100%" height="430" style={{ display: "block" }}>
                  <line x1="0" y1="84" x2="680" y2="84" stroke="#CBD5E1" strokeDasharray="6 6" strokeWidth="2" />
                  <line x1="0" y1="218" x2="680" y2="218" stroke="#CBD5E1" strokeDasharray="6 6" strokeWidth="2" />
                  <line x1="0" y1="352" x2="680" y2="352" stroke="#EF4444" strokeDasharray="10 6" strokeWidth="3.5" />
                  <text x="694" y="92" fontSize="24" fontWeight="800" fill="#64748B">3.640</text>
                  <text x="694" y="226" fontSize="24" fontWeight="800" fill="#64748B">3.620</text>
                  <rect x="688" y="330" width="124" height="44" rx="12" fill="#EF4444" />
                  <text x="706" y="360" fontSize="25" fontWeight="900" fill="#FFFFFF">3.600</text>
                  {renderCandles(S1_CANDLES, frame, fps, 10, 48, 24, 37, 22, 30, 360)}
                  <circle cx={24 + 17 * 37} cy={30 + 360 * (1 - 0.23)} r={14 * pulse} fill="rgba(239,68,68,0.28)" />
                  <circle cx={24 + 17 * 37} cy={30 + 360 * (1 - 0.23)} r={7} fill="#EF4444" />
                </svg>
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

// SCENE 2 (3767ms - 8800ms): Kalender AS Terpadu (22:00 WIB Highlight)
export const B2D01B: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 3767 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const heroRecoil = impactRecoil(frame, 52, fps);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.97, x: -16, curve: "snapInOut" },
        { frame: 75, zoom: 1.04, x: 0, curve: "snapInOut" },
        { frame: 155, zoom: 1.08, x: 8, curve: "whipInOut" },
      ]}
      drift={3.5}
    >
      <CameraParallaxBackdrop />
      <div style={{ position: "absolute", left: 84, right: 84, top: 430, bottom: 340, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <DepthLayer depth={1.0}>
          <VoSyncedReveal triggerMs={3900} sceneStartMs={sceneStartMs} direction="up" distance={28}>
            <div style={{ ...crystalShell, padding: 34, display: "flex", flexDirection: "column", gap: 22 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 21, fontWeight: 900, color: "#15803D", letterSpacing: "0.06em" }}>KALENDER AS • HARI INI</div>
                  <div style={{ fontSize: 38, fontWeight: 900, color: "#111815", marginTop: 4 }}>Selasa, 29 Des 2026</div>
                </div>
                <div style={{ background: "#FEE2E2", color: "#DC2626", padding: "10px 22px", borderRadius: 999, fontSize: 21, fontWeight: 900 }}>
                  HIGH IMPACT
                </div>
              </div>

              <VoSyncedReveal triggerMs={4600} sceneStartMs={sceneStartMs} direction="up" distance={18}>
                <div style={{ ...tileNeutral, padding: "22px 26px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontSize: 20, fontWeight: 800, color: "#64748B" }}>21:00 WIB • USD</div>
                    <div style={{ fontSize: 29, fontWeight: 900, color: "#111815", marginTop: 4 }}>Case-Shiller Home Price</div>
                  </div>
                  <span style={{ background: "#DCFCE7", color: "#15803D", padding: "8px 20px", borderRadius: 999, fontSize: 20, fontWeight: 900 }}>LOW</span>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={5200} sceneStartMs={sceneStartMs} direction="up" distance={22}>
                <div style={{ ...tileRose, padding: "26px 26px", border: "2.5px solid rgba(239,68,68,0.48)", display: "flex", justifyContent: "space-between", alignItems: "center", transform: `scale(${heroRecoil.scale}) translateY(${heroRecoil.y}px)` }}>
                  <div style={{ flex: 1, paddingRight: 16 }}>
                    <div style={{ fontSize: 21, fontWeight: 900, color: "#DC2626", display: "flex", alignItems: "center", gap: 8 }}>
                      <Clock size={22} strokeWidth={2.8} />
                      22:00 WIB • TRIGGER UTAMA
                    </div>
                    <div style={{ fontSize: 33, fontWeight: 900, color: "#111815", marginTop: 6 }}>CB Consumer Confidence</div>
                    <div style={{ fontSize: 22, fontWeight: 700, color: "#991B1B", marginTop: 4 }}>Rawan sapuan posisi hitungan detik</div>
                  </div>
                  <div style={{ width: 64, height: 64, borderRadius: 18, background: "#EF4444", color: "#FFF", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 12px 24px rgba(239,68,68,0.3)" }}>
                    <AlertTriangle size={34} strokeWidth={2.6} />
                  </div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={6400} sceneStartMs={sceneStartMs} direction="up" distance={18}>
                <div style={{ ...tileNeutral, padding: "22px 26px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontSize: 20, fontWeight: 800, color: "#64748B" }}>01:00 WIB • USD</div>
                    <div style={{ fontSize: 29, fontWeight: 900, color: "#111815", marginTop: 4 }}>7-Year Note Auction</div>
                  </div>
                  <span style={{ background: "#F1F5F9", color: "#475569", padding: "8px 20px", borderRadius: 999, fontSize: 20, fontWeight: 900 }}>YIELD</span>
                </div>
              </VoSyncedReveal>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

// SCENE 3 (8800ms - 12333ms): 3D Tilted Kalender 28-31 Des + Orderbook Tipis
export const B2D01C: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 8800 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const barPct = interpolate(momentumStep(frame, 18, 56, "whipInOut"), [0, 1], [0, 32]);
  const tiltY = interpolate(momentumStep(frame, 0, 50, "snapInOut"), [0, 1], [-10, -4]);
  const tiltX = interpolate(momentumStep(frame, 0, 50, "snapInOut"), [0, 1], [8, 3]);
  const riskRecoil = impactRecoil(frame, 45, fps);

  const days = [
    { d: "SEN", n: "28", cls: tileNeutral, c: "#111815" },
    { d: "SEL", n: "29", cls: { ...tileRose, border: "2.5px solid #EF4444" }, c: "#DC2626" },
    { d: "RAB", n: "30", cls: tileMint, c: "#15803D" },
    { d: "KAM", n: "31", cls: tileNeutral, c: "#111815" },
  ];

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.96, y: 18, curve: "snapInOut" },
        { frame: 55, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 105, zoom: 1.07, y: -8, curve: "whipInOut" },
      ]}
      drift={3.5}
    >
      <CameraParallaxBackdrop />
      <div style={{ position: "absolute", left: 84, right: 84, top: 430, bottom: 340, display: "flex", flexDirection: "column", justifyContent: "center", perspective: 1100 }}>
        <DepthLayer depth={1.0}>
          <VoSyncedReveal triggerMs={8950} sceneStartMs={sceneStartMs} direction="up" distance={26}>
            <div style={{ ...crystalShell, padding: 34, display: "flex", flexDirection: "column", gap: 22, transform: `rotateY(${tiltY}deg) rotateX(${tiltX}deg)` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 21, fontWeight: 900, color: "#15803D", display: "flex", alignItems: "center", gap: 8 }}>
                    <Calendar size={22} strokeWidth={2.6} /> PEKAN TUTUP TAHUN
                  </div>
                  <div style={{ fontSize: 36, fontWeight: 900, color: "#111815", marginTop: 4 }}>28 – 31 Des 2026</div>
                </div>
                <span style={{ background: "#DCFCE7", color: "#15803D", padding: "9px 20px", borderRadius: 999, fontSize: 21, fontWeight: 900 }}>WEEK 52</span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
                {days.map((item, idx) => {
                  const s = springStep(frame, 6 + idx * 5, fps, STYLE_THEME.springs.snappy);
                  return (
                    <div key={item.n} style={{ ...item.cls, padding: "20px 10px", textAlign: "center", transform: `scale(${s})` }}>
                      <div style={{ fontSize: 20, fontWeight: 800, color: item.c }}>{item.d}</div>
                      <div style={{ fontSize: 44, fontWeight: 900, color: item.c, lineHeight: 1.1 }}>{item.n}</div>
                    </div>
                  );
                })}
              </div>

              <div style={{ ...crystalWell, padding: 22 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 23, fontWeight: 800, marginBottom: 12 }}>
                  <span>Kedalaman Orderbook</span>
                  <span style={{ color: "#DC2626" }}>{Math.round(barPct)}% (TIPIS)</span>
                </div>
                <div style={{ height: 22, background: "#E2E8F0", borderRadius: 999, overflow: "hidden" }}>
                  <div style={{ width: `${barPct}%`, height: "100%", background: "linear-gradient(90deg, #EF4444, #F87171)", borderRadius: 999 }} />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div style={{ ...tileMint, padding: "18px 22px" }}>
                  <div style={{ fontSize: 19, fontWeight: 800, color: "#15803D" }}>LEVEL KUNCI</div>
                  <div style={{ fontSize: 34, fontWeight: 900, color: "#111815" }}>$3.600</div>
                </div>
                <div style={{ ...tileRose, padding: "18px 22px", transform: `scale(${riskRecoil.scale}) translateY(${riskRecoil.y}px)` }}>
                  <div style={{ fontSize: 19, fontWeight: 800, color: "#DC2626" }}>RISIKO WICK</div>
                  <div style={{ fontSize: 34, fontWeight: 900, color: "#DC2626" }}>4× TINGGI</div>
                </div>
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

// SCENE 4 (12333ms - 18233ms): Head Fake Setup (Ekspektasi Ritel vs Volume -68%)
export const B2D01D: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 12333 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const volBars = [
    { h: 88, c: "#22C55E" },
    { h: 72, c: "#4ADE80" },
    { h: 56, c: "#86EFAC" },
    { h: 38, c: "#FCA5A5" },
    { h: 25, c: "#F87171" },
    { h: 18, c: "#EF4444" },
    { h: 12, c: "#DC2626" },
  ];

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.97, y: 20, curve: "snapInOut" },
        { frame: 85, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 175, zoom: 1.06, y: -10, curve: "whipInOut" },
      ]}
      drift={3.5}
    >
      <CameraParallaxBackdrop />
      <div style={{ position: "absolute", left: 84, right: 84, top: 430, bottom: 340, display: "flex", flexDirection: "column", justifyContent: "center", gap: 26 }}>
        <DepthLayer depth={0.95}>
          <VoSyncedReveal triggerMs={12500} sceneStartMs={sceneStartMs} direction="up" distance={24}>
            <div style={{ ...tileMint, padding: 30, display: "flex", flexDirection: "column", gap: 18 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 21, fontWeight: 900, color: "#15803D", letterSpacing: "0.06em" }}>PIKIRAN TREDER RITEL</span>
                <span style={{ background: "#16A34A", color: "#FFF", padding: "8px 20px", borderRadius: 999, fontSize: 20, fontWeight: 900 }}>TERLIHAT AMAN</span>
              </div>
              <div style={{ ...tileNeutral, padding: "22px 26px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 34, fontWeight: 900, color: "#111815" }}>BUY LIMIT $3.600</div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: "#15803D", marginTop: 4 }}>Pasar libur dianggap tenang & santai</div>
                </div>
                <div style={{ width: 54, height: 54, borderRadius: 16, background: "#DCFCE7", color: "#16A34A", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Check size={32} strokeWidth={3} />
                </div>
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>

        <DepthLayer depth={1.0}>
          <VoSyncedReveal triggerMs={14800} sceneStartMs={sceneStartMs} direction="up" distance={28}>
            <div style={{ ...crystalShell, padding: 30, display: "flex", flexDirection: "column", gap: 18 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 21, fontWeight: 900, color: "#DC2626", letterSpacing: "0.06em" }}>REALITA DI ORDERBOOK</span>
                <span style={{ background: "#FEE2E2", color: "#DC2626", padding: "8px 20px", borderRadius: 999, fontSize: 20, fontWeight: 900 }}>VOLUME -68%</span>
              </div>
              <div style={{ ...crystalWell, padding: "22px 20px", height: 220, display: "flex", alignItems: "flex-end", gap: 16 }}>
                {volBars.map((b, i) => {
                  const p = graphStagger(frame, 74, 48, i, volBars.length, fps, "snapInOut");
                  return (
                    <div key={i} style={{ flex: 1, height: `${b.h * p}%`, background: b.c, borderRadius: 12 }} />
                  );
                })}
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

// SCENE 5 (18233ms - 27267ms): HEAD FAKE — 18-Candle Two-Way Liquidity Sweep
export const B2D01E: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 18233 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const spikeRecoil = impactRecoil(frame, 178, fps);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.96, y: 16, curve: "snapInOut" },
        { frame: 170, zoom: 1.04, y: 0, curve: "snapInOut" },
        { frame: 245, zoom: 1.10, y: -8, curve: "whipInOut" },
      ]}
      drift={4}
    >
      <CameraParallaxBackdrop />
      <div style={{ position: "absolute", left: 84, right: 84, top: 430, bottom: 340, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <DepthLayer depth={1.0}>
          <VoSyncedReveal triggerMs={18400} sceneStartMs={sceneStartMs} direction="up" distance={26}>
            <div style={{ ...crystalShell, padding: 30, border: "2.5px solid rgba(239,68,68,0.38)", display: "flex", flexDirection: "column", gap: 20, transform: `scale(${spikeRecoil.scale}) translateY(${spikeRecoil.y}px)` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 21, fontWeight: 900, color: "#DC2626", letterSpacing: "0.06em" }}>HEAD FAKE • X-RAY SWEEP</div>
                  <div style={{ fontSize: 34, fontWeight: 900, color: "#111815", marginTop: 4 }}>Lonjakan 2 Arah 22:00 WIB</div>
                </div>
                <span style={{ background: "#EF4444", color: "#FFF", padding: "9px 20px", borderRadius: 999, fontSize: 20, fontWeight: 900 }}>2-WAY HUNT</span>
              </div>

              <div style={{ ...crystalWell, background: "rgba(255, 241, 242, 0.72)", padding: "18px 14px" }}>
                <svg viewBox="0 0 820 440" width="100%" height="440" style={{ display: "block" }}>
                  <line x1="0" y1="62" x2="660" y2="62" stroke="#DC2626" strokeDasharray="10 6" strokeWidth="3" />
                  <rect x="668" y="38" width="146" height="46" rx="12" fill="#DC2626" />
                  <text x="684" y="69" fontSize="23" fontWeight="900" fill="#FFFFFF">$3.628 SL</text>

                  <line x1="0" y1="382" x2="660" y2="382" stroke="#DC2626" strokeDasharray="10 6" strokeWidth="3" />
                  <rect x="668" y="358" width="146" height="46" rx="12" fill="#DC2626" />
                  <text x="684" y="389" fontSize="23" fontWeight="900" fill="#FFFFFF">$3.586 SL</text>

                  {renderCandles(S5_CANDLES, frame, fps, 14, 185, 24, 36, 20, 26, 390)}
                </svg>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                <div style={{ background: "#FEE2E2", color: "#DC2626", padding: "14px", borderRadius: 16, textAlign: "center", fontSize: 22, fontWeight: 900 }}>
                  BUYER STOP LOSS SWEPT
                </div>
                <div style={{ background: "#FEE2E2", color: "#DC2626", padding: "14px", borderRadius: 16, textAlign: "center", fontSize: 22, fontWeight: 900 }}>
                  SELLER STOP LOSS SWEPT
                </div>
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

// SCENE 6 (27267ms - 37933ms): Bento Makro (Risalah The Fed & WTI $81)
export const B2D01F: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 27267 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const wtiVal = Math.round(interpolate(momentumStep(frame, 130, 180, "whipInOut"), [0, 1], [74, 81]));
  const wtiBars = [42, 56, 51, 74, 88, 100];

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.97, x: -14, curve: "snapInOut" },
        { frame: 150, zoom: 1.03, x: 0, curve: "snapInOut" },
        { frame: 320, zoom: 1.07, x: 10, curve: "whipInOut" },
      ]}
      drift={3.5}
    >
      <CameraParallaxBackdrop />
      <div style={{ position: "absolute", left: 84, right: 84, top: 430, bottom: 340, display: "flex", flexDirection: "column", justifyContent: "center", gap: 24 }}>
        <DepthLayer depth={1.0} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          <VoSyncedReveal triggerMs={27400} sceneStartMs={sceneStartMs} direction="up" distance={24}>
            <div style={{ ...tileMint, padding: 28, height: 340, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontSize: 20, fontWeight: 900, color: "#15803D", letterSpacing: "0.06em" }}>BESOK • FOMC</div>
                <div style={{ fontSize: 36, fontWeight: 900, color: "#111815", lineHeight: 1.15, marginTop: 10 }}>Risalah Rapat The Fed</div>
              </div>
              <div style={{ background: "#16A34A", color: "#FFF", padding: "12px 20px", borderRadius: 16, fontSize: 24, fontWeight: 900, width: "fit-content" }}>
                Bunga 4,25%
              </div>
            </div>
          </VoSyncedReveal>

          <VoSyncedReveal triggerMs={31600} sceneStartMs={sceneStartMs} direction="up" distance={24}>
            <div style={{ ...tileNeutral, padding: 28, height: 340, display: "flex", flexDirection: "column", justifyContent: "space-between", overflow: "hidden" }}>
              <div>
                <div style={{ fontSize: 20, fontWeight: 900, color: "#15803D", letterSpacing: "0.06em" }}>WTI CRUDE OIL</div>
                <div style={{ fontSize: 64, fontWeight: 900, color: "#111815", lineHeight: 1.05, marginTop: 6 }}>
                  ${wtiVal}<span style={{ fontSize: 28, color: "#64748B" }}>/bbl</span>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 100 }}>
                {wtiBars.map((h, i) => {
                  const p = graphStagger(frame, 132, 48, i, wtiBars.length, fps, "snapInOut");
                  return (
                    <div key={i} style={{ flex: 1, height: `${h * p}%`, background: i >= 4 ? "#16A34A" : "#4ADE80", borderRadius: 8 }} />
                  );
                })}
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>

        <DepthLayer depth={0.95}>
          <VoSyncedReveal triggerMs={35400} sceneStartMs={sceneStartMs} direction="up" distance={22}>
            <div style={{ ...crystalShell, padding: 28, display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ fontSize: 21, fontWeight: 900, color: "#15803D", letterSpacing: "0.06em" }}>EFEK BERANTAI KE EMAS</div>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ flex: 1, background: "#DCFCE7", color: "#15803D", padding: "14px", borderRadius: 999, textAlign: "center", fontSize: 23, fontWeight: 900 }}>WTI $81</div>
                <span style={{ fontSize: 28, fontWeight: 900, color: "#15803D" }}>→</span>
                <div style={{ flex: 1, background: "#F1F5F9", color: "#111815", padding: "14px", borderRadius: 999, textAlign: "center", fontSize: 23, fontWeight: 900 }}>INFLASI</div>
                <span style={{ fontSize: 28, fontWeight: 900, color: "#DC2626" }}>→</span>
                <div style={{ flex: 1, background: "#FEE2E2", color: "#DC2626", padding: "14px", borderRadius: 999, textAlign: "center", fontSize: 23, fontWeight: 900 }}>XAU TEKAN</div>
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

// SCENE 7 (37933ms - 46233ms): Breakdown $3.600 -> $3.570 (Unified Non-Jarring Porcelain Levels)
export const B2D01G: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 37933 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const targetPulse = 1 + 0.06 * Math.sin(frame * 0.18);
  const arrowProg = momentumStep(frame, 130, 168, "snapInOut");

  const levels = [
    { label: "RESISTANCE", price: "$3.615", dot: "#64748B", bg: tileNeutral, txt: "#111815" },
    { label: "TRIGGER", price: "$3.600", dot: "#16A34A", bg: tileNeutral, txt: "#15803D" },
    { label: "TARGET UJI", price: "$3.570", dot: "#DC2626", bg: { ...tileNeutral, border: "2px solid rgba(220,38,38,0.28)" }, txt: "#DC2626" },
  ];

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.97, y: 16, curve: "snapInOut" },
        { frame: 120, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 245, zoom: 1.08, y: -8, curve: "whipInOut" },
      ]}
      drift={3.5}
    >
      <CameraParallaxBackdrop />
      <div style={{ position: "absolute", left: 84, right: 84, top: 430, bottom: 340, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <DepthLayer depth={1.0}>
          <VoSyncedReveal triggerMs={38100} sceneStartMs={sceneStartMs} direction="up" distance={26}>
            <div style={{ ...crystalShell, padding: 30, display: "flex", flexDirection: "column", gap: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 21, fontWeight: 900, color: "#15803D", letterSpacing: "0.06em" }}>SKENARIO BREAKDOWN</span>
                <span style={{ background: "#FEE2E2", color: "#DC2626", padding: "8px 20px", borderRadius: 999, fontSize: 20, fontWeight: 900 }}>TARGET -300 PIPS</span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1.65fr 1fr", gap: 18, alignItems: "stretch" }}>
                <div style={{ ...crystalWell, padding: "18px 14px" }}>
                  <svg viewBox="0 0 510 420" width="100%" height="420" style={{ display: "block" }}>
                    <line x1="0" y1="74" x2="510" y2="74" stroke="#94A3B8" strokeDasharray="6 6" strokeWidth="2" />
                    <line x1="0" y1="192" x2="510" y2="192" stroke="#16A34A" strokeDasharray="8 6" strokeWidth="2.8" />
                    <line x1="0" y1="358" x2="510" y2="358" stroke="#DC2626" strokeDasharray="8 6" strokeWidth="2.8" />
                    {renderCandles(S7_CANDLES, frame, fps, 10, 115, 18, 25, 15, 24, 370)}
                    <line
                      x1="408"
                      y1="334"
                      x2={408 + 64 * arrowProg}
                      y2={334 + 24 * arrowProg}
                      stroke="#DC2626"
                      strokeWidth="5"
                      strokeDasharray="8 6"
                      strokeLinecap="round"
                    />
                    {arrowProg > 0.85 && <circle cx="472" cy="358" r={11 * targetPulse} fill="#DC2626" />}
                  </svg>
                </div>

                <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "6px 0" }}>
                  {levels.map((lv, i) => (
                    <VoSyncedReveal key={lv.label} triggerMs={39000 + i * 1400} sceneStartMs={sceneStartMs} direction="right" distance={20}>
                      <div style={{ ...lv.bg, padding: "22px 20px", display: "flex", flexDirection: "column", gap: 6 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <span style={{ width: 10, height: 10, borderRadius: 99, background: lv.dot }} />
                          <span style={{ fontSize: 18, fontWeight: 800, color: "#64748B" }}>{lv.label}</span>
                        </div>
                        <div style={{ fontSize: 36, fontWeight: 900, color: lv.txt }}>{lv.price}</div>
                      </div>
                    </VoSyncedReveal>
                  ))}
                </div>
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

// SCENE 8 (46233ms - 50867ms): iPhone 9:19.5 Mockup CTA (Tight Cohesive Spacing)
export const B2D01H: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 46233 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const phoneSpring = springStep(frame, 0, fps, STYLE_THEME.springs.snappy);
  const isClicked = frame >= 64;
  const btnScale = frame >= 62 && frame <= 72 ? 0.94 : 1;

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.96, y: 20, curve: "snapInOut" },
        { frame: 65, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 140, zoom: 1.06, y: -6, curve: "whipInOut" },
      ]}
      drift={3}
    >
      <CameraParallaxBackdrop />
      <div style={{ position: "absolute", left: 84, right: 84, top: 410, bottom: 320, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <VoSyncedReveal triggerMs={46300} sceneStartMs={sceneStartMs} direction="up" distance={36}>
          <div
            style={{
              width: 515,
              aspectRatio: "9 / 19.5",
              background: "#111815",
              borderRadius: 68,
              padding: 18,
              boxShadow: "0 36px 80px rgba(17, 45, 32, 0.25)",
              display: "flex",
              transform: `scale(${0.92 + 0.08 * phoneSpring})`,
              position: "relative",
            }}
          >
            <div
              style={{
                flex: 1,
                background: "linear-gradient(160deg, #FFFFFF 0%, #ECFDF5 100%)",
                borderRadius: 52,
                padding: "28px 24px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-start",
                gap: 20,
              }}
            >
              {/* Status Bar */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 19, fontWeight: 800, color: "#111815" }}>
                <span>09:00</span>
                <div style={{ width: 108, height: 26, background: "#111815", borderRadius: 99 }} />
                <span>5G</span>
              </div>

              {/* Account Header */}
              <div style={{ ...tileNeutral, padding: "18px 20px", display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ width: 62, height: 62, borderRadius: 18, background: "linear-gradient(135deg, #15803D, #22C55E)", color: "#FFF", fontSize: 30, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  D
                </div>
                <div>
                  <div style={{ fontSize: 25, fontWeight: 900, color: "#111815" }}>@dupoinjkt2</div>
                  <div style={{ fontSize: 19, fontWeight: 700, color: "#15803D" }}>Update Level Harian</div>
                </div>
              </div>

              {/* Tight Watchlist Card */}
              <div style={{ ...tileNeutral, padding: 22, border: "1.5px solid rgba(22,163,74,0.20)", display: "flex", flexDirection: "column", gap: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, fontWeight: 800, color: "#15803D" }}>
                  <span>WATCHLIST HARI INI</span>
                  <span>22:00 WIB</span>
                </div>
                <svg viewBox="0 0 380 110" width="100%" height="110">
                  <polyline points="8,72 64,52 114,76 168,36 220,56 276,24 328,48 372,76" fill="none" stroke="#16A34A" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="372" cy="76" r="9" fill="#EF4444" />
                </svg>
                <div style={{ background: "#F0FDF4", padding: "12px 16px", borderRadius: 14, display: "flex", justifyContent: "space-between", fontSize: 21, fontWeight: 800 }}>
                  <span>XAU / USD</span><span style={{ color: "#15803D" }}>$3.600</span>
                </div>
                <div style={{ background: "#F8FAFC", padding: "12px 16px", borderRadius: 14, display: "flex", justifyContent: "space-between", fontSize: 21, fontWeight: 800 }}>
                  <span>WTI OIL</span><span>$81,00</span>
                </div>
                <div style={{ background: "#FFF1F2", padding: "12px 16px", borderRadius: 14, display: "flex", justifyContent: "space-between", fontSize: 21, fontWeight: 800, color: "#DC2626" }}>
                  <span>TARGET UJI</span><span>$3.570</span>
                </div>
              </div>

              {/* Follow Button tightly below */}
              <div
                style={{
                  background: isClicked ? "#111815" : "linear-gradient(135deg, #15803D, #22C55E)",
                  color: "#FFFFFF",
                  textAlign: "center",
                  padding: "22px",
                  borderRadius: 22,
                  fontSize: 26,
                  fontWeight: 900,
                  boxShadow: "0 14px 28px rgba(21,128,61,0.28)",
                  transform: `scale(${btnScale})`,
                }}
              >
                {isClicked ? "Following ✓" : "Follow Sekarang"}
              </div>
            </div>

            <VirtualCursor
              fromX={430}
              fromY={980}
              toX={258}
              toY={825}
              startFrame={25}
              clickFrame={62}
            />
          </div>
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};
