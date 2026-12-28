import React from "react";
import { Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { TransitionSeries, TransitionPresentation, springTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { MintCanvas } from "../components/MintCanvas";
import { DupoinFullBleedOutro, DupoinWatermark } from "../components/DupoinBrandLayer";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import { getCreativeTransition } from "../components/MotionPrimitives";
import { SfxCombo, SfxCue } from "../components/SfxRig";
import { STYLE_THEME } from "../theme";
import { D21A, D21B, D21C, D21D, D21E, D21F } from "../components/Dupoin21Scenes";
import rawCaptions from "./Dupoin_21_captions.json";

const captions = rawCaptions as WhisperWord[];

// 53.01s clean VO (48.14s main + 0.25s pause + 4.62s permanent CTA) + 1.80s full-bleed Dupoin outro tail, NO BGM
// Total = (279+384+234+300+311+180+54) - (14+11+14+14+11+16) = 1742 - 80 = 1662f @ 30fps (55.40s)
export const DUPOIN_21_TOTAL_FRAMES = 1662;

const tZoom = getCreativeTransition(0, 30); // 14f
const tWhip = getCreativeTransition(1, 30); // 11f
const tIris = getCreativeTransition(2, 30); // 14f
const tRack = getCreativeTransition(3, 30); // 14f
const tFadeOutro = {
  presentation: fade() as unknown as TransitionPresentation<Record<string, unknown>>,
  timing: springTiming({ config: { damping: 200 }, durationInFrames: 16 }),
};

export const Dupoin_21: React.FC = () => {
  const frame = useCurrentFrame();
  // Smoothly eased fade of watermark + captions before DupoinFullBleedOutro starts at frame 1608
  const chromeOpacity = interpolate(frame, [1590, 1606], [1, 0], {
    easing: Easing.bezier(...STYLE_THEME.easings.easeInSmooth),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <MintCanvas showGrid>
      <Audio src={staticFile("vo/Dupoin_21.wav")} />

      {/* Layered non-monotonous SFX synced tightly to VO ms beats (NO BGM) */}
      <SfxCombo triggerMs={0} layers={[{ category: "whoosh", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 3 }]} />
      <SfxCombo triggerMs={5500} layers={[{ category: "alert", variant: 0 }, { category: "subImpact", variant: 0, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={8833} layers={[{ category: "whip", variant: 0 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="tap" variant={0} triggerMs={14120} volume={0.11} />
      <SfxCue category="chime" variant={0} triggerMs={18420} volume={0.11} />

      <SfxCombo triggerMs={21267} layers={[{ category: "page", variant: 0 }, { category: "success", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="sparkle" variant={0} triggerMs={24420} volume={0.12} />

      <SfxCombo triggerMs={28600} layers={[{ category: "swoosh", variant: 0 }, { category: "pop", variant: 2, offsetFrames: 2 }]} />
      <SfxCue category="alert" variant={0} triggerMs={31040} volume={0.1} />
      <SfxCue category="success" variant={0} triggerMs={35300} volume={0.13} />

      <SfxCombo triggerMs={38133} layers={[{ category: "bassWhoosh", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={46000} layers={[{ category: "alert", variant: 0 }, { category: "subImpact", variant: 0, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={48133} layers={[{ category: "whip", variant: 1 }, { category: "softNotif", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={52200} layers={[{ category: "mouseClick", variant: 0 }, { category: "success", variant: 1, offsetFrames: 2 }]} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={279}><D21A /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tZoom} />

        <TransitionSeries.Sequence durationInFrames={384}><D21B sceneStartMs={8833} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWhip} />

        <TransitionSeries.Sequence durationInFrames={234}><D21C sceneStartMs={21267} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tIris} />

        <TransitionSeries.Sequence durationInFrames={300}><D21D sceneStartMs={28600} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tRack} />

        <TransitionSeries.Sequence durationInFrames={311}><D21E sceneStartMs={38133} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWhip} />

        <TransitionSeries.Sequence durationInFrames={180}><D21F sceneStartMs={48133} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tFadeOutro} />

        <TransitionSeries.Sequence durationInFrames={54}><DupoinFullBleedOutro /></TransitionSeries.Sequence>
      </TransitionSeries>

      <DupoinWatermark opacity={chromeOpacity} />

      <div style={{ opacity: chromeOpacity }}>
        <SyncedPhraseBar
          words={captions}
          topOffset={275}
          maxWordsPerPhrase={4}
        />
      </div>
    </MintCanvas>
  );
};
