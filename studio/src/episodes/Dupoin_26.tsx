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
import { D26A, D26B, D26C, D26D, D26E, D26F, D26G } from "../components/Dupoin26Scenes";
import rawCaptions from "./Dupoin_26_captions.json";

const captions = rawCaptions as WhisperWord[];

// 55.30s clean VO (50.683s main + 4.62s permanent CTA) + 1.80s DupoinFullBleedOutro, NO BGM
// Total = (452+173+206+422+134+209+163+54) - (14+11+14+14+14+11+16) = 1813 - 94 = 1719f @ 30fps (57.30s)
export const DUPOIN_26_TOTAL_FRAMES = 1719;

const tZoom = getCreativeTransition(0, 30); // 14f
const tWhip = getCreativeTransition(1, 30); // 11f
const tIris = getCreativeTransition(2, 30); // 14f
const tRack = getCreativeTransition(3, 30); // 14f
const tFadeOutro = {
  presentation: fade() as unknown as TransitionPresentation<Record<string, unknown>>,
  timing: springTiming({ config: { damping: 200 }, durationInFrames: 16 }),
};

export const Dupoin_26: React.FC = () => {
  const frame = useCurrentFrame();
  // Smooth fade of watermark + captions before DupoinFullBleedOutro starts at frame 1665
  const chromeOpacity = interpolate(frame, [1647, 1663], [1, 0], {
    easing: Easing.bezier(...STYLE_THEME.easings.easeInSmooth),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <MintCanvas showGrid>
      <Audio src={staticFile("vo/Dupoin_26.wav")} />

      {/* Layered SFX synced to exact VO ms timestamps (NO BGM) */}
      <SfxCombo triggerMs={0} layers={[{ category: "whoosh", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 3 }]} />
      <SfxCue category="tick" variant={0} triggerMs={2700} volume={0.11} />
      <SfxCombo triggerMs={11560} layers={[{ category: "subImpact", variant: 0 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={14600} layers={[{ category: "whip", variant: 0 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="chime" variant={0} triggerMs={17640} volume={0.11} />

      <SfxCombo triggerMs={20000} layers={[{ category: "page", variant: 0 }, { category: "chime", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="success" variant={0} triggerMs={23460} volume={0.11} />

      <SfxCombo triggerMs={26400} layers={[{ category: "swoosh", variant: 0 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="subImpact" variant={0} triggerMs={31240} volume={0.12} />
      <SfxCue category="riser" variant={0} triggerMs={36560} volume={0.1} />

      <SfxCombo triggerMs={40000} layers={[{ category: "bassWhoosh", variant: 0 }, { category: "tap", variant: 0, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={44000} layers={[{ category: "whip", variant: 1 }, { category: "chime", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="pop" variant={1} triggerMs={46460} volume={0.11} />
      <SfxCue category="alert" variant={0} triggerMs={48600} volume={0.11} />

      <SfxCombo triggerMs={50600} layers={[{ category: "whip", variant: 0 }, { category: "softNotif", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={52130} layers={[{ category: "mouseClick", variant: 0 }, { category: "success", variant: 1, offsetFrames: 2 }]} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={452}><D26A /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tZoom} />

        <TransitionSeries.Sequence durationInFrames={173}><D26B sceneStartMs={14600} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWhip} />

        <TransitionSeries.Sequence durationInFrames={206}><D26C sceneStartMs={20000} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tIris} />

        <TransitionSeries.Sequence durationInFrames={422}><D26D sceneStartMs={26400} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tRack} />

        <TransitionSeries.Sequence durationInFrames={134}><D26E sceneStartMs={40000} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tZoom} />

        <TransitionSeries.Sequence durationInFrames={209}><D26F sceneStartMs={44000} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWhip} />

        <TransitionSeries.Sequence durationInFrames={163}><D26G sceneStartMs={50600} /></TransitionSeries.Sequence>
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
