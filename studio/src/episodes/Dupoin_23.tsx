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
  D23A,
  D23B,
  D23C,
  D23D,
  D23E,
  D23F,
  D23G,
  D23H,
  D23I,
  D23J,
  D23K,
  D23L,
} from "../components/Dupoin23Scenes";
import rawCaptions from "./Dupoin_23_captions.json";

const captions = rawCaptions as WhisperWord[];

// 90.50s clean VO (includes special $200 + Custom Indicator CTA & risk disclaimer) + 1.80s full-bleed Dupoin outro, NO BGM
// Total = (209+216+206+206+288+107+118+202+319+362+134+509+54) - (14+11+14+14+14+11+14+14+14+11+14+16) = 2930 - 161 = 2769f @ 30fps (92.30s)
export const DUPOIN_23_TOTAL_FRAMES = 2769;

const tZoom = getCreativeTransition(0, 30); // 14f
const tWhip = getCreativeTransition(1, 30); // 11f
const tIris = getCreativeTransition(2, 30); // 14f
const tRack = getCreativeTransition(3, 30); // 14f
const tFadeOutro = {
  presentation: fade() as unknown as TransitionPresentation<Record<string, unknown>>,
  timing: springTiming({ config: { damping: 200 }, durationInFrames: 16 }),
};

export const Dupoin_23: React.FC = () => {
  const frame = useCurrentFrame();
  // Smoothly eased fade of watermark + captions before DupoinFullBleedOutro starts at frame 2715
  const chromeOpacity = interpolate(frame, [2696, 2713], [1, 0], {
    easing: Easing.bezier(...STYLE_THEME.easings.easeInSmooth),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <MintCanvas showGrid>
      <Audio src={staticFile("vo/Dupoin_23.wav")} />

      {/* Layered non-monotonous SFX synced tightly to VO ms beats (NO BGM) */}
      <SfxCombo triggerMs={0} layers={[{ category: "whoosh", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 3 }]} />
      <SfxCue category="impactSlam" variant={0} triggerMs={1400} volume={0.12} />
      <SfxCue category="chime" variant={0} triggerMs={5080} volume={0.12} />

      <SfxCombo triggerMs={6500} layers={[{ category: "whip", variant: 0 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="success" variant={1} triggerMs={10800} volume={0.11} />

      <SfxCombo triggerMs={13333} layers={[{ category: "page", variant: 0 }, { category: "tap", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="sparkle" variant={0} triggerMs={16000} volume={0.11} />

      <SfxCombo triggerMs={19733} layers={[{ category: "swoosh", variant: 0 }, { category: "pop", variant: 2, offsetFrames: 2 }]} />
      <SfxCue category="impactSlam" variant={1} triggerMs={22400} volume={0.12} />

      <SfxCombo triggerMs={26133} layers={[{ category: "bassWhoosh", variant: 0 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="chime" variant={1} triggerMs={31060} volume={0.11} />

      <SfxCombo triggerMs={35267} layers={[{ category: "whip", variant: 1 }, { category: "pop", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="tap" variant={0} triggerMs={36800} volume={0.1} />

      <SfxCombo triggerMs={38467} layers={[{ category: "whoosh", variant: 1 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="success" variant={0} triggerMs={40400} volume={0.12} />

      <SfxCombo triggerMs={41933} layers={[{ category: "page", variant: 0 }, { category: "tap", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="mouseClick" variant={0} triggerMs={44200} volume={0.11} />
      <SfxCue category="chime" variant={2} triggerMs={47200} volume={0.11} />

      <SfxCombo triggerMs={48200} layers={[{ category: "swoosh", variant: 0 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="success" variant={2} triggerMs={55500} volume={0.12} />

      <SfxCombo triggerMs={58367} layers={[{ category: "bassWhoosh", variant: 0 }, { category: "pop", variant: 2, offsetFrames: 2 }]} />
      <SfxCue category="sparkle" variant={1} triggerMs={68400} volume={0.11} />

      <SfxCombo triggerMs={70067} layers={[{ category: "whoosh", variant: 2 }, { category: "impactSlam", variant: 0, offsetFrames: 3 }]} />

      <SfxCombo triggerMs={74067} layers={[{ category: "whip", variant: 0 }, { category: "softNotif", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={84900} layers={[{ category: "mouseClick", variant: 0 }, { category: "success", variant: 1, offsetFrames: 2 }]} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={209}><D23A /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tZoom} />

        <TransitionSeries.Sequence durationInFrames={216}><D23B sceneStartMs={6500} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWhip} />

        <TransitionSeries.Sequence durationInFrames={206}><D23C sceneStartMs={13333} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tIris} />

        <TransitionSeries.Sequence durationInFrames={206}><D23D sceneStartMs={19733} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tRack} />

        <TransitionSeries.Sequence durationInFrames={288}><D23E sceneStartMs={26133} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tZoom} />

        <TransitionSeries.Sequence durationInFrames={107}><D23F sceneStartMs={35267} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWhip} />

        <TransitionSeries.Sequence durationInFrames={118}><D23G sceneStartMs={38467} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tIris} />

        <TransitionSeries.Sequence durationInFrames={202}><D23H sceneStartMs={41933} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tRack} />

        <TransitionSeries.Sequence durationInFrames={319}><D23I sceneStartMs={48200} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tZoom} />

        <TransitionSeries.Sequence durationInFrames={362}><D23J sceneStartMs={58367} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWhip} />

        <TransitionSeries.Sequence durationInFrames={134}><D23K sceneStartMs={70067} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tIris} />

        <TransitionSeries.Sequence durationInFrames={509}><D23L sceneStartMs={74067} /></TransitionSeries.Sequence>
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
