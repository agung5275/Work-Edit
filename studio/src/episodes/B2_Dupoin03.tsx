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
  B2D03A,
  B2D03B,
  B2D03C,
  B2D03D,
  B2D03E,
  B2D03F,
  B2D03G,
  B2D03H,
} from "../components/B2Dupoin03Scenes";
import rawCaptions from "./B2_Dupoin03_captions.json";

const captions = rawCaptions as WhisperWord[];

// 48.63s clean VO + 1.80s DupoinFullBleedOutro
// Total = (319+180+220+255+128+126+185+154+54) - (14+11+14+14+11+14+14+16) = 1621 - 108 = 1513f @ 30fps (50.43s)
export const B2_DUPOIN_03_TOTAL_FRAMES = 1513;

const tZoom = getCreativeTransition(0, 30); // 14f
const tWhip = getCreativeTransition(1, 30); // 11f
const tIris = getCreativeTransition(2, 30); // 14f
const tRack = getCreativeTransition(3, 30); // 14f
const tFadeOutro = {
  presentation: fade() as unknown as TransitionPresentation<Record<string, unknown>>,
  timing: springTiming({ config: { damping: 200 }, durationInFrames: 16 }),
};

export const B2_Dupoin03: React.FC = () => {
  const frame = useCurrentFrame();
  // Smooth fade of watermark + captions before DupoinFullBleedOutro starts at frame 1459
  const chromeOpacity = interpolate(frame, [1441, 1457], [1, 0], {
    easing: Easing.bezier(...STYLE_THEME.easings.easeInSmooth),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <MintCanvas showGrid>
      <Audio src={staticFile("vo/B2_Dupoin03.wav")} />

      {/* Layered SFX synced to exact VO ms timestamps (NO BGM) */}
      <SfxCombo triggerMs={0} layers={[{ category: "whoosh", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 3 }]} />
      <SfxCue category="alert" variant={0} triggerMs={2940} volume={0.12} />
      <SfxCue category="tick" variant={0} triggerMs={4380} volume={0.11} />

      <SfxCombo triggerMs={10167} layers={[{ category: "whip", variant: 0 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="alert" variant={1} triggerMs={12400} volume={0.12} />

      <SfxCombo triggerMs={15800} layers={[{ category: "page", variant: 0 }, { category: "chime", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="pop" variant={2} triggerMs={19700} volume={0.11} />

      <SfxCombo triggerMs={22667} layers={[{ category: "bassWhoosh", variant: 0 }, { category: "riser", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={25600} layers={[{ category: "subImpact", variant: 0 }, { category: "alert", variant: 1, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={30700} layers={[{ category: "whip", variant: 1 }, { category: "pop", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="alert" variant={0} triggerMs={32100} volume={0.11} />

      <SfxCombo triggerMs={34600} layers={[{ category: "swoosh", variant: 0 }, { category: "tick", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="alert" variant={1} triggerMs={36800} volume={0.11} />

      <SfxCombo triggerMs={38333} layers={[{ category: "page", variant: 1 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="alert" variant={0} triggerMs={39800} volume={0.11} />
      <SfxCue category="alert" variant={1} triggerMs={41400} volume={0.11} />

      <SfxCombo triggerMs={44033} layers={[{ category: "whip", variant: 0 }, { category: "softNotif", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={46100} layers={[{ category: "mouseClick", variant: 0 }, { category: "success", variant: 1, offsetFrames: 2 }]} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={319}><B2D03A /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tZoom} />

        <TransitionSeries.Sequence durationInFrames={180}><B2D03B sceneStartMs={10167} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWhip} />

        <TransitionSeries.Sequence durationInFrames={220}><B2D03C sceneStartMs={15800} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tIris} />

        <TransitionSeries.Sequence durationInFrames={255}><B2D03D sceneStartMs={22667} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tRack} />

        <TransitionSeries.Sequence durationInFrames={128}><B2D03E sceneStartMs={30700} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWhip} />

        <TransitionSeries.Sequence durationInFrames={126}><B2D03F sceneStartMs={34600} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tIris} />

        <TransitionSeries.Sequence durationInFrames={185}><B2D03G sceneStartMs={38333} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tRack} />

        <TransitionSeries.Sequence durationInFrames={154}><B2D03H sceneStartMs={44033} /></TransitionSeries.Sequence>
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
