import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { STYLE_THEME } from "../theme";

type Tone = "mint" | "danger" | "white";

export const MintGlassCard: React.FC<{
  children: React.ReactNode;
  tone?: Tone;
  width?: number;
  padding?: string;
  delay?: number;
}> = ({
  children,
  tone = "mint",
  width = 820,
  padding = "36px 42px",
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: STYLE_THEME.springs.snappy,
  });

  const bg =
    tone === "danger"
      ? "linear-gradient(180deg, #FEE2E2 0%, #FECACA 100%)"
      : tone === "white"
        ? "linear-gradient(180deg, #FFFFFF 0%, #F0FDF4 100%)"
        : `linear-gradient(180deg, ${STYLE_THEME.colors.cardFillTop} 0%, #A7E3BF 100%)`;

  const border =
    tone === "danger"
      ? STYLE_THEME.colors.lossRed
      : STYLE_THEME.colors.cardBorder;

  const shadow =
    tone === "danger"
      ? "0 20px 48px rgba(220, 38, 38, 0.14)"
      : "0 20px 48px rgba(22, 163, 74, 0.15)";

  return (
    <div
      style={{
        width,
        borderRadius: 28,
        border: `2px solid ${border}`,
        background: bg,
        boxShadow: shadow,
        padding,
        transform: `scale(${0.88 + 0.12 * pop}) translateY(${(1 - pop) * 28}px)`,
        opacity: pop,
      }}
    >
      {children}
    </div>
  );
};

export const MintBadgePill: React.FC<{
  label: string;
  tone?: "mint" | "danger" | "dark";
  delay?: number;
  fontSize?: number;
}> = ({ label, tone = "mint", delay = 0, fontSize = 26 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: STYLE_THEME.springs.pop,
  });

  const bg =
    tone === "danger"
      ? STYLE_THEME.colors.lossRed
      : tone === "dark"
        ? STYLE_THEME.colors.primaryText
        : STYLE_THEME.colors.mintAccent;

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        padding: "12px 28px",
        borderRadius: 999,
        backgroundColor: bg,
        color: "#FFFFFF",
        fontSize,
        fontWeight: 700,
        letterSpacing: 0.5,
        boxShadow: "0 10px 24px rgba(17, 24, 39, 0.12)",
        transform: `scale(${0.75 + 0.25 * pop})`,
        opacity: pop,
      }}
    >
      {label}
    </div>
  );
};

export const CoffeeCupVector: React.FC<{
  size?: number;
  crossed?: boolean;
  delay?: number;
}> = ({ size = 210, crossed = false, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: STYLE_THEME.springs.pop,
  });
  const slashProgress = spring({
    frame: Math.max(0, frame - delay - 10),
    fps,
    config: STYLE_THEME.springs.snappy,
  });

  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size * 1.15,
        transform: `scale(${0.7 + 0.3 * pop})`,
        opacity: pop,
      }}
    >
      <svg width={size} height={size * 1.15} viewBox="0 0 200 230">
        <defs>
          <linearGradient id="cupBody" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#E6F9EE" />
            <stop offset="100%" stopColor="#B0DEBF" />
          </linearGradient>
        </defs>
        {/* Lid */}
        <rect x="28" y="28" width="144" height="22" rx="10" fill="#80CCA3" stroke="#16A34A" strokeWidth="3" />
        <rect x="44" y="14" width="112" height="16" rx="7" fill="#A7E3BF" stroke="#16A34A" strokeWidth="3" />
        {/* Cup body */}
        <polygon
          points="38,50 162,50 144,210 56,210"
          fill="url(#cupBody)"
          stroke="#16A34A"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        {/* Sleeve */}
        <polygon points="44,98 156,98 149,166 51,166" fill="#6EE7B7" stroke="#16A34A" strokeWidth="2.5" />
        {/* Coffee bean */}
        <ellipse cx="100" cy="132" rx="17" ry="22" fill="#ECFDF5" stroke="#15803D" strokeWidth="2.5" />
        <path d="M100 112 C94 126, 106 138, 100 152" stroke="#15803D" strokeWidth="2.5" fill="none" />
      </svg>
      {crossed && (
        <svg
          width={size}
          height={size * 1.15}
          viewBox="0 0 200 230"
          style={{ position: "absolute", inset: 0 }}
        >
          <line
            x1="28"
            y1="32"
            x2={28 + 144 * slashProgress}
            y2={32 + 170 * slashProgress}
            stroke={STYLE_THEME.colors.lossRed}
            strokeWidth="14"
            strokeLinecap="round"
          />
          <line
            x1="172"
            y1="32"
            x2={172 - 144 * slashProgress}
            y2={32 + 170 * slashProgress}
            stroke={STYLE_THEME.colors.lossRed}
            strokeWidth="14"
            strokeLinecap="round"
          />
        </svg>
      )}
    </div>
  );
};

export const BanknoteCard: React.FC<{
  amount?: string;
  subtitle?: string;
  tone?: Tone;
  crossed?: boolean;
}> = ({ amount = "Rp50.000", subtitle = "MODAL AWAL", tone = "mint", crossed = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const slash = spring({
    frame: Math.max(0, frame - 12),
    fps,
    config: STYLE_THEME.springs.snappy,
  });

  const accentColor =
    tone === "danger" ? STYLE_THEME.colors.lossRed : STYLE_THEME.colors.mintAccent;

  return (
    <MintGlassCard tone={tone} width={760} padding="44px 48px">
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 22, fontWeight: 700, color: accentColor, letterSpacing: 1.5 }}>
            {subtitle}
          </span>
          <span
            style={{
              padding: "6px 16px",
              borderRadius: 999,
              backgroundColor: "rgba(255,255,255,0.7)",
              fontSize: 20,
              fontWeight: 700,
              color: accentColor,
            }}
          >
            IDR
          </span>
        </div>
        <div
          style={{
            fontSize: 96,
            fontWeight: 800,
            color: STYLE_THEME.colors.primaryText,
            marginTop: 18,
            letterSpacing: -2,
          }}
        >
          {amount}
        </div>
        {crossed && (
          <div
            style={{
              position: "absolute",
              left: 0,
              top: "58%",
              width: `${slash * 100}%`,
              height: 10,
              borderRadius: 6,
              backgroundColor: STYLE_THEME.colors.lossRed,
              transform: "rotate(-4deg)",
            }}
          />
        )}
      </div>
    </MintGlassCard>
  );
};

export const GoldBarsVector: React.FC<{ badgeText?: string }> = ({ badgeText = "XAU / GOLD" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: STYLE_THEME.springs.pop });
  const shimmerX = interpolate(frame % 60, [0, 60], [-140, 380]);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 24,
        transform: `scale(${0.75 + 0.25 * pop})`,
        opacity: pop,
      }}
    >
      <svg width="420" height="270" viewBox="0 0 420 270">
        <defs>
          <linearGradient id="goldTop" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="55%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#CA8A04" />
          </linearGradient>
          <linearGradient id="goldSide" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#EAB308" />
            <stop offset="100%" stopColor="#A16207" />
          </linearGradient>
          <clipPath id="goldClip">
            <polygon points="85,125 335,125 375,215 45,215" />
          </clipPath>
        </defs>
        {/* Bottom-left bar */}
        <polygon points="55,155 215,155 235,230 35,230" fill="url(#goldTop)" stroke="#854D0E" strokeWidth="3" />
        {/* Bottom-right bar */}
        <polygon points="205,155 365,155 385,230 185,230" fill="url(#goldTop)" stroke="#854D0E" strokeWidth="3" />
        {/* Top center bar */}
        <polygon points="125,75 295,75 320,160 100,160" fill="url(#goldTop)" stroke="#854D0E" strokeWidth="3.5" />
        <polygon points="100,160 320,160 320,178 100,178" fill="url(#goldSide)" stroke="#854D0E" strokeWidth="3" />
        <text x="210" y="128" textAnchor="middle" fill="#713F12" fontSize="26" fontWeight="800" fontFamily="Poppins">
          999.9 GOLD
        </text>
        {/* Shimmer */}
        <g clipPath="url(#goldClip)">
          <rect
            x={shimmerX}
            y="60"
            width="50"
            height="200"
            fill="rgba(255,255,255,0.45)"
            transform="skewX(-22)"
          />
        </g>
      </svg>
      <MintBadgePill label={badgeText} tone="mint" delay={6} />
    </div>
  );
};

export const ChecklistCard: React.FC<{
  title: string;
  items: string[];
}> = ({ title, items }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <MintGlassCard width={820} padding="36px 42px">
      <div style={{ fontSize: 28, fontWeight: 700, color: "#14532D", marginBottom: 24 }}>
        {title}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {items.map((item, idx) => {
          const itemPop = spring({
            frame: Math.max(0, frame - idx * 14),
            fps,
            config: STYLE_THEME.springs.snappy,
          });
          return (
            <div
              key={item}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 18,
                backgroundColor: "rgba(255,255,255,0.82)",
                borderRadius: 18,
                padding: "18px 24px",
                border: "1.5px solid rgba(22, 163, 74, 0.3)",
                transform: `translateX(${(1 - itemPop) * 32}px)`,
                opacity: itemPop,
              }}
            >
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: "50%",
                  backgroundColor: STYLE_THEME.colors.mintBright,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#FFFFFF",
                  fontSize: 24,
                  fontWeight: 800,
                  flexShrink: 0,
                }}
              >
                ✓
              </div>
              <div style={{ fontSize: 32, fontWeight: 700, color: STYLE_THEME.colors.primaryText }}>
                {item}
              </div>
            </div>
          );
        })}
      </div>
    </MintGlassCard>
  );
};

export const PhoneTradeMockup: React.FC<{
  pair?: string;
  price?: string;
  profitText?: string;
}> = ({ pair = "XAU/USD", price = "2,654.80", profitText = "+Rp125.400" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: STYLE_THEME.springs.snappy });

  return (
    <div
      style={{
        width: 420,
        height: 660,
        borderRadius: 48,
        border: "8px solid #111827",
        background: "linear-gradient(180deg, #FFFFFF 0%, #ECFDF5 100%)",
        boxShadow: "0 28px 64px rgba(17, 24, 39, 0.18)",
        padding: "28px 26px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        transform: `translateY(${(1 - pop) * 50}px) scale(${0.9 + 0.1 * pop})`,
        opacity: pop,
      }}
    >
      <div>
        {/* Dynamic island */}
        <div
          style={{
            width: 110,
            height: 22,
            borderRadius: 99,
            backgroundColor: "#111827",
            margin: "0 auto 24px",
          }}
        />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 24, fontWeight: 800, color: "#111827" }}>{pair}</span>
          <span
            style={{
              fontSize: 18,
              fontWeight: 700,
              color: STYLE_THEME.colors.mintAccent,
              backgroundColor: "#DCFCE7",
              padding: "4px 12px",
              borderRadius: 99,
            }}
          >
            LIVE
          </span>
        </div>
        <div style={{ fontSize: 44, fontWeight: 800, color: "#111827", marginTop: 8 }}>
          ${price}
        </div>
        <div style={{ fontSize: 24, fontWeight: 700, color: STYLE_THEME.colors.mintAccent, marginTop: 2 }}>
          {profitText}
        </div>

        {/* Mini candlestick bars */}
        <div
          style={{
            marginTop: 28,
            height: 190,
            borderRadius: 20,
            backgroundColor: "#F0FDF4",
            border: "1.5px solid #BBF7D0",
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-around",
            padding: "20px 18px",
          }}
        >
          {[42, 68, 55, 92, 78, 120, 145].map((h, i) => {
            const barPop = spring({
              frame: Math.max(0, frame - i * 4),
              fps,
              config: STYLE_THEME.springs.snappy,
            });
            return (
              <div
                key={i}
                style={{
                  width: 24,
                  height: h * barPop,
                  borderRadius: 8,
                  backgroundColor: i === 2 || i === 4 ? "#86EFAC" : STYLE_THEME.colors.mintBright,
                }}
              />
            );
          })}
        </div>
      </div>

      <div style={{ display: "flex", gap: 12 }}>
        <div
          style={{
            flex: 1,
            padding: "14px 0",
            borderRadius: 16,
            backgroundColor: STYLE_THEME.colors.mintAccent,
            color: "#FFFFFF",
            textAlign: "center",
            fontSize: 22,
            fontWeight: 700,
          }}
        >
          BUY GOLD
        </div>
      </div>
    </div>
  );
};
