import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { STYLE_THEME } from "../theme";

export type PhraseWord = {
  text: string;
  startFrame: number;
  emphasis?: "normal" | "bold" | "green" | "red";
};

type PhraseCaptionProps = {
  words: PhraseWord[];
  topOffset?: number;
  fontSize?: number;
};

export const PhraseCaption: React.FC<PhraseCaptionProps> = ({
  words,
  topOffset = STYLE_THEME.safeZone.captionTop,
  fontSize = 54,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: STYLE_THEME.springs.snappy,
  });

  return (
    <div
      style={{
        position: "absolute",
        top: topOffset,
        left: STYLE_THEME.safeZone.horizontal,
        right: STYLE_THEME.safeZone.horizontal,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "baseline",
        gap: "10px 16px",
        transform: `translateY(${(1 - enter) * 18}px)`,
        opacity: enter,
      }}
    >
      {words.map((w, idx) => {
        const spoken = frame >= w.startFrame;
        let color: string = spoken
          ? STYLE_THEME.colors.primaryText
          : STYLE_THEME.colors.mutedText;
        if (spoken && w.emphasis === "green") color = STYLE_THEME.colors.mintAccent;
        if (spoken && w.emphasis === "red") color = STYLE_THEME.colors.lossRed;

        const fontWeight =
          w.emphasis === "bold" || w.emphasis === "green" || w.emphasis === "red"
            ? 700
            : spoken
              ? 600
              : 500;

        return (
          <span
            key={`${idx}-${w.text}`}
            style={{
              fontSize,
              fontWeight,
              color,
              lineHeight: 1.2,
              letterSpacing: -0.5,
              transition: "color 80ms ease",
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};
