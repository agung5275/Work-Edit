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
import { D25A, D25B, D25C, D25D, D25E, D25F, D25G } from "../components/Dupoin25Scenes";
import rawCaptions from "./Dupoin_25_captions.json";

const captions = rawCaptions as WhisperWord[];

// 54.89s clean VO (50.273s main + 4.62s permanent CTA) + 1.80s DupoinFullBleedOutro, NO BGM
// Total = (340+155+188+392+269+235+168+54) - (11+14+14+14+11+14+16) = 1801 - 94 = 1707f @ 30fps (56.90s)
export const DUPOIN_25_TOTAL_FRAMES = 1707;

const tZoom = getCreativeTransition(0, 30); // 14f
const tWhip = getCreativeTransition(1, 30); // 11f
const tIris = getCreativeTransition(2, 30); // 14f
const tRack = getCreativeTransition(3, 30); // 14f
const tFadeOutro = {
  presentation: fade() as unknown as TransitionPresentation<Record<string, unknown>>,
  timing: springTiming({ config: { damping: 200 }, durationInFrames: 16 }),
};

export const Dupoin_25: React.FC = () => {
  const frame = useCurrentFrame();
  // Smooth fade of watermark + captions before DupoinFullBleedOutro starts at frame 1653
  const chromeOpacity = interpolate(frame, [1635, 1651], [1, 0], {
    easing: Easing.bezier(...STYLE_THEME.easings.easeInSmooth),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <MintCanvas showGrid>
      <Audio src={staticFile("vo/Dupoin_25.wav")} />

      {/* Layered SFX synced to exact VO ms timestamps (NO BGM) */}
      <SfxCombo triggerMs={0} layers={[{ category: "whoosh", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 3 }]} />
      <SfxCue category="tick" variant={0} triggerMs={3580} volume={0.11} />
      <SfxCombo triggerMs={9840} layers={[{ category: "subImpact", variant: 0 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={10967} layers={[{ category: "whip", variant: 0 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="chime" variant={0} triggerMs={12120} volume={0.11} />

      <SfxCombo triggerMs={15667} layers={[{ category: "page", variant: 0 }, { category: "pop", variant: 2, offsetFrames: 2 }]} />
      <SfxCue category="success" variant={0} triggerMs={20180} volume={0.11} />

      <SfxCombo triggerMs={21467} layers={[{ category: "swoosh", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="riser" variant={0} triggerMs={24680} volume={0.1} />
      <SfxCue category="success" variant={1} triggerMs={25920} volume={0.12} />
      <SfxCue category="chime" variant={1} triggerMs={31520} volume={0.11} />

      <SfxCombo triggerMs={34067} layers={[{ category: "bassWhoosh", variant: 0 }, { category: "tap", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="alert" variant={0} triggerMs={36740} volume={0.11} />
      <SfxCue category="subImpact" variant={0} triggerMs={40320} volume={0.12} />

      <SfxCombo triggerMs={42667} layers={[{ category: "whip", variant: 1 }, { category: "chime", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="success" variant={0} triggerMs={47600} volume={0.12} />

      <SfxCombo triggerMs={50033} layers={[{ category: "whip", variant: 0 }, { category: "softNotif", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={51933} layers={[{ category: "mouseClick", variant: 0 }, { category: "success", variant: 1, offsetFrames: 2 }]} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={340}><D25A /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWhip} />

        <TransitionSeries.Sequence durationInFrames={155}><D25B sceneStartMs={10967} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tIris} />

        <TransitionSeries.Sequence durationInFrames={188}><D25C sceneStartMs={15667} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tRack} />

        <TransitionSeries.Sequence durationInFrames={392}><D25D sceneStartMs={21467} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tZoom} />

        <TransitionSeries.Sequence durationInFrames={269}><D25E sceneStartMs={34067} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWhip} />

        <TransitionSeries.Sequence durationInFrames={235}><D25F sceneStartMs={42667} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tIris} />

        <TransitionSeries.Sequence durationInFrames={168}><D25G sceneStartMs={50033} /></TransitionSeries.Sequence>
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
