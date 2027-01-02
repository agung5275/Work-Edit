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
import {
  B2D05A,
  B2D05B,
  B2D05C,
  B2D05D,
  B2D05E,
  B2D05F,
  B2D05G,
  B2D05H,
} from "../components/B2Dupoin05Scenes";
import rawCaptions from "./B2_Dupoin05_captions.json";

const captions = rawCaptions as WhisperWord[];

// 48.98s clean VO (44.11s main + 0.25s + 4.62s CTA) + 1.80s DupoinFullBleedOutro
// Total = (298+173+221+381+140+74+129+165+54) - (14+11+14+14+11+14+14+16) = 1635 - 108 = 1527f @ 30fps (50.90s)
export const B2_DUPOIN_05_TOTAL_FRAMES = 1527;

const tZoom = getCreativeTransition(0, 30); // 14f
const tWhip = getCreativeTransition(1, 30); // 11f
const tIris = getCreativeTransition(2, 30); // 14f
const tRack = getCreativeTransition(3, 30); // 14f
const tFadeOutro = {
  presentation: fade() as unknown as TransitionPresentation<Record<string, unknown>>,
  timing: springTiming({ config: { damping: 200 }, durationInFrames: 16 }),
};

export const B2_Dupoin05: React.FC = () => {
  const frame = useCurrentFrame();
  // Smooth fade of watermark + captions before DupoinFullBleedOutro starts at frame 1473
  const chromeOpacity = interpolate(frame, [1455, 1471], [1, 0], {
    easing: Easing.bezier(...STYLE_THEME.easings.easeInSmooth),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <MintCanvas showGrid>
      <Audio src={staticFile("vo/B2_Dupoin05.wav")} />

      {/* Layered SFX synced to exact VO ms timestamps (NO BGM) */}
      <SfxCombo triggerMs={0} layers={[{ category: "whoosh", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 3 }]} />
      <SfxCue category="tick" variant={0} triggerMs={3420} volume={0.12} />
      <SfxCombo triggerMs={6950} layers={[{ category: "subImpact", variant: 0 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={9467} layers={[{ category: "whip", variant: 0 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="tap" variant={0} triggerMs={10800} volume={0.12} />
      <SfxCue category="tap" variant={1} triggerMs={12200} volume={0.12} />
      <SfxCue category="alert" variant={1} triggerMs={13600} volume={0.12} />

      <SfxCombo triggerMs={14867} layers={[{ category: "page", variant: 0 }, { category: "tick", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="riser" variant={0} triggerMs={19300} volume={0.11} />

      <SfxCombo triggerMs={21767} layers={[{ category: "subImpact", variant: 0 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="tap" variant={0} triggerMs={24020} volume={0.12} />
      <SfxCombo triggerMs={27680} layers={[{ category: "swoosh", variant: 0 }, { category: "chime", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="pop" variant={2} triggerMs={31620} volume={0.12} />

      <SfxCombo triggerMs={34000} layers={[{ category: "whip", variant: 1 }, { category: "pop", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="alert" variant={1} triggerMs={36200} volume={0.12} />

      <SfxCombo triggerMs={38300} layers={[{ category: "page", variant: 1 }, { category: "tick", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="tap" variant={0} triggerMs={38850} volume={0.11} />
      <SfxCue category="tap" variant={1} triggerMs={39300} volume={0.11} />

      <SfxCombo triggerMs={40300} layers={[{ category: "whip", variant: 0 }, { category: "riser", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={41520} layers={[{ category: "subImpact", variant: 0 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={44133} layers={[{ category: "swoosh", variant: 0 }, { category: "softNotif", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={46300} layers={[{ category: "mouseClick", variant: 0 }, { category: "success", variant: 1, offsetFrames: 2 }]} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={298}><B2D05A /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tZoom} />

        <TransitionSeries.Sequence durationInFrames={173}><B2D05B sceneStartMs={9467} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWhip} />

        <TransitionSeries.Sequence durationInFrames={221}><B2D05C sceneStartMs={14867} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tIris} />

        <TransitionSeries.Sequence durationInFrames={381}><B2D05D sceneStartMs={21767} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tRack} />

        <TransitionSeries.Sequence durationInFrames={140}><B2D05E sceneStartMs={34000} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWhip} />

        <TransitionSeries.Sequence durationInFrames={74}><B2D05F sceneStartMs={38300} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tIris} />

        <TransitionSeries.Sequence durationInFrames={129}><B2D05G sceneStartMs={40300} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tRack} />

        <TransitionSeries.Sequence durationInFrames={165}><B2D05H sceneStartMs={44133} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tFadeOutro} />

        <TransitionSeries.Sequence durationInFrames={54}><DupoinFullBleedOutro /></TransitionSeries.Sequence>
      </TransitionSeries>

      <DupoinWatermark opacity={chromeOpacity} />
      <div style={{ opacity: chromeOpacity }}>
        <SyncedPhraseBar words={captions} topOffset={275} maxWordsPerPhrase={4} />
      </div>
    </MintCanvas>
  );
};
