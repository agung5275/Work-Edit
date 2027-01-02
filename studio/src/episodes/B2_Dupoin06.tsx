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
  B2D06A,
  B2D06B,
  B2D06C,
  B2D06D,
  B2D06E,
  B2D06F,
  B2D06G,
  B2D06H,
} from "../components/B2Dupoin06Scenes";
import rawCaptions from "./B2_Dupoin06_captions.json";

const captions = rawCaptions as WhisperWord[];

// 42.87s clean VO (38.00s main + 0.25s + 4.62s CTA) + 1.80s DupoinFullBleedOutro
// Total = (235+156+181+205+160+122+175+163+54) - (14+11+14+14+11+14+14+16) = 1451 - 108 = 1343f @ 30fps (44.77s)
export const B2_DUPOIN_06_TOTAL_FRAMES = 1343;

const tZoom = getCreativeTransition(0, 30); // 14f
const tWhip = getCreativeTransition(1, 30); // 11f
const tIris = getCreativeTransition(2, 30); // 14f
const tRack = getCreativeTransition(3, 30); // 14f
const tFadeOutro = {
  presentation: fade() as unknown as TransitionPresentation<Record<string, unknown>>,
  timing: springTiming({ config: { damping: 200 }, durationInFrames: 16 }),
};

export const B2_Dupoin06: React.FC = () => {
  const frame = useCurrentFrame();
  // Smooth fade of watermark + captions before DupoinFullBleedOutro starts at frame 1289
  const chromeOpacity = interpolate(frame, [1271, 1287], [1, 0], {
    easing: Easing.bezier(...STYLE_THEME.easings.easeInSmooth),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <MintCanvas showGrid>
      <Audio src={staticFile("vo/B2_Dupoin06.wav")} />

      {/* Layered SFX synced to exact VO ms timestamps (NO BGM) */}
      <SfxCombo triggerMs={0} layers={[{ category: "whoosh", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 3 }]} />
      <SfxCue category="tick" variant={0} triggerMs={1840} volume={0.12} />
      <SfxCombo triggerMs={3760} layers={[{ category: "subImpact", variant: 0 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={7367} layers={[{ category: "whip", variant: 0 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="tap" variant={0} triggerMs={8600} volume={0.12} />
      <SfxCue category="alert" variant={1} triggerMs={10300} volume={0.12} />

      <SfxCombo triggerMs={12200} layers={[{ category: "page", variant: 0 }, { category: "tick", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="riser" variant={0} triggerMs={16020} volume={0.11} />

      <SfxCombo triggerMs={17767} layers={[{ category: "subImpact", variant: 0 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={21620} layers={[{ category: "swoosh", variant: 0 }, { category: "chime", variant: 0, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={24133} layers={[{ category: "whip", variant: 1 }, { category: "pop", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="alert" variant={1} triggerMs={27060} volume={0.12} />

      <SfxCombo triggerMs={29100} layers={[{ category: "page", variant: 1 }, { category: "tick", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="tap" variant={0} triggerMs={30400} volume={0.12} />

      <SfxCombo triggerMs={32700} layers={[{ category: "whip", variant: 0 }, { category: "pop", variant: 2, offsetFrames: 2 }]} />
      <SfxCue category="tap" variant={1} triggerMs={34560} volume={0.11} />
      <SfxCue category="chime" variant={1} triggerMs={36100} volume={0.11} />

      <SfxCombo triggerMs={38067} layers={[{ category: "swoosh", variant: 0 }, { category: "softNotif", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={40230} layers={[{ category: "mouseClick", variant: 0 }, { category: "success", variant: 1, offsetFrames: 2 }]} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={235}><B2D06A /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tZoom} />

        <TransitionSeries.Sequence durationInFrames={156}><B2D06B sceneStartMs={7367} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWhip} />

        <TransitionSeries.Sequence durationInFrames={181}><B2D06C sceneStartMs={12200} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tIris} />

        <TransitionSeries.Sequence durationInFrames={205}><B2D06D sceneStartMs={17767} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tRack} />

        <TransitionSeries.Sequence durationInFrames={160}><B2D06E sceneStartMs={24133} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWhip} />

        <TransitionSeries.Sequence durationInFrames={122}><B2D06F sceneStartMs={29100} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tIris} />

        <TransitionSeries.Sequence durationInFrames={175}><B2D06G sceneStartMs={32700} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tRack} />

        <TransitionSeries.Sequence durationInFrames={163}><B2D06H sceneStartMs={38067} /></TransitionSeries.Sequence>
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
