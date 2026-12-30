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
  B2D02A,
  B2D02B,
  B2D02C,
  B2D02D,
  B2D02E,
  B2D02F,
  B2D02G,
  B2D02H,
} from "../components/B2Dupoin02Scenes";
import rawCaptions from "./B2_Dupoin02_captions.json";

const captions = rawCaptions as WhisperWord[];

// 48.70s clean VO + 1.80s DupoinFullBleedOutro
// Total = (321+159+185+250+136+176+187+155+54) - (14+11+14+14+11+14+14+16) = 1623 - 108 = 1515f @ 30fps (50.50s)
export const B2_DUPOIN_02_TOTAL_FRAMES = 1515;

const tZoom = getCreativeTransition(0, 30); // 14f
const tWhip = getCreativeTransition(1, 30); // 11f
const tIris = getCreativeTransition(2, 30); // 14f
const tRack = getCreativeTransition(3, 30); // 14f
const tFadeOutro = {
  presentation: fade() as unknown as TransitionPresentation<Record<string, unknown>>,
  timing: springTiming({ config: { damping: 200 }, durationInFrames: 16 }),
};

export const B2_Dupoin02: React.FC = () => {
  const frame = useCurrentFrame();
  // Smooth fade of watermark + captions before DupoinFullBleedOutro starts at frame 1461
  const chromeOpacity = interpolate(frame, [1443, 1459], [1, 0], {
    easing: Easing.bezier(...STYLE_THEME.easings.easeInSmooth),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <MintCanvas showGrid>
      <Audio src={staticFile("vo/B2_Dupoin02.wav")} />

      {/* Layered SFX synced to exact VO ms timestamps (NO BGM) */}
      <SfxCombo triggerMs={0} layers={[{ category: "whoosh", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 3 }]} />
      <SfxCue category="alert" variant={0} triggerMs={2267} volume={0.12} />
      <SfxCue category="alert" variant={0} triggerMs={7733} volume={0.11} />

      <SfxCombo triggerMs={10233} layers={[{ category: "whip", variant: 0 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="tick" variant={0} triggerMs={11400} volume={0.11} />
      <SfxCue category="alert" variant={0} triggerMs={13433} volume={0.12} />

      <SfxCombo triggerMs={15167} layers={[{ category: "page", variant: 0 }, { category: "chime", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="tap" variant={0} triggerMs={16767} volume={0.11} />

      <SfxCombo triggerMs={20867} layers={[{ category: "swoosh", variant: 0 }, { category: "tick", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="alert" variant={0} triggerMs={23800} volume={0.12} />
      <SfxCue category="pop" variant={2} triggerMs={25500} volume={0.12} />

      <SfxCombo triggerMs={28733} layers={[{ category: "bassWhoosh", variant: 0 }, { category: "riser", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={30867} layers={[{ category: "subImpact", variant: 0 }, { category: "chime", variant: 1, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={32900} layers={[{ category: "whip", variant: 1 }, { category: "page", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="tap" variant={1} triggerMs={35600} volume={0.11} />
      <SfxCue category="alert" variant={0} triggerMs={36800} volume={0.12} />

      <SfxCombo triggerMs={38300} layers={[{ category: "page", variant: 0 }, { category: "tick", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={42467} layers={[{ category: "subImpact", variant: 1 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={44067} layers={[{ category: "whip", variant: 0 }, { category: "softNotif", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={46133} layers={[{ category: "mouseClick", variant: 0 }, { category: "success", variant: 1, offsetFrames: 2 }]} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={321}><B2D02A /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tZoom} />

        <TransitionSeries.Sequence durationInFrames={159}><B2D02B sceneStartMs={10233} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWhip} />

        <TransitionSeries.Sequence durationInFrames={185}><B2D02C sceneStartMs={15167} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tIris} />

        <TransitionSeries.Sequence durationInFrames={250}><B2D02D sceneStartMs={20867} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tRack} />

        <TransitionSeries.Sequence durationInFrames={136}><B2D02E sceneStartMs={28733} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWhip} />

        <TransitionSeries.Sequence durationInFrames={176}><B2D02F sceneStartMs={32900} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tIris} />

        <TransitionSeries.Sequence durationInFrames={187}><B2D02G sceneStartMs={38300} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tRack} />

        <TransitionSeries.Sequence durationInFrames={155}><B2D02H sceneStartMs={44067} /></TransitionSeries.Sequence>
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
