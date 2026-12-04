import React, { useMemo } from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { STYLE_THEME } from "../theme";

export type WordTimestamp = {
  text: string;
  startMs: number;
  endMs: number;
};

type KineticCaptionProps = {
  words: WordTimestamp[];
  wordsPerLine?: number;
  highlightColor?: string;
  textColor?: string;
  fontSize?: number;
  bottomOffset?: number;
};

export const KineticCaption: React.FC<KineticCaptionProps> = ({
  words,
  wordsPerLine = 4,
  highlightColor = STYLE_THEME.colors.mintAccent,
  textColor = STYLE_THEME.colors.primaryText,
  fontSize = 58,
  bottomOffset = STYLE_THEME.safeZone.bottom,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  const chunks = useMemo(() => {
    const out: WordTimestamp[][] = [];
    for (let i = 0; i < words.length; i += wordsPerLine) {
      out.push(words.slice(i, i + wordsPerLine));
    }
    return out;
  }, [words, wordsPerLine]);

  const activeChunk = chunks.find((chunk) => {
    if (chunk.length === 0) return false;
    const start = chunk[0].startMs;
    const end = chunk[chunk.length - 1].endMs;
    return currentMs >= start && currentMs <= end + 150;
  });

  if (!activeChunk) return null;

  const chunkStartFrame = Math.floor((activeChunk[0].startMs / 1000) * fps);
  const pop = spring({
    frame: Math.max(0, frame - chunkStartFrame),
    fps,
    config: STYLE_THEME.springs.pop,
  });

  return (
    <div
      style={{
        position: "absolute",
        bottom: bottomOffset,
        left: STYLE_THEME.safeZone.horizontal,
        right: STYLE_THEME.safeZone.horizontal,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "10px 14px",
        transform: `scale(${0.88 + 0.12 * pop})`,
        opacity: pop,
        pointerEvents: "none",
      }}
    >
      {activeChunk.map((w, idx) => {
        const isActive = currentMs >= w.startMs && currentMs <= w.endMs + 60;
        return (
          <span
            key={`${w.startMs}-${idx}`}
            style={{
              fontSize,
              fontWeight: 900,
              color: isActive ? highlightColor : textColor,
              textTransform: "uppercase",
              textShadow: "0 4px 16px rgba(0,0,0,0.85), 0 2px 4px rgba(0,0,0,0.95)",
              transform: isActive ? "scale(1.08)" : "scale(1)",
              display: "inline-block",
              lineHeight: 1.15,
            }}
          >
            {w.text.trim()}
          </span>
        );
      })}
    </div>
  );
};
