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
  B2D04A,
  B2D04B,
  B2D04C,
  B2D04D,
  B2D04E,
  B2D04F,
  B2D04G,
  B2D04H,
} from "../components/B2Dupoin04Scenes";
import rawCaptions from "./B2_Dupoin04_captions.json";

const captions = rawCaptions as WhisperWord[];

// 47.97s clean VO + 1.80s DupoinFullBleedOutro
// Total = (316+158+223+174+193+158+170+155+54) - (14+11+14+14+11+14+14+16) = 1601 - 108 = 1493f @ 30fps (49.77s)
export const B2_DUPOIN_04_TOTAL_FRAMES = 1493;

const tZoom = getCreativeTransition(0, 30); // 14f
const tWhip = getCreativeTransition(1, 30); // 11f
const tIris = getCreativeTransition(2, 30); // 14f
const tRack = getCreativeTransition(3, 30); // 14f
const tFadeOutro = {
  presentation: fade() as unknown as TransitionPresentation<Record<string, unknown>>,
  timing: springTiming({ config: { damping: 200 }, durationInFrames: 16 }),
};

export const B2_Dupoin04: React.FC = () => {
  const frame = useCurrentFrame();
  // Smooth fade of watermark + captions before DupoinFullBleedOutro starts at frame 1439
  const chromeOpacity = interpolate(frame, [1421, 1437], [1, 0], {
    easing: Easing.bezier(...STYLE_THEME.easings.easeInSmooth),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <MintCanvas showGrid>
      <Audio src={staticFile("vo/B2_Dupoin04.wav")} />

      {/* Layered SFX synced to exact VO ms timestamps (NO BGM) */}
      <SfxCombo triggerMs={0} layers={[{ category: "whoosh", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 3 }]} />
      <SfxCombo triggerMs={7580} layers={[{ category: "subImpact", variant: 0 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={10067} layers={[{ category: "whip", variant: 0 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="tap" variant={0} triggerMs={12300} volume={0.12} />

      <SfxCombo triggerMs={14967} layers={[{ category: "page", variant: 0 }, { category: "tick", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="pop" variant={2} triggerMs={16200} volume={0.11} />

      <SfxCombo triggerMs={21933} layers={[{ category: "swoosh", variant: 0 }, { category: "chime", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="alert" variant={1} triggerMs={26000} volume={0.12} />

      <SfxCombo triggerMs={27267} layers={[{ category: "whip", variant: 1 }, { category: "riser", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={30400} layers={[{ category: "subImpact", variant: 0 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={33333} layers={[{ category: "page", variant: 1 }, { category: "pop", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="alert" variant={1} triggerMs={34900} volume={0.12} />

      <SfxCombo triggerMs={38133} layers={[{ category: "whip", variant: 0 }, { category: "tick", variant: 1, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={40600} layers={[{ category: "subImpact", variant: 0 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={43333} layers={[{ category: "swoosh", variant: 0 }, { category: "softNotif", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={45467} layers={[{ category: "mouseClick", variant: 0 }, { category: "success", variant: 1, offsetFrames: 2 }]} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={316}><B2D04A /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tZoom} />

        <TransitionSeries.Sequence durationInFrames={158}><B2D04B sceneStartMs={10067} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWhip} />

        <TransitionSeries.Sequence durationInFrames={223}><B2D04C sceneStartMs={14967} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tIris} />

        <TransitionSeries.Sequence durationInFrames={174}><B2D04D sceneStartMs={21933} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tRack} />

        <TransitionSeries.Sequence durationInFrames={193}><B2D04E sceneStartMs={27267} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWhip} />

        <TransitionSeries.Sequence durationInFrames={158}><B2D04F sceneStartMs={33333} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tIris} />

        <TransitionSeries.Sequence durationInFrames={170}><B2D04G sceneStartMs={38133} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tRack} />

        <TransitionSeries.Sequence durationInFrames={155}><B2D04H sceneStartMs={43333} /></TransitionSeries.Sequence>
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
