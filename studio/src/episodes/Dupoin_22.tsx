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
import { D22A, D22B, D22C, D22D, D22E, D22F, D22G } from "../components/Dupoin22Scenes";
import rawCaptions from "./Dupoin_22_captions.json";

const captions = rawCaptions as WhisperWord[];

// 52.32s clean VO (47.45s main + 0.25s pause + 4.62s permanent CTA) + 1.80s DupoinFullBleedOutro, NO BGM
// Total = (388+145+152+440+136+248+160+54) - (14+11+14+14+14+11+16) = 1723 - 94 = 1629f @ 30fps (54.30s)
export const DUPOIN_22_TOTAL_FRAMES = 1629;

const tZoom = getCreativeTransition(0, 30); // 14f
const tWhip = getCreativeTransition(1, 30); // 11f
const tIris = getCreativeTransition(2, 30); // 14f
const tRack = getCreativeTransition(3, 30); // 14f
const tFadeOutro = {
  presentation: fade() as unknown as TransitionPresentation<Record<string, unknown>>,
  timing: springTiming({ config: { damping: 200 }, durationInFrames: 16 }),
};

export const Dupoin_22: React.FC = () => {
  const frame = useCurrentFrame();
  // Smooth fade of watermark + captions before DupoinFullBleedOutro starts at frame 1575
  const chromeOpacity = interpolate(frame, [1557, 1573], [1, 0], {
    easing: Easing.bezier(...STYLE_THEME.easings.easeInSmooth),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <MintCanvas showGrid>
      <Audio src={staticFile("vo/Dupoin_22.wav")} />

      {/* Layered SFX synced to exact VO ms timestamps (NO BGM) */}
      <SfxCombo triggerMs={0} layers={[{ category: "whoosh", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 3 }]} />
      <SfxCue category="alert" variant={0} triggerMs={5320} volume={0.12} />
      <SfxCombo triggerMs={11950} layers={[{ category: "subImpact", variant: 0 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={12467} layers={[{ category: "whip", variant: 0 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="tick" variant={0} triggerMs={15880} volume={0.11} />

      <SfxCombo triggerMs={16933} layers={[{ category: "page", variant: 0 }, { category: "chime", variant: 0, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={21533} layers={[{ category: "swoosh", variant: 0 }, { category: "pop", variant: 2, offsetFrames: 2 }]} />
      <SfxCue category="riser" variant={0} triggerMs={25420} volume={0.1} />
      <SfxCue category="alert" variant={0} triggerMs={30300} volume={0.11} />
      <SfxCue category="subImpact" variant={0} triggerMs={35000} volume={0.12} />

      <SfxCombo triggerMs={35733} layers={[{ category: "bassWhoosh", variant: 0 }, { category: "tap", variant: 0, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={39800} layers={[{ category: "whip", variant: 1 }, { category: "chime", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="pop" variant={1} triggerMs={43760} volume={0.11} />
      <SfxCue category="success" variant={1} triggerMs={45720} volume={0.12} />

      <SfxCombo triggerMs={47700} layers={[{ category: "whip", variant: 0 }, { category: "softNotif", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={49200} layers={[{ category: "mouseClick", variant: 0 }, { category: "success", variant: 1, offsetFrames: 2 }]} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={388}><D22A /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tZoom} />

        <TransitionSeries.Sequence durationInFrames={145}><D22B sceneStartMs={12467} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWhip} />

        <TransitionSeries.Sequence durationInFrames={152}><D22C sceneStartMs={16933} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tIris} />

        <TransitionSeries.Sequence durationInFrames={440}><D22D sceneStartMs={21533} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tRack} />

        <TransitionSeries.Sequence durationInFrames={136}><D22E sceneStartMs={35733} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tZoom} />

        <TransitionSeries.Sequence durationInFrames={248}><D22F sceneStartMs={39800} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWhip} />

        <TransitionSeries.Sequence durationInFrames={160}><D22G sceneStartMs={47700} /></TransitionSeries.Sequence>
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
