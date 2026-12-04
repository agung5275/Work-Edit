import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { STYLE_THEME } from "../theme";

type PersonaItem = {
  label: string;
  amountText: string;
  tone?: "neutral" | "profit" | "loss";
  scale?: number;
};

type PersonaCompareProps = {
  left: PersonaItem;
  right: PersonaItem;
};

export const PersonaCompare: React.FC<PersonaCompareProps> = ({ left, right }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const renderCard = (item: PersonaItem, delay: number) => {
    const pop = spring({
      frame: Math.max(0, frame - delay),
      fps,
      config: STYLE_THEME.springs.pop,
    });

    const amountColor =
      item.tone === "loss"
        ? STYLE_THEME.colors.lossRed
        : item.tone === "profit"
          ? STYLE_THEME.colors.mintAccent
          : STYLE_THEME.colors.primaryText;

    const cardScale = item.scale ?? 1;

    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16,
          transform: `scale(${(0.75 + 0.25 * pop) * cardScale})`,
          opacity: pop,
        }}
      >
        <div
          style={{
            fontSize: 38,
            fontWeight: 800,
            color: amountColor,
            letterSpacing: -0.5,
          }}
        >
          {item.amountText}
        </div>
        <div
          style={{
            width: 260,
            height: 260,
            borderRadius: 34,
            background: `linear-gradient(180deg, ${STYLE_THEME.colors.cardFillSoft} 0%, ${STYLE_THEME.colors.cardFillTop} 100%)`,
            border: `2px solid rgba(34, 197, 94, 0.35)`,
            boxShadow: "0 18px 40px rgba(22, 163, 74, 0.10)",
            position: "relative",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-end",
          }}
        >
          <div
            style={{
              width: 96,
              height: 96,
              borderRadius: "50%",
              background: `linear-gradient(180deg, #9EE5B8 0%, #BCEFD0 100%)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 44,
              fontWeight: 800,
              color: STYLE_THEME.colors.primaryText,
              marginBottom: 14,
            }}
          >
            {item.label}
          </div>
          <div
            style={{
              width: 200,
              height: 92,
              borderTopLeftRadius: 100,
              borderTopRightRadius: 100,
              background: `linear-gradient(180deg, #8CDCA9 0%, #D5F2DF 100%)`,
            }}
          />
        </div>
      </div>
    );
  };

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: 64,
        width: "100%",
      }}
    >
      {renderCard(left, 0)}
      {renderCard(right, 8)}
    </div>
  );
};
