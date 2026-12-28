export const STYLE_THEME = {
  colors: {
    canvasBase: "#FBFFFC",
    canvasMintAuraA: "#8BE3AD",
    canvasMintAuraB: "#B8F0CD",
    canvasMintAuraC: "#A7ECC1",
    primaryText: "#0F172A",
    secondaryText: "#334155",
    mutedText: "#8C9690",
    mintDeep: "#14532D",
    mintAccent: "#15803D",
    mintBright: "#16A34A",
    mintSoftTile: "rgba(187, 247, 208, 0.55)",
    cardFillTop: "#D5F2DF",
    cardFillBottom: "#80CCA3",
    cardFillSoft: "#DCFCE7",
    cardBorder: "rgba(22, 163, 74, 0.25)",
    // True Apple Liquid Glass layered translucent fills (tinted so cards never blend into white canvas)
    cardGlassBg:
      "linear-gradient(155deg, rgba(228, 251, 237, 0.95) 0%, rgba(194, 243, 214, 0.92) 54%, rgba(158, 233, 189, 0.94) 100%)",
    cardWhiteBg:
      "linear-gradient(155deg, rgba(241, 246, 244, 0.96) 0%, rgba(226, 238, 233, 0.94) 58%, rgba(212, 231, 223, 0.94) 100%)",
    cardDangerBg:
      "linear-gradient(155deg, rgba(255, 242, 243, 0.96) 0%, rgba(254, 224, 226, 0.94) 58%, rgba(253, 200, 206, 0.95) 100%)",
    cardDarkBg:
      "linear-gradient(155deg, rgba(24, 28, 38, 0.92) 0%, rgba(30, 41, 59, 0.90) 100%)",
    cardBorderMint: "rgba(22, 163, 74, 0.30)",
    cardBorderWhite: "rgba(15, 23, 42, 0.14)",
    cardBorderDanger: "rgba(220, 38, 38, 0.28)",
    cardBorderDark: "rgba(148, 163, 184, 0.24)",
    lossRed: "#DC2626",
    selectionBlue: "#3B82F6",
    gridLine: "rgba(22, 163, 74, 0.055)",
  },
  glass: {
    backdropFilter: "blur(24px) saturate(165%)",
    innerRimLight: "rgba(255, 255, 255, 0.96)",
    innerRimDark: "rgba(255, 255, 255, 0.24)",
  },
  shadows: {
    mintCard:
      "0 30px 72px rgba(15, 23, 42, 0.15), 0 14px 32px rgba(16, 185, 129, 0.24), 0 2px 6px rgba(15, 23, 42, 0.08), inset 0 1.5px 0 rgba(255, 255, 255, 0.96)",
    whiteCard:
      "0 28px 66px rgba(15, 23, 42, 0.15), 0 10px 24px rgba(15, 23, 42, 0.08), 0 2px 5px rgba(15, 23, 42, 0.06), inset 0 1.5px 0 rgba(255, 255, 255, 0.98)",
    dangerCard:
      "0 30px 70px rgba(220, 38, 38, 0.20), 0 10px 24px rgba(15, 23, 42, 0.09), inset 0 1.5px 0 rgba(255, 255, 255, 0.94)",
    darkGlass:
      "0 36px 86px rgba(15, 23, 42, 0.34), 0 12px 28px rgba(16, 185, 129, 0.18), inset 0 1.5px 0 rgba(255, 255, 255, 0.24)",
    floatingPill:
      "0 18px 40px rgba(15, 23, 42, 0.14), 0 4px 12px rgba(16, 185, 129, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.95)",
  },
  fonts: {
    family: "Poppins",
  },
  safeZone: {
    top: 230,
    bottom: 320,
    bottomTimeline: 395,
    horizontal: 84,
    captionTop: 280,
    stageTop: 465,
    stageBottom: 320,
  },
  easings: {
    expoOut: [0.16, 1, 0.3, 1] as readonly [number, number, number, number],
    quintOut: [0.22, 1, 0.36, 1] as readonly [number, number, number, number],
    appleFluid: [0.65, 0.05, 0.22, 1] as readonly [number, number, number, number],
    whipInOut: [0.85, 0, 0.15, 1] as readonly [number, number, number, number],
    snapInOut: [0.76, 0, 0.24, 1] as readonly [number, number, number, number],
    rushIn: [0.7, 0, 0.84, 0] as readonly [number, number, number, number],
    backSoft: [0.34, 1.4, 0.64, 1] as readonly [number, number, number, number],
    elasticGentle: [0.22, 1.35, 0.36, 1] as readonly [number, number, number, number],
    easeInSmooth: [0.4, 0, 1, 1] as readonly [number, number, number, number],
  },
  springs: {
    snappy: { damping: 14, stiffness: 240, mass: 0.72 },
    pop: { damping: 11, stiffness: 260, mass: 0.65 },
    breathing: { damping: 20, stiffness: 155, mass: 0.9 },
    smooth: { damping: 200 },
  },
} as const;

export type EasingName = keyof typeof STYLE_THEME.easings;
