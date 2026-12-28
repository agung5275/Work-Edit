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

// 53.10s clean VO (48.485s main + 4.62s permanent CTA) + 1.80s DupoinFullBleedOutro, NO BGM
// Total = (392+119+162+295+253+305+167+54) - (14+14+11+14+14+11+16) = 1747 - 94 = 1653f @ 30fps (55.10s)
export const DUPOIN_24_TOTAL_FRAMES = 1653;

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
  // Smooth fade of watermark + captions before DupoinFullBleedOutro starts at frame 1599
  const chromeOpacity = interpolate(frame, [1581, 1597], [1, 0], {
    easing: Easing.bezier(...STYLE_THEME.easings.easeInSmooth),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <MintCanvas showGrid>
      <Audio src={staticFile("vo/Dupoin_24.wav")} />

      {/* Layered SFX synced to exact VO ms timestamps (NO BGM) */}
      <SfxCombo triggerMs={0} layers={[{ category: "whoosh", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 3 }]} />
      <SfxCue category="alert" variant={0} triggerMs={2900} volume={0.12} />
      <SfxCombo triggerMs={11020} layers={[{ category: "subImpact", variant: 0 }, { category: "alert", variant: 1, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={12600} layers={[{ category: "whip", variant: 0 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="tick" variant={0} triggerMs={14060} volume={0.11} />

      <SfxCombo triggerMs={16100} layers={[{ category: "page", variant: 0 }, { category: "chime", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="alert" variant={0} triggerMs={19200} volume={0.11} />

      <SfxCombo triggerMs={21133} layers={[{ category: "swoosh", variant: 0 }, { category: "pop", variant: 2, offsetFrames: 2 }]} />
      <SfxCue category="riser" variant={0} triggerMs={24740} volume={0.1} />
      <SfxCue category="subImpact" variant={0} triggerMs={26560} volume={0.12} />

      <SfxCombo triggerMs={30500} layers={[{ category: "bassWhoosh", variant: 0 }, { category: "tap", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="pop" variant={1} triggerMs={31880} volume={0.11} />
      <SfxCue category="pop" variant={2} triggerMs={36540} volume={0.11} />

      <SfxCombo triggerMs={38467} layers={[{ category: "whip", variant: 1 }, { category: "chime", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="tick" variant={1} triggerMs={43320} volume={0.11} />
      <SfxCue category="alert" variant={1} triggerMs={46460} volume={0.11} />

      <SfxCombo triggerMs={48267} layers={[{ category: "whip", variant: 0 }, { category: "softNotif", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={50145} layers={[{ category: "mouseClick", variant: 0 }, { category: "success", variant: 1, offsetFrames: 2 }]} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={392}><D24A /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tZoom} />

        <TransitionSeries.Sequence durationInFrames={119}><D24B sceneStartMs={12600} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tRack} />

        <TransitionSeries.Sequence durationInFrames={162}><D24C sceneStartMs={16100} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWhip} />

        <TransitionSeries.Sequence durationInFrames={295}><D24D sceneStartMs={21133} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tIris} />

        <TransitionSeries.Sequence durationInFrames={253}><D24E sceneStartMs={30500} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tZoom} />

        <TransitionSeries.Sequence durationInFrames={305}><D24F sceneStartMs={38467} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWhip} />

        <TransitionSeries.Sequence durationInFrames={167}><D24G sceneStartMs={48267} /></TransitionSeries.Sequence>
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
