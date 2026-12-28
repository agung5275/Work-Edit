import React, { useMemo } from "react";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { STYLE_THEME } from "../theme";

export type WhisperWord = {
  text: string;
  startMs: number;
  endMs: number;
  confidence?: number;
};

export type CaptionVariant =
  | "auto"
  | "progressive"
  | "karaoke-pop"
  | "editorial-underline";

const AUTO_ROTATION: Array<Exclude<CaptionVariant, "auto">> = [
  "progressive",
  "karaoke-pop",
  "editorial-underline",
];

const GREEN_KEYWORDS = new Set([
  "gold",
  "modal",
  "resmi",
  "terdaftar",
  "aman",
  "nyata",
  "gratis",
  "berkembang",
  "dikembangin",
  "benefit",
  "profit",
  "dupoin",
  "trading",
  "cuan",
  "tumbuh",
  "liquid",
  "investasi",
  "untung",
  "keuntungan",
  "keamanan",
  "scalvex",
  "anti-mc",
  "canggih",
  "solusinya",
  "konsistensi",
  "nfp",
  "emas",
  "menguat",
  "dorongan",
  "kuat",
  "follow",
  "memahami",
  "kecerdasan",
  "buatan",
  "akurat",
  "otomatis",
  "adaptif",
  "maksimal",
  "percaya",
  "buktikan",
  "fomc",
  "cpi",
  "melandai",
  "jeda",
  "edukasi",
  "harian",
  "edukator",
  "teruji",
  "terarah",
  "dolar",
  "adaptif",
  "eksekusi",
  "detik",
  "24",
]);

const RED_KEYWORDS = new Set([
  "habis",
  "parah",
  "hilang",
  "crypto",
  "nol",
  "buncit",
  "dibuang",
  "foya-foya",
  "foya",
  "rugi",
  "ruginya",
  "juta",
  "boncos",
  "risiko",
  "bahaya",
  "takut",
  "serakah",
  "kerugian",
  "tekanan",
  "pengangguran",
  "jangan",
  "sell",
  "kontroversial",
  "ketinggalan",
  "panik",
  "goyang",
  "ludes",
  "donasi",
  "hancur",
  "sendirian",
  "nebak",
  "nyekek",
  "mustahil",
  "buang",
  "mc.",
  "mc",
  "jebol",
  "merah",
  "nyangkut",
  "anjlok",
  "begadang",
  "kaku",
  "salah",
  "sapu",
  "kesapu",
  "whipsaw",
  "dibanting",
  "nyesek",
  "liar",
]);

function detectTone(raw: string): "normal" | "green" | "red" {
  const clean = raw.toLowerCase().replace(/[^a-z0-9-]/g, "");
  if (GREEN_KEYWORDS.has(clean)) return "green";
  if (RED_KEYWORDS.has(clean)) return "red";
  return "normal";
}

/**
 * Clean, interactive kinetic caption bar with NO chunky background shapes or boxes.
 * Smooth progressive word highlighting, subtle tactile lift on active words, and thin emphasis underlines.
 */
export const SyncedPhraseBar: React.FC<{
  words: WhisperWord[];
  topOffset?: number;
  fontSize?: number;
  maxWordsPerPhrase?: number;
  variant?: CaptionVariant;
}> = ({
  words,
  topOffset = STYLE_THEME.safeZone.captionTop,
  fontSize = 54,
  maxWordsPerPhrase = 4,
  variant = "auto",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  const phrases = useMemo(() => {
    const groups: WhisperWord[][] = [];
    let current: WhisperWord[] = [];
    let currentChars = 0;
    const hardWordCap = Math.min(5, Math.max(2, maxWordsPerPhrase));

    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      const trimmed = w.text.trim();
      const nextChars = currentChars + (current.length > 0 ? 1 : 0) + trimmed.length;

      // Never exceed 1 line: if adding a 5th word (or even 4th) pushes char budget past 24, break early at <= 4 words
      if (
        current.length > 0 &&
        (current.length >= hardWordCap || (current.length >= 3 && nextChars > 24))
      ) {
        groups.push(current);
        current = [];
        currentChars = 0;
      }

      current.push(w);
      currentChars += (current.length > 1 ? 1 : 0) + trimmed.length;

      const endsSentence = /[.?!,]$/.test(trimmed);
      const nextGap =
        i + 1 < words.length ? words[i + 1].startMs - w.endMs : 9999;

      if (
        current.length >= hardWordCap ||
        (current.length >= 4 && currentChars >= 21) ||
        endsSentence ||
        nextGap > 240
      ) {
        groups.push(current);
        current = [];
        currentChars = 0;
      }
    }
    if (current.length > 0) groups.push(current);
    return groups;
  }, [words, maxWordsPerPhrase]);

  const activeIndex = useMemo(() => {
    for (let i = 0; i < phrases.length; i++) {
      const group = phrases[i];
      const start = group[0].startMs;
      const nextStart =
        i + 1 < phrases.length
          ? phrases[i + 1][0].startMs
          : group[group.length - 1].endMs + 500;
      if (currentMs >= start && currentMs < nextStart) {
        return i;
      }
    }
    return currentMs < (phrases[0]?.[0]?.startMs ?? 0) ? 0 : -1;
  }, [phrases, currentMs]);

  if (activeIndex < 0) return null;
  const activeGroup = phrases[activeIndex];
  const groupStartFrame = Math.floor((activeGroup[0].startMs / 1000) * fps);

  const resolvedVariant: Exclude<CaptionVariant, "auto"> =
    variant === "auto"
      ? AUTO_ROTATION[Math.floor(activeIndex / 3) % AUTO_ROTATION.length]
      : variant;

  const enterDur = Math.max(6, Math.round((8 / 30) * fps));
  const enter =
    activeIndex === 0
      ? 1
      : interpolate(frame - groupStartFrame, [0, enterDur], [0, 1], {
          easing: Easing.bezier(...STYLE_THEME.easings.expoOut),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  const activeCharCount = activeGroup.reduce((acc, w) => acc + w.text.trim().length, 0) + Math.max(0, activeGroup.length - 1);
  // Fit single line cleanly: auto-scale down when a 4-5 word phrase has long words
  const effectiveFontSize =
    activeCharCount > 31
      ? Math.round(fontSize * 0.74)
      : activeCharCount > 27
        ? Math.round(fontSize * 0.80)
        : activeCharCount > 23
          ? Math.round(fontSize * 0.88)
          : fontSize;

  return (
    <div
      style={{
        position: "absolute",
        top: topOffset,
        left: STYLE_THEME.safeZone.horizontal,
        right: STYLE_THEME.safeZone.horizontal,
        display: "flex",
        justifyContent: "center",
        zIndex: 20,
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "nowrap",
          whiteSpace: "nowrap",
          justifyContent: "center",
          alignItems: "baseline",
          gap: "0 14px",
          transform: `translateY(${(1 - enter) * 10}px)`,
          opacity: enter,
          filter:
            enter < 0.9 ? `blur(${((1 - enter) * 2.5).toFixed(1)}px)` : "none",
        }}
      >
        {activeGroup.map((w, idx) => {
          const spoken = currentMs >= w.startMs - 30;
          const isCurrentlySpoken =
            currentMs >= w.startMs - 30 && currentMs <= w.endMs + 90;
          const wordStartFrame = Math.floor((w.startMs / 1000) * fps);
          const wordPop = spring({
            frame: Math.max(0, frame - wordStartFrame),
            fps,
            config: STYLE_THEME.springs.snappy,
          });

          const tone = detectTone(w.text);

          const color = !spoken
            ? STYLE_THEME.colors.mutedText
            : tone === "green"
              ? STYLE_THEME.colors.mintAccent
              : tone === "red"
                ? STYLE_THEME.colors.lossRed
                : STYLE_THEME.colors.primaryText;

          // Subtle interactive scale & lift — no chunky shapes or flashy overshoot
          const wordScale =
            resolvedVariant === "karaoke-pop" && isCurrentlySpoken
              ? 1 + 0.055 * wordPop
              : spoken
                ? 1.01
                : 0.985;

          const wordLift =
            resolvedVariant === "karaoke-pop" && isCurrentlySpoken
              ? -3 * wordPop
              : 0;

          const showUnderline =
            resolvedVariant === "editorial-underline" &&
            spoken &&
            tone !== "normal";

          const underlineColor =
            tone === "red"
              ? STYLE_THEME.colors.lossRed
              : STYLE_THEME.colors.mintBright;

          const weight = spoken ? (tone !== "normal" ? 800 : 700) : 500;

          return (
            <span
              key={`${w.startMs}-${idx}`}
              style={{
                position: "relative",
                fontSize: effectiveFontSize,
                fontWeight: weight,
                color,
                lineHeight: 1.24,
                letterSpacing: -0.6,
                textAlign: "center",
                display: "inline-block",
                padding: "0 2px 4px",
                transform: `translateY(${wordLift}px) scale(${wordScale})`,
              }}
            >
              {w.text.trim()}
              {showUnderline && (
                <span
                  style={{
                    position: "absolute",
                    left: 2,
                    right: 2,
                    bottom: 0,
                    height: 3.5,
                    borderRadius: 99,
                    backgroundColor: underlineColor,
                    transform: `scaleX(${wordPop})`,
                    transformOrigin: "left center",
                  }}
                />
              )}
            </span>
          );
        })}
      </div>
    </div>
  );
};
