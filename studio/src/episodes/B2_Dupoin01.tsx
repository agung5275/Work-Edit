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
  B2D01A,
  B2D01B,
  B2D01C,
  B2D01D,
  B2D01E,
  B2D01F,
  B2D01G,
  B2D01H,
} from "../components/B2Dupoin01Scenes";
import rawCaptions from "./B2_Dupoin01_captions.json";

const captions = rawCaptions as WhisperWord[];

// 50.86s clean VO (45.994s main + 0.25s silence + 4.62s permanent CTA) + 1.80s DupoinFullBleedOutro
// Total = (127+162+120+191+282+334+263+155+54) - (14+11+14+14+11+14+14+16) = 1688 - 108 = 1580f @ 30fps (52.67s)
export const B2_DUPOIN_01_TOTAL_FRAMES = 1580;

const tZoom = getCreativeTransition(0, 30); // 14f
const tWhip = getCreativeTransition(1, 30); // 11f
const tIris = getCreativeTransition(2, 30); // 14f
const tRack = getCreativeTransition(3, 30); // 14f
const tFadeOutro = {
  presentation: fade() as unknown as TransitionPresentation<Record<string, unknown>>,
  timing: springTiming({ config: { damping: 200 }, durationInFrames: 16 }),
};

export const B2_Dupoin01: React.FC = () => {
  const frame = useCurrentFrame();
  // Smooth fade of watermark + captions before DupoinFullBleedOutro starts at frame 1526
  const chromeOpacity = interpolate(frame, [1508, 1524], [1, 0], {
    easing: Easing.bezier(...STYLE_THEME.easings.easeInSmooth),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <MintCanvas showGrid>
      <Audio src={staticFile("vo/B2_Dupoin01.wav")} />

      {/* Layered SFX synced to exact VO ms timestamps (NO BGM) */}
      <SfxCombo triggerMs={0} layers={[{ category: "whoosh", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 3 }]} />
      <SfxCue category="alert" variant={0} triggerMs={2180} volume={0.12} />

      <SfxCombo triggerMs={3767} layers={[{ category: "whip", variant: 0 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="alert" variant={1} triggerMs={5500} volume={0.12} />

      <SfxCombo triggerMs={8800} layers={[{ category: "page", variant: 0 }, { category: "tick", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="alert" variant={0} triggerMs={10320} volume={0.11} />

      <SfxCombo triggerMs={12333} layers={[{ category: "swoosh", variant: 0 }, { category: "chime", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="tap" variant={0} triggerMs={14800} volume={0.11} />

      <SfxCombo triggerMs={18233} layers={[{ category: "bassWhoosh", variant: 0 }, { category: "riser", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={24040} layers={[{ category: "subImpact", variant: 0 }, { category: "alert", variant: 1, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={27267} layers={[{ category: "whip", variant: 1 }, { category: "pop", variant: 2, offsetFrames: 2 }]} />
      <SfxCue category="pop" variant={0} triggerMs={31740} volume={0.11} />
      <SfxCue category="chime" variant={0} triggerMs={35400} volume={0.11} />

      <SfxCombo triggerMs={37933} layers={[{ category: "page", variant: 1 }, { category: "tick", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="alert" variant={0} triggerMs={42160} volume={0.12} />

      <SfxCombo triggerMs={46233} layers={[{ category: "whip", variant: 0 }, { category: "softNotif", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={48367} layers={[{ category: "mouseClick", variant: 0 }, { category: "success", variant: 1, offsetFrames: 2 }]} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={127}><B2D01A /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tZoom} />

        <TransitionSeries.Sequence durationInFrames={162}><B2D01B sceneStartMs={3767} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWhip} />

        <TransitionSeries.Sequence durationInFrames={120}><B2D01C sceneStartMs={8800} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tIris} />

        <TransitionSeries.Sequence durationInFrames={191}><B2D01D sceneStartMs={12333} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tRack} />

        <TransitionSeries.Sequence durationInFrames={282}><B2D01E sceneStartMs={18233} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWhip} />

        <TransitionSeries.Sequence durationInFrames={334}><B2D01F sceneStartMs={27267} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tIris} />

        <TransitionSeries.Sequence durationInFrames={263}><B2D01G sceneStartMs={37933} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tRack} />

        <TransitionSeries.Sequence durationInFrames={155}><B2D01H sceneStartMs={46233} /></TransitionSeries.Sequence>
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
