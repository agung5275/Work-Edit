import React from "react";
import { evolvePath } from "@remotion/paths";
import { CrossedOff } from "@remotion/rough-notation";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bell,
  Camera,
  Check,
  Coffee,
  CreditCard,
  Eye,
  FileText,
  Landmark,
  MessageCircle,
  Plus,
  Radio,
  Send,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  TrendingDown,
  TrendingUp,
  X,
} from "lucide-react";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { STYLE_THEME } from "../theme";
import {
  CornerBrackets,
  FrostedCard,
  StaggerItem,
  VirtualCursor,
} from "./MotionPrimitives";

/* 1. Apple Liquid Glass MyBank Card ($50 + Virtual Cursor Tap) */
export const MyBankAppCard: React.FC<{
  balance?: string;
  crossed?: boolean;
  tapTileIndex?: number;
  showCursor?: boolean;
}> = ({
  balance = "$50.00",
  crossed = false,
  tapTileIndex = 0,
  showCursor = true,
}) => {
  const frame = useCurrentFrame();

  const strikeProgress = interpolate(frame, [10, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const tapScale =
    frame >= 26 && frame <= 38
      ? interpolate(frame, [26, 31, 38], [1, 0.92, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  const actions = [
    { label: "Transfer", Icon: Send },
    { label: "Top Up", Icon: Plus },
    { label: "Riwayat", Icon: FileText },
    { label: "Virtual Card", Icon: CreditCard },
  ];

  return (
    <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
      <FrostedCard variant="mint" width={840} padding="38px 42px" borderRadius={34}>
        {/* App Header Bar */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                backgroundColor: "rgba(21, 128, 61, 0.12)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Landmark size={28} color={STYLE_THEME.colors.mintDeep} strokeWidth={2.2} />
            </div>
            <span style={{ fontSize: 32, fontWeight: 700, color: STYLE_THEME.colors.mintDeep }}>
              MyBank
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span
              style={{
                fontSize: 18,
                fontWeight: 700,
                padding: "5px 14px",
                borderRadius: 999,
                backgroundColor: "rgba(255,255,255,0.65)",
                color: STYLE_THEME.colors.mintDeep,
              }}
            >
              USD Wallet
            </span>
            <X size={28} color={STYLE_THEME.colors.mintDeep} strokeWidth={2} />
          </div>
        </div>

        {/* Balance Section */}
        <div style={{ marginTop: 32 }}>
          <div style={{ fontSize: 25, fontWeight: 500, color: STYLE_THEME.colors.mintAccent }}>
            Saldo Tersedia
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 4 }}>
            <CrossedOff
              color={STYLE_THEME.colors.lossRed}
              strokeWidth={7}
              disabled={!crossed}
              progress={crossed ? strikeProgress : 0}
            >
              <span
                style={{
                  fontSize: 82,
                  fontWeight: 800,
                  color: STYLE_THEME.colors.mintDeep,
                  letterSpacing: -2,
                  lineHeight: 1.08,
                }}
              >
                {balance}
              </span>
            </CrossedOff>
            <Eye size={32} color={STYLE_THEME.colors.mintDeep} strokeWidth={2} />
          </div>
        </div>

        {/* Bottom 4 Action Tiles (One cohesive entrance per choreograph rule) */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 16,
            marginTop: 34,
          }}
        >
          {actions.map(({ label, Icon }, idx) => {
            const isTapped = idx === tapTileIndex;
            return (
              <div
                key={label}
                style={{
                  borderRadius: 22,
                  backgroundColor:
                    isTapped && frame >= 26
                      ? "rgba(255,255,255,0.78)"
                      : "rgba(187, 247, 208, 0.55)",
                  border: "1px solid rgba(255,255,255,0.75)",
                  padding: "20px 10px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 10,
                  transform: `scale(${isTapped ? tapScale : 1})`,
                }}
              >
                <Icon size={28} color={STYLE_THEME.colors.mintDeep} strokeWidth={2} />
                <span
                  style={{
                    fontSize: 19,
                    fontWeight: 600,
                    color: STYLE_THEME.colors.mintDeep,
                    textAlign: "center",
                  }}
                >
                  {label}
                </span>
              </div>
            );
          })}
        </div>
      </FrostedCard>

      {showCursor && !crossed && (
        <VirtualCursor
          fromX={560}
          fromY={440}
          toX={158}
          toY={320}
          startFrame={8}
          clickFrame={28}
        />
      )}

      {crossed && (
        <StaggerItem delay={10}>
          <FrostedCard variant="white" width={650} padding="16px 26px" borderRadius={999}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12 }}>
              <AlertTriangle size={24} color={STYLE_THEME.colors.lossRed} />
              <span style={{ fontSize: 24, fontWeight: 700, color: STYLE_THEME.colors.lossRed }}>
                Jangan langsung habis buat nongkrong
              </span>
            </div>
          </FrostedCard>
        </StaggerItem>
      )}
    </div>
  );
};

/* 2. Frosted Cafe Order UI Card */
export const CafeOrderCard: React.FC = () => {
  const frame = useCurrentFrame();
  const strikeProgress = interpolate(frame, [12, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <FrostedCard variant="white" width={820} padding="36px 40px">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 84,
              height: 84,
              borderRadius: 24,
              background: "linear-gradient(135deg, #DCFCE7 0%, #A7F3D0 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Coffee size={42} color={STYLE_THEME.colors.mintDeep} strokeWidth={2.2} />
          </div>
          <div>
            <div style={{ fontSize: 30, fontWeight: 700, color: STYLE_THEME.colors.primaryText }}>
              Iced Signature Coffee
            </div>
            <div style={{ fontSize: 22, fontWeight: 500, color: STYLE_THEME.colors.mutedText }}>
              1 Cup · Habis dalam 10 menit
            </div>
          </div>
        </div>
        <CrossedOff color={STYLE_THEME.colors.lossRed} strokeWidth={6} progress={strikeProgress}>
          <span style={{ fontSize: 34, fontWeight: 800, color: STYLE_THEME.colors.lossRed }}>
            Rp50.000
          </span>
        </CrossedOff>
      </div>

      <div
        style={{
          marginTop: 26,
          padding: "18px 24px",
          borderRadius: 18,
          backgroundColor: "#FEF2F2",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span style={{ fontSize: 22, fontWeight: 600, color: STYLE_THEME.colors.lossRed }}>
          Nilai aset tersisa setelah diminum
        </span>
        <span style={{ fontSize: 26, fontWeight: 800, color: STYLE_THEME.colors.lossRed }}>
          Rp0
        </span>
      </div>
    </FrostedCard>
  );
};

/* 3. Recipe 07 (motion-effects): Spring Stack 5x Weekly Coffee */
export const WeeklyCoffeeSpringStack: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cards = [
    { day: "Senin", angle: -5, y: -12, damping: 24, delay: 0 },
    { day: "Selasa", angle: -2.5, y: -6, damping: 20, delay: 5 },
    { day: "Rabu", angle: 0, y: 0, damping: 17, delay: 10 },
    { day: "Kamis", angle: 2.5, y: 6, damping: 14, delay: 15 },
    { day: "Jumat", angle: 4.2, y: 12, damping: 11, delay: 20 },
  ];

  const totalCount =
    frame < 10 ? 50000 : frame < 20 ? 150000 : 250000;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
      <div style={{ position: "relative", width: 780, height: 290 }}>
        {cards.map((c, idx) => {
          const s = spring({
            frame: Math.max(0, frame - c.delay),
            fps,
            config: { damping: c.damping, stiffness: 220, mass: 0.7 },
          });
          const rot = interpolate(s, [0, 1], [0, c.angle]);
          const ty = interpolate(s, [0, 1], [40, c.y + idx * 14]);

          return (
            <div
              key={c.day}
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 10,
                transform: `translateY(${ty}px) rotate(${rot}deg) scale(${0.92 + 0.08 * s})`,
                opacity: s,
              }}
            >
              <FrostedCard
                variant={idx === 4 ? "mint" : "white"}
                width={780}
                padding="22px 32px"
                borderRadius={26}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                    <div
                      style={{
                        width: 52,
                        height: 52,
                        borderRadius: 15,
                        backgroundColor: idx === 4 ? "rgba(255,255,255,0.7)" : "#ECFDF5",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Coffee size={26} color={STYLE_THEME.colors.mintAccent} />
                    </div>
                    <div>
                      <div style={{ fontSize: 27, fontWeight: 700, color: STYLE_THEME.colors.primaryText }}>
                        {c.day} · Kopi 50rb ({idx + 1}/5)
                      </div>
                      <div style={{ fontSize: 20, color: STYLE_THEME.colors.mutedText }}>
                        Kebiasaan rutin mingguan
                      </div>
                    </div>
                  </div>
                  <span style={{ fontSize: 28, fontWeight: 800, color: STYLE_THEME.colors.lossRed }}>
                    -Rp50.000
                  </span>
                </div>
              </FrostedCard>
            </div>
          );
        })}
      </div>

      <StaggerItem delay={24}>
        <FrostedCard variant="mint" width={620} padding="18px 34px" borderRadius={999}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 23, fontWeight: 700, color: STYLE_THEME.colors.mintDeep }}>
              5× Seminggu
            </span>
            <span style={{ fontSize: 32, fontWeight: 800, color: STYLE_THEME.colors.lossRed }}>
              -Rp{totalCount.toLocaleString("id-ID")}
            </span>
          </div>
        </FrostedCard>
      </StaggerItem>
    </div>
  );
};

/* 4. Recipe 06 (motion-effects): Dashboard Zoom on Sebulan Rp5.000.000 */
export const MonthlyDashboardZoom: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const zoomP = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: STYLE_THEME.springs.snappy,
  });
  const counterP = interpolate(frame, [4, 42], [0, 1], {
    easing: Easing.bezier(0.16, 1, 0.3, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const val = Math.round(interpolate(counterP, [0, 1], [250000, 5000000]));

  return (
    <div style={{ position: "relative", width: 840, display: "flex", justifyContent: "center" }}>
      {/* Dimmed blurred SaaS bento background */}
      <div
        style={{
          position: "absolute",
          top: -36,
          width: 840,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 18,
          opacity: 0.42,
          filter: "blur(3px)",
          transform: "scale(0.95)",
        }}
      >
        <FrostedCard variant="white" width="100%" padding="22px 26px" borderRadius={22}>
          <div style={{ fontSize: 20, color: STYLE_THEME.colors.mutedText }}>Kopi / Hari</div>
          <div style={{ fontSize: 34, fontWeight: 800, color: STYLE_THEME.colors.primaryText }}>Rp50.000</div>
        </FrostedCard>
        <FrostedCard variant="white" width="100%" padding="22px 26px" borderRadius={22}>
          <div style={{ fontSize: 20, color: STYLE_THEME.colors.mutedText }}>Frekuensi</div>
          <div style={{ fontSize: 34, fontWeight: 800, color: STYLE_THEME.colors.primaryText }}>5× / Minggu</div>
        </FrostedCard>
      </div>

      {/* Hero Zoomed KPI Card with 4 Accent Corner Brackets */}
      <div
        style={{
          position: "relative",
          marginTop: 22,
          transform: `scale(${0.86 + 0.14 * zoomP})`,
        }}
      >
        <CornerBrackets progress={zoomP} color={STYLE_THEME.colors.lossRed} />
        <FrostedCard variant="danger" width={780} padding="38px 44px" borderRadius={30}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 24, fontWeight: 700, color: STYLE_THEME.colors.lossRed }}>
              TOTAL PENGELUARAN SEBULAN
            </span>
            <span
              style={{
                padding: "6px 16px",
                borderRadius: 999,
                backgroundColor: STYLE_THEME.colors.lossRed,
                color: "#FFFFFF",
                fontSize: 20,
                fontWeight: 800,
              }}
            >
              BOCOR HALUS
            </span>
          </div>
          <div
            style={{
              fontSize: 82,
              fontWeight: 800,
              color: STYLE_THEME.colors.lossRed,
              marginTop: 10,
              letterSpacing: -2,
            }}
          >
            -Rp{val.toLocaleString("id-ID")}
          </div>
          <div
            style={{
              marginTop: 20,
              height: 16,
              borderRadius: 99,
              backgroundColor: "rgba(220, 38, 38, 0.16)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${counterP * 100}%`,
                height: "100%",
                backgroundColor: STYLE_THEME.colors.lossRed,
                borderRadius: 99,
              }}
            />
          </div>
        </FrostedCard>
      </div>
    </div>
  );
};

/* 5. Mall Drain SaaS Wallet */
export const MallDrainUI: React.FC = () => {
  const frame = useCurrentFrame();
  const drain = interpolate(frame, [4, 48], [100, 0], {
    easing: Easing.bezier(0.22, 1, 0.36, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const bal = Math.round((drain / 100) * 5000000);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
      <FrostedCard variant="danger" width={820} padding="36px 40px">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <ShoppingBag size={28} color={STYLE_THEME.colors.lossRed} />
            <span style={{ fontSize: 26, fontWeight: 700, color: STYLE_THEME.colors.lossRed }}>
              Saldo Dompet Setelah Ke Mall
            </span>
          </div>
          <span style={{ fontSize: 28, fontWeight: 800, color: STYLE_THEME.colors.lossRed }}>
            {Math.round(drain)}%
          </span>
        </div>
        <div style={{ fontSize: 74, fontWeight: 800, color: STYLE_THEME.colors.primaryText, marginTop: 12 }}>
          Rp{bal.toLocaleString("id-ID")}
        </div>
        <div
          style={{
            marginTop: 20,
            height: 16,
            borderRadius: 99,
            backgroundColor: "rgba(220, 38, 38, 0.15)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${drain}%`,
              height: "100%",
              backgroundColor: STYLE_THEME.colors.lossRed,
              borderRadius: 99,
            }}
          />
        </div>
      </FrostedCard>

      <div style={{ display: "flex", gap: 16, width: 820, justifyContent: "center" }}>
        {["Belanja -Rp3jt", "Makan -Rp1.5jt", "Lainnya -Rp500rb"].map((txt, i) => (
          <StaggerItem key={txt} delay={8 + i * 5}>
            <FrostedCard variant="white" width="auto" padding="14px 20px" borderRadius={20}>
              <span style={{ fontSize: 21, fontWeight: 700, color: STYLE_THEME.colors.lossRed }}>
                {txt}
              </span>
            </FrostedCard>
          </StaggerItem>
        ))}
      </div>
    </div>
  );
};

/* 6. Kenangan vs Perut Buncit Dual Cards */
export const KenanganBuncitCards: React.FC = () => {
  return (
    <div style={{ display: "flex", gap: 24, width: 840 }}>
      <div style={{ flex: 1 }}>
        <FrostedCard variant="white" width="100%" padding="34px 28px" borderRadius={28}>
          <div
            style={{
              width: 68,
              height: 68,
              borderRadius: 20,
              backgroundColor: "#F1F5F9",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Camera size={34} color={STYLE_THEME.colors.secondaryText} />
          </div>
          <div style={{ fontSize: 32, fontWeight: 800, color: STYLE_THEME.colors.primaryText, marginTop: 22 }}>
            Cuma Kenangan
          </div>
          <div style={{ fontSize: 22, color: STYLE_THEME.colors.mutedText, marginTop: 8 }}>
            Story hilang dalam 24 jam
          </div>
        </FrostedCard>
      </div>
      <div style={{ flex: 1 }}>
        <StaggerItem delay={10}>
          <FrostedCard variant="danger" width="100%" padding="34px 28px" borderRadius={28}>
            <div
              style={{
                width: 68,
                height: 68,
                borderRadius: 20,
                backgroundColor: "rgba(255,255,255,0.75)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <TrendingUp size={34} color={STYLE_THEME.colors.lossRed} />
            </div>
            <div style={{ fontSize: 32, fontWeight: 800, color: STYLE_THEME.colors.lossRed, marginTop: 22 }}>
              Perut Buncit
            </div>
            <div style={{ fontSize: 22, color: "#991B1B", marginTop: 8 }}>
              Gula &amp; kalori menumpuk
            </div>
          </FrostedCard>
        </StaggerItem>
      </div>
    </div>
  );
};

/* 7. Toggle Switch Modal Awal ($50) */
export const ToggleModalSwitchCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const toggleOn = spring({
    frame: Math.max(0, frame - 18),
    fps,
    config: STYLE_THEME.springs.pop,
  });

  return (
    <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
      <FrostedCard variant="mint" width={840} padding="36px 40px">
        <div style={{ fontSize: 24, fontWeight: 600, color: STYLE_THEME.colors.mintAccent }}>
          Ubah Fungsi Uang Kamu
        </div>
        <div style={{ fontSize: 80, fontWeight: 800, color: STYLE_THEME.colors.mintDeep, marginTop: 4 }}>
          $50.00
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 10 }}>
          <Sparkles size={24} color={STYLE_THEME.colors.mintBright} />
          <span style={{ fontSize: 24, fontWeight: 600, color: STYLE_THEME.colors.mintDeep }}>
            Modal awal bangun aset produktif
          </span>
        </div>
      </FrostedCard>

      <FrostedCard variant="white" width={840} padding="24px 34px" borderRadius={26}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 16,
                backgroundColor: toggleOn > 0.5 ? "#DCFCE7" : "#F1F5F9",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <TrendingUp
                size={28}
                color={toggleOn > 0.5 ? STYLE_THEME.colors.mintBright : STYLE_THEME.colors.mutedText}
              />
            </div>
            <div>
              <div style={{ fontSize: 28, fontWeight: 700, color: STYLE_THEME.colors.primaryText }}>
                Mode Modal Awal
              </div>
              <div style={{ fontSize: 21, color: STYLE_THEME.colors.mutedText }}>
                {toggleOn > 0.5 ? "Aktif · Siap trading gold" : "Aktifkan untuk mulai"}
              </div>
            </div>
          </div>

          <div
            style={{
              width: 96,
              height: 52,
              borderRadius: 99,
              backgroundColor:
                toggleOn > 0.5 ? STYLE_THEME.colors.mintBright : "#CBD5E1",
              padding: 5,
              display: "flex",
              alignItems: "center",
            }}
          >
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: "50%",
                backgroundColor: "#FFFFFF",
                boxShadow: "0 4px 10px rgba(0,0,0,0.15)",
                transform: `translateX(${toggleOn * 44}px)`,
              }}
            />
          </div>
        </div>
      </FrostedCard>
    </div>
  );
};

/* 8. Recipe 05 (motion-effects): Portfolio Chart Morph with @remotion/paths */
export const PortfolioChartPro: React.FC = () => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [6, 62], [0, 1], {
    easing: Easing.bezier(0.16, 1, 0.3, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const val = Math.round(interpolate(progress, [0, 1], [50, 650]));
  const pulse = 1 + Math.sin(frame * 0.28) * 0.25;

  const w = 720;
  const h = 210;
  const linePath =
    "M 0,195 L 103,130 L 206,162 L 309,86 L 412,126 L 514,48 L 617,92 L 720,16";
  const areaPath = `${linePath} L 720,${h} L 0,${h} Z`;
  const evolved = evolvePath(progress, linePath);

  const pts = [
    [0, 195],
    [103, 130],
    [206, 162],
    [309, 86],
    [412, 126],
    [514, 48],
    [617, 92],
    [720, 16],
  ];
  const exactIdx = progress * (pts.length - 1);
  const lo = Math.min(pts.length - 1, Math.floor(exactIdx));
  const hi = Math.min(pts.length - 1, lo + 1);
  const frac = exactIdx - lo;
  const dotX = pts[lo][0] + (pts[hi][0] - pts[lo][0]) * frac;
  const dotY = pts[lo][1] + (pts[hi][1] - pts[lo][1]) * frac;

  return (
    <FrostedCard variant="mint" width={840} padding="36px 44px" borderRadius={32}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 700, color: STYLE_THEME.colors.mintAccent }}>
            XAU/USD · TRADING GOLD
          </div>
          <div
            style={{
              fontSize: 66,
              fontWeight: 800,
              color: STYLE_THEME.colors.mintDeep,
              marginTop: 4,
              letterSpacing: -1.5,
            }}
          >
            ${val.toLocaleString("en-US")}.00
          </div>
        </div>
        <div
          style={{
            padding: "8px 18px",
            borderRadius: 999,
            backgroundColor: "rgba(255,255,255,0.78)",
            fontSize: 21,
            fontWeight: 700,
            color: STYLE_THEME.colors.mintDeep,
          }}
        >
          Bisnis Lu
        </div>
      </div>

      <div style={{ marginTop: 14 }}>
        <svg width={w} height={h + 40} viewBox={`-20 -24 ${w + 40} ${h + 44}`}>
          <defs>
            <linearGradient id="proAreaV3" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#16A34A" stopOpacity={0.36} />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
            </linearGradient>
            <clipPath id="proClipV3">
              <rect x={-20} y={-24} width={(w + 20) * progress + 22} height={h + 48} />
            </clipPath>
          </defs>
          <path d={areaPath} fill="url(#proAreaV3)" clipPath="url(#proClipV3)" />
          <path
            d={linePath}
            fill="none"
            stroke="#15803D"
            strokeWidth={5.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={evolved.strokeDasharray}
            strokeDashoffset={evolved.strokeDashoffset}
          />
          <line x1={0} y1={h} x2={w} y2={h} stroke="rgba(21, 128, 61, 0.25)" strokeWidth={2.5} />
          <circle cx={dotX} cy={dotY} r={16 * pulse} fill="rgba(34, 197, 94, 0.28)" />
          <circle cx={dotX} cy={dotY} r={8.5} fill="#16A34A" stroke="#FFFFFF" strokeWidth={3} />
        </svg>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginTop: 8,
          paddingTop: 16,
          borderTop: "1px solid rgba(21, 128, 61, 0.14)",
          fontSize: 20,
          fontWeight: 600,
          color: STYLE_THEME.colors.mintDeep,
        }}
      >
        <span>1m</span>
        <span>15m</span>
        <span>1H</span>
        <span>4H</span>
        <span>1D</span>
      </div>
    </FrostedCard>
  );
};

/* 9. Verified Broker Trust Card */
export const TrustVerifyCard: React.FC = () => {
  const items = [
    { label: "Regulasi Jelas", sub: "Transparan & diawasi resmi", delay: 6 },
    { label: "Terdaftar Resmi", sub: "Legalitas broker lokal terjamin", delay: 22 },
    { label: "Pasti Aman", sub: "Rekening terpisah & terlindungi", delay: 38 },
  ];

  return (
    <FrostedCard variant="mint" width={840} padding="36px 40px">
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 24 }}>
        <div
          style={{
            width: 60,
            height: 60,
            borderRadius: 18,
            backgroundColor: STYLE_THEME.colors.mintBright,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <ShieldCheck size={34} color="#FFFFFF" strokeWidth={2.2} />
        </div>
        <div>
          <div style={{ fontSize: 30, fontWeight: 800, color: STYLE_THEME.colors.mintDeep }}>
            Broker Lokal Resmi
          </div>
          <div style={{ fontSize: 21, fontWeight: 500, color: STYLE_THEME.colors.mintAccent }}>
            3 Pilar Keamanan Trading
          </div>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {items.map((item) => (
          <StaggerItem key={item.label} delay={item.delay}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                padding: "18px 22px",
                borderRadius: 20,
                backgroundColor: "rgba(255,255,255,0.9)",
              }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: "50%",
                  backgroundColor: "#DCFCE7",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <Check size={24} color={STYLE_THEME.colors.mintBright} strokeWidth={3} />
              </div>
              <div>
                <div style={{ fontSize: 27, fontWeight: 700, color: STYLE_THEME.colors.primaryText }}>
                  {item.label}
                </div>
                <div style={{ fontSize: 20, color: STYLE_THEME.colors.mutedText }}>
                  {item.sub}
                </div>
              </div>
            </div>
          </StaggerItem>
        ))}
      </div>
    </FrostedCard>
  );
};

/* 10. Metric Bars Card (Crypto vs Gold) */
export const MetricBarsCard: React.FC<{
  rows: Array<{
    title: string;
    valueText: string;
    targetPct: number;
    tone: "green" | "red";
    icon: "trendDown" | "shield";
  }>;
}> = ({ rows }) => {
  const frame = useCurrentFrame();

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
      {rows.map((r, idx) => {
        const barP = interpolate(frame, [4 + idx * 8, 34 + idx * 8], [0, 1], {
          easing: Easing.bezier(0.16, 1, 0.3, 1),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const color =
          r.tone === "red"
            ? STYLE_THEME.colors.lossRed
            : STYLE_THEME.colors.mintBright;
        const softBg = r.tone === "red" ? "#FEE2E2" : "#DCFCE7";

        return (
          <StaggerItem key={r.title} delay={idx * 8}>
            <FrostedCard variant="white" width={840} padding="28px 34px" borderRadius={28}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div
                    style={{
                      width: 50,
                      height: 50,
                      borderRadius: 15,
                      backgroundColor: softBg,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {r.icon === "trendDown" ? (
                      <TrendingDown size={28} color={color} />
                    ) : (
                      <ShieldCheck size={28} color={color} />
                    )}
                  </div>
                  <span style={{ fontSize: 28, fontWeight: 700, color: STYLE_THEME.colors.primaryText }}>
                    {r.title}
                  </span>
                </div>
                <span style={{ fontSize: 30, fontWeight: 800, color }}>
                  {r.valueText}
                </span>
              </div>
              <div
                style={{
                  marginTop: 18,
                  height: 14,
                  borderRadius: 99,
                  backgroundColor: "rgba(15, 23, 42, 0.07)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${r.targetPct * barP}%`,
                    height: "100%",
                    borderRadius: 99,
                    backgroundColor: color,
                  }}
                />
              </div>
            </FrostedCard>
          </StaggerItem>
        );
      })}
    </div>
  );
};

/* 11. Gold Floor Wave */
export const GoldFloorWavePro: React.FC = () => {
  const frame = useCurrentFrame();
  const draw = interpolate(frame, [4, 56], [0, 1], {
    easing: Easing.bezier(0.16, 1, 0.3, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const w = 720;
  const h = 230;
  const linePath =
    "M 0,145 L 100,88 L 200,152 L 300,74 L 410,134 L 510,56 L 610,96 L 720,42";
  const evolved = evolvePath(draw, linePath);

  return (
    <FrostedCard variant="white" width={840} padding="36px 42px">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <span style={{ fontSize: 26, fontWeight: 700, color: STYLE_THEME.colors.primaryText }}>
          Pergerakan Harga Gold
        </span>
        <span
          style={{
            padding: "6px 18px",
            borderRadius: 999,
            backgroundColor: "#DCFCE7",
            fontSize: 21,
            fontWeight: 700,
            color: STYLE_THEME.colors.mintAccent,
          }}
        >
          Nilai &gt; $0
        </span>
      </div>
      <svg width={w} height={h} viewBox={`-10 -10 ${w + 20} ${h + 20}`}>
        <path
          d={linePath}
          fill="none"
          stroke={STYLE_THEME.colors.mintBright}
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={evolved.strokeDasharray}
          strokeDashoffset={evolved.strokeDashoffset}
        />
        <line
          x1="0"
          y1="196"
          x2={w}
          y2="196"
          stroke="#15803D"
          strokeWidth="3.5"
          strokeDasharray="10 8"
        />
        <text x="10" y="185" fill="#15803D" fontSize="18" fontWeight="700" fontFamily="Poppins">
          BATAS AMAN INTRINSIK (TIDAK PERNAH NOL)
        </text>
      </svg>
    </FrostedCard>
  );
};

/* 12. Recipe 14 (motion-effects): Glass Focus Entry Unlock ($50) */
export const EntryUnlockCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const strike = interpolate(frame, [10, 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const focusP = spring({
    frame: Math.max(0, frame - 14),
    fps,
    config: STYLE_THEME.springs.snappy,
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
      <FrostedCard
        variant="white"
        width={780}
        padding="22px 32px"
        borderRadius={24}
        style={{ opacity: 0.72 }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 24, fontWeight: 600, color: STYLE_THEME.colors.mutedText }}>
            Anggapan Lama (Harus Kaya Dulu)
          </span>
          <CrossedOff color={STYLE_THEME.colors.lossRed} strokeWidth={5} progress={strike}>
            <span style={{ fontSize: 28, fontWeight: 800, color: STYLE_THEME.colors.mutedText }}>
              $1,000+
            </span>
          </CrossedOff>
        </div>
      </FrostedCard>

      <div style={{ position: "relative", transform: `scale(${0.92 + 0.08 * focusP})` }}>
        <CornerBrackets progress={focusP} />
        <FrostedCard variant="mint" width={820} padding="38px 42px" borderRadius={30}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 26, fontWeight: 700, color: STYLE_THEME.colors.mintAccent }}>
              Modal Cukup Buat Mulai
            </span>
            <span
              style={{
                padding: "6px 18px",
                borderRadius: 999,
                backgroundColor: STYLE_THEME.colors.mintBright,
                color: "#FFFFFF",
                fontSize: 20,
                fontWeight: 700,
              }}
            >
              TERBUKA ✓
            </span>
          </div>
          <div style={{ fontSize: 84, fontWeight: 800, color: STYLE_THEME.colors.mintDeep, marginTop: 8 }}>
            $50.00
          </div>
        </FrostedCard>
      </div>
    </div>
  );
};

/* 13. Phone Trading App with Apple Dynamic Island Notification Toast */
export const PhoneTradingApp: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const toastPop = spring({
    frame: Math.max(0, frame - 22),
    fps,
    config: STYLE_THEME.springs.pop,
  });

  return (
    <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top: -18,
          zIndex: 10,
          transform: `translateY(${(1 - toastPop) * -28}px) scale(${0.88 + 0.12 * toastPop})`,
          opacity: toastPop,
        }}
      >
        <FrostedCard variant="white" width={700} padding="16px 26px" borderRadius={24}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 13,
                  backgroundColor: "#DCFCE7",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Bell size={23} color={STYLE_THEME.colors.mintBright} />
              </div>
              <div>
                <div style={{ fontSize: 23, fontWeight: 700, color: STYLE_THEME.colors.primaryText }}>
                  Benefit Trading Aktif
                </div>
                <div style={{ fontSize: 19, color: STYLE_THEME.colors.mutedText }}>
                  Sinyal harian &amp; live edukator siap dipakai
                </div>
              </div>
            </div>
            <span style={{ fontSize: 18, fontWeight: 600, color: STYLE_THEME.colors.mutedText }}>
              now
            </span>
          </div>
        </FrostedCard>
      </div>

      <div
        style={{
          marginTop: 64,
          width: 440,
          height: 610,
          borderRadius: 52,
          border: "8px solid #0F172A",
          background: "linear-gradient(180deg, #FFFFFF 0%, #ECFDF5 100%)",
          boxShadow: "0 32px 72px rgba(15, 23, 42, 0.18)",
          padding: "24px 26px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div>
          <div
            style={{
              width: 118,
              height: 24,
              borderRadius: 99,
              backgroundColor: "#0F172A",
              margin: "0 auto 22px",
            }}
          />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 26, fontWeight: 800, color: "#0F172A" }}>XAU / USD</span>
            <span
              style={{
                fontSize: 18,
                fontWeight: 700,
                color: STYLE_THEME.colors.mintAccent,
                backgroundColor: "#DCFCE7",
                padding: "5px 14px",
                borderRadius: 99,
              }}
            >
              SMARTPHONE
            </span>
          </div>
          <div style={{ fontSize: 48, fontWeight: 800, color: "#0F172A", marginTop: 8 }}>
            $2,654.80
          </div>
          <div
            style={{
              marginTop: 20,
              height: 205,
              borderRadius: 22,
              backgroundColor: "#F0FDF4",
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-around",
              padding: "20px 18px",
            }}
          >
            {[46, 74, 58, 98, 82, 126, 152].map((h, i) => {
              const bPop = spring({
                frame: Math.max(0, frame - i * 4),
                fps,
                config: STYLE_THEME.springs.snappy,
              });
              return (
                <div
                  key={i}
                  style={{
                    width: 24,
                    height: h * bPop,
                    borderRadius: 8,
                    backgroundColor: i === 2 || i === 4 ? "#86EFAC" : STYLE_THEME.colors.mintBright,
                  }}
                />
              );
            })}
          </div>
        </div>

        <div
          style={{
            padding: "16px 0",
            borderRadius: 18,
            backgroundColor: STYLE_THEME.colors.mintBright,
            color: "#FFFFFF",
            textAlign: "center",
            fontSize: 24,
            fontWeight: 700,
          }}
        >
          Mulai Trading Gold ($50)
        </div>
      </div>
    </div>
  );
};

/* 14. Signal Stack (Benefit #1) */
export const SignalStackCard: React.FC = () => {
  const signals = [
    { pair: "XAU/USD · BUY", target: "+45 Pips", delay: 4 },
    { pair: "XAU/USD · BUY", target: "+62 Pips", delay: 12 },
    { pair: "XAU/USD · SELL", target: "+38 Pips", delay: 20 },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
      <FrostedCard variant="mint" width={820} padding="28px 36px" borderRadius={28}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 30, fontWeight: 800, color: STYLE_THEME.colors.mintDeep }}>
            01 · Sinyal Trading Harian
          </span>
          <span
            style={{
              padding: "8px 20px",
              borderRadius: 999,
              backgroundColor: STYLE_THEME.colors.mintDeep,
              color: "#FFFFFF",
              fontSize: 22,
              fontWeight: 700,
            }}
          >
            20 Sinyal / Hari
          </span>
        </div>
      </FrostedCard>

      {signals.map((s, i) => (
        <StaggerItem key={i} delay={s.delay}>
          <FrostedCard variant="white" width={820} padding="20px 32px" borderRadius={22}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <Activity size={26} color={STYLE_THEME.colors.mintBright} />
                <span style={{ fontSize: 26, fontWeight: 700, color: STYLE_THEME.colors.primaryText }}>
                  {s.pair}
                </span>
              </div>
              <span style={{ fontSize: 26, fontWeight: 800, color: STYLE_THEME.colors.mintBright }}>
                {s.target}
              </span>
            </div>
          </FrostedCard>
        </StaggerItem>
      ))}
    </div>
  );
};

/* 15. Live Educator Room (Benefit #2) */
export const LiveEduRoomCard: React.FC = () => {
  const frame = useCurrentFrame();
  const dotOpacity = 0.45 + 0.55 * Math.abs(Math.sin(frame * 0.18));

  return (
    <FrostedCard variant="mint" width={840} padding="38px 42px">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 28, fontWeight: 800, color: STYLE_THEME.colors.mintDeep }}>
          02 · Live Trading Harian
        </span>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: "8px 18px",
            borderRadius: 999,
            backgroundColor: "#DC2626",
            color: "#FFFFFF",
            fontSize: 20,
            fontWeight: 800,
          }}
        >
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              backgroundColor: "#FFFFFF",
              opacity: dotOpacity,
            }}
          />
          LIVE
        </div>
      </div>

      <div
        style={{
          marginTop: 24,
          padding: "28px 30px",
          borderRadius: 24,
          backgroundColor: "rgba(255,255,255,0.9)",
          display: "flex",
          alignItems: "center",
          gap: 22,
        }}
      >
        <div
          style={{
            width: 78,
            height: 78,
            borderRadius: 22,
            backgroundColor: "#DCFCE7",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <Radio size={38} color={STYLE_THEME.colors.mintBright} />
        </div>
        <div>
          <div style={{ fontSize: 34, fontWeight: 800, color: STYLE_THEME.colors.primaryText }}>
            Bareng Edukator Pro
          </div>
          <div style={{ fontSize: 22, color: STYLE_THEME.colors.mutedText, marginTop: 4 }}>
            Analisa bareng real-time setiap hari
          </div>
        </div>
      </div>
    </FrostedCard>
  );
};

/* 16. Custom Indicator + Gratis Stamp (Benefit #3) */
export const IndicatorTerminalCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const gratisPop = spring({
    frame: Math.max(0, frame - 100),
    fps,
    config: STYLE_THEME.springs.pop,
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
      <FrostedCard variant="white" width={840} padding="36px 40px">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 28, fontWeight: 800, color: STYLE_THEME.colors.primaryText }}>
            03 · Custom Indicator
          </span>
          <span
            style={{
              padding: "6px 18px",
              borderRadius: 999,
              backgroundColor: "#DCFCE7",
              fontSize: 21,
              fontWeight: 700,
              color: STYLE_THEME.colors.mintAccent,
            }}
          >
            Teruji &gt; 10 Tahun
          </span>
        </div>

        <div
          style={{
            marginTop: 24,
            height: 185,
            borderRadius: 22,
            backgroundColor: "#F0FDF4",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-around",
            padding: "0 28px",
          }}
        >
          {[
            { h: 64, green: true },
            { h: 48, green: false },
            { h: 86, green: true },
            { h: 110, green: true },
            { h: 52, green: false },
            { h: 124, green: true },
            { h: 138, green: true },
          ].map((c, idx) => (
            <div key={idx} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div
                style={{
                  width: 4,
                  height: 22,
                  backgroundColor: c.green ? STYLE_THEME.colors.mintBright : STYLE_THEME.colors.lossRed,
                }}
              />
              <div
                style={{
                  width: 24,
                  height: c.h,
                  borderRadius: 6,
                  backgroundColor: c.green ? STYLE_THEME.colors.mintBright : STYLE_THEME.colors.lossRed,
                }}
              />
              <div
                style={{
                  width: 4,
                  height: 18,
                  backgroundColor: c.green ? STYLE_THEME.colors.mintBright : STYLE_THEME.colors.lossRed,
                }}
              />
            </div>
          ))}
        </div>
      </FrostedCard>

      <div
        style={{
          padding: "18px 46px",
          borderRadius: 999,
          backgroundColor: STYLE_THEME.colors.mintBright,
          color: "#FFFFFF",
          fontSize: 34,
          fontWeight: 800,
          boxShadow: "0 18px 40px rgba(22, 163, 74, 0.25)",
          transform: `scale(${0.75 + 0.25 * gratisPop})`,
          opacity: gratisPop,
        }}
      >
        SEMUA INI 100% GRATIS ✓
      </div>
    </div>
  );
};

/* 17. Recipe 04 (motion-effects): Tabs -> Panels Versus Comparison ($50) */
export const VersusTabsComparison: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const switchTab = spring({
    frame: Math.max(0, frame - 42),
    fps,
    config: STYLE_THEME.springs.snappy,
  });

  const pillLeft = interpolate(switchTab, [0, 1], [6, 404]);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
      {/* Sliding SaaS Tab Pill */}
      <div
        style={{
          position: "relative",
          width: 800,
          height: 68,
          borderRadius: 999,
          backgroundColor: "rgba(255,255,255,0.92)",
          boxShadow: STYLE_THEME.shadows.whiteCard,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          alignItems: "center",
          padding: 6,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: pillLeft,
            top: 6,
            bottom: 6,
            width: 390,
            borderRadius: 999,
            backgroundColor:
              switchTab > 0.5 ? STYLE_THEME.colors.mintBright : STYLE_THEME.colors.lossRed,
          }}
        />
        <div
          style={{
            position: "relative",
            textAlign: "center",
            fontSize: 24,
            fontWeight: 700,
            color: switchTab < 0.5 ? "#FFFFFF" : STYLE_THEME.colors.mutedText,
          }}
        >
          Kopi (10 Menit)
        </div>
        <div
          style={{
            position: "relative",
            textAlign: "center",
            fontSize: 24,
            fontWeight: 700,
            color: switchTab >= 0.5 ? "#FFFFFF" : STYLE_THEME.colors.mutedText,
          }}
        >
          Modal Gold ($50)
        </div>
      </div>

      {/* Side-by-side Bento */}
      <div style={{ display: "flex", gap: 22, width: 840 }}>
        <div style={{ flex: 1, opacity: interpolate(switchTab, [0, 1], [1, 0.58]) }}>
          <FrostedCard variant="danger" width="100%" padding="34px 28px" borderRadius={30}>
            <div style={{ fontSize: 24, fontWeight: 700, color: STYLE_THEME.colors.lossRed }}>
              DIBUANG
            </div>
            <div style={{ fontSize: 46, fontWeight: 800, color: STYLE_THEME.colors.primaryText, marginTop: 12 }}>
              10 Menit
            </div>
            <div style={{ fontSize: 21, color: "#991B1B", marginTop: 10 }}>
              Habis tanpa sisa nilai
            </div>
          </FrostedCard>
        </div>
        <div
          style={{
            flex: 1,
            transform: `scale(${interpolate(switchTab, [0, 1], [0.96, 1.04])})`,
          }}
        >
          <FrostedCard variant="mint" width="100%" padding="34px 28px" borderRadius={30}>
            <div style={{ fontSize: 24, fontWeight: 700, color: STYLE_THEME.colors.mintAccent }}>
              DIKEMBANGIN
            </div>
            <div style={{ fontSize: 46, fontWeight: 800, color: STYLE_THEME.colors.mintDeep, marginTop: 12 }}>
              $50.00+
            </div>
            <div style={{ fontSize: 21, color: STYLE_THEME.colors.mintDeep, marginTop: 10 }}>
              Modal terus bertumbuh
            </div>
          </FrostedCard>
        </div>
      </div>
    </div>
  );
};

/* 18. Final Apple Keynote DM CTA Card */
export const DMCallToActionCard: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = 1 + Math.sin(frame * 0.2) * 0.035;

  return (
    <FrostedCard variant="mint" width={840} padding="48px 46px" borderRadius={36}>
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 14,
          padding: "18px 34px",
          borderRadius: 999,
          backgroundColor: STYLE_THEME.colors.primaryText,
          color: "#FFFFFF",
          fontSize: 28,
          fontWeight: 700,
          transform: `scale(${pulse})`,
          boxShadow: "0 14px 32px rgba(15,23,42,0.22)",
        }}
      >
        <MessageCircle size={28} color="#4ADE80" />
        <span>DM Gue Sekarang</span>
        <ArrowRight size={26} color="#FFFFFF" />
      </div>

      <div
        style={{
          fontSize: 60,
          fontWeight: 800,
          color: STYLE_THEME.colors.mintDeep,
          marginTop: 32,
          lineHeight: 1.12,
          letterSpacing: -1,
        }}
      >
        Dupoin Jakarta 2
      </div>
      <div
        style={{
          fontSize: 33,
          fontWeight: 700,
          color: STYLE_THEME.colors.mintAccent,
          marginTop: 10,
        }}
      >
        Kini Semua Bisa Trading
      </div>
    </FrostedCard>
  );
};
