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
import { D24A, D24B, D24C, D24D, D24E, D24F, D24G } from "../components/Dupoin24Scenes";
import rawCaptions from "./Dupoin_24_captions.json";

const captions = rawCaptions as WhisperWord[];

// 53.73s clean VO (49.11s main + 4.62s permanent CTA) + 1.80s DupoinFullBleedOutro, NO BGM
// Total = (411+119+162+295+253+305+167+54) - (14+14+11+14+14+11+16) = 1766 - 94 = 1672f @ 30fps (55.73s)
export const DUPOIN_24_TOTAL_FRAMES = 1672;

const tZoom = getCreativeTransition(0, 30); // 14f
const tWhip = getCreativeTransition(1, 30); // 11f
const tIris = getCreativeTransition(2, 30); // 14f
const tRack = getCreativeTransition(3, 30); // 14f
const tFadeOutro = {
  presentation: fade() as unknown as TransitionPresentation<Record<string, unknown>>,
  timing: springTiming({ config: { damping: 200 }, durationInFrames: 16 }),
};

export const Dupoin_24: React.FC = () => {
  const frame = useCurrentFrame();
  // Smooth fade of watermark + captions before DupoinFullBleedOutro starts at frame 1618
  const chromeOpacity = interpolate(frame, [1600, 1616], [1, 0], {
    easing: Easing.bezier(...STYLE_THEME.easings.easeInSmooth),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <MintCanvas showGrid>
      <Audio src={staticFile("vo/Dupoin_24.wav")} />

      {/* Layered SFX synced to exact VO ms timestamps (NO BGM) */}
      <SfxCombo triggerMs={0} layers={[{ category: "whoosh", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 3 }]} />
      <SfxCue category="alert" variant={0} triggerMs={3610} volume={0.12} />
      <SfxCombo triggerMs={11650} layers={[{ category: "subImpact", variant: 0 }, { category: "alert", variant: 1, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={13230} layers={[{ category: "whip", variant: 0 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="tick" variant={0} triggerMs={14690} volume={0.11} />

      <SfxCombo triggerMs={16730} layers={[{ category: "page", variant: 0 }, { category: "chime", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="alert" variant={0} triggerMs={19830} volume={0.11} />

      <SfxCombo triggerMs={21763} layers={[{ category: "swoosh", variant: 0 }, { category: "pop", variant: 2, offsetFrames: 2 }]} />
      <SfxCue category="riser" variant={0} triggerMs={25370} volume={0.1} />
      <SfxCue category="subImpact" variant={0} triggerMs={27190} volume={0.12} />

      <SfxCombo triggerMs={31130} layers={[{ category: "bassWhoosh", variant: 0 }, { category: "tap", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="pop" variant={1} triggerMs={32510} volume={0.11} />
      <SfxCue category="pop" variant={2} triggerMs={37170} volume={0.11} />

      <SfxCombo triggerMs={39097} layers={[{ category: "whip", variant: 1 }, { category: "chime", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="tick" variant={1} triggerMs={43950} volume={0.11} />
      <SfxCue category="alert" variant={1} triggerMs={47090} volume={0.11} />

      <SfxCombo triggerMs={48897} layers={[{ category: "whip", variant: 0 }, { category: "softNotif", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={50775} layers={[{ category: "mouseClick", variant: 0 }, { category: "success", variant: 1, offsetFrames: 2 }]} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={411}><D24A /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tZoom} />

        <TransitionSeries.Sequence durationInFrames={119}><D24B sceneStartMs={13230} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tRack} />

        <TransitionSeries.Sequence durationInFrames={162}><D24C sceneStartMs={16730} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWhip} />

        <TransitionSeries.Sequence durationInFrames={295}><D24D sceneStartMs={21763} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tIris} />

        <TransitionSeries.Sequence durationInFrames={253}><D24E sceneStartMs={31130} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tZoom} />

        <TransitionSeries.Sequence durationInFrames={305}><D24F sceneStartMs={39097} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWhip} />

        <TransitionSeries.Sequence durationInFrames={167}><D24G sceneStartMs={48897} /></TransitionSeries.Sequence>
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
