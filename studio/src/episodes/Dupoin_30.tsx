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
import { D30A, D30B, D30C, D30D, D30E, D30F, D30G } from "../components/Dupoin30Scenes";
import rawCaptions from "./Dupoin_30_captions.json";

const captions = rawCaptions as WhisperWord[];

// 55.13s clean VO (49.92s main + 0.59s pause + 4.62s permanent CTA @ 50514ms) + 1.80s DupoinFullBleedOutro, NO BGM
// Total = (371+133+247+276+224+333+167+54) - (14+14+11+14+14+11+16) = 1805 - 94 = 1711f @ 30fps (57.03s)
export const DUPOIN_30_TOTAL_FRAMES = 1711;

const tZoom = getCreativeTransition(0, 30); // 14f
const tWhip = getCreativeTransition(1, 30); // 11f
const tIris = getCreativeTransition(2, 30); // 14f
const tRack = getCreativeTransition(3, 30); // 14f
const tFadeOutro = {
  presentation: fade() as unknown as TransitionPresentation<Record<string, unknown>>,
  timing: springTiming({ config: { damping: 200 }, durationInFrames: 16 }),
};

export const Dupoin_30: React.FC = () => {
  const frame = useCurrentFrame();
  // Smooth fade of watermark + captions before DupoinFullBleedOutro starts at frame 1657
  const chromeOpacity = interpolate(frame, [1639, 1655], [1, 0], {
    easing: Easing.bezier(...STYLE_THEME.easings.easeInSmooth),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <MintCanvas showGrid>
      <Audio src={staticFile("vo/Dupoin_30.wav")} />

      {/* Layered SFX synced to exact VO ms timestamps (NO BGM) */}
      <SfxCombo triggerMs={0} layers={[{ category: "whoosh", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 3 }]} />
      <SfxCue category="alert" variant={0} triggerMs={5240} volume={0.12} />
      <SfxCombo triggerMs={9060} layers={[{ category: "subImpact", variant: 0 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={11900} layers={[{ category: "whip", variant: 0 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="tick" variant={0} triggerMs={14260} volume={0.11} />

      <SfxCombo triggerMs={15867} layers={[{ category: "page", variant: 0 }, { category: "chime", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="success" variant={0} triggerMs={18560} volume={0.11} />

      <SfxCombo triggerMs={23733} layers={[{ category: "swoosh", variant: 0 }, { category: "pop", variant: 2, offsetFrames: 2 }]} />
      <SfxCue category="riser" variant={0} triggerMs={30140} volume={0.1} />
      <SfxCue category="alert" variant={0} triggerMs={31420} volume={0.12} />

      <SfxCombo triggerMs={32467} layers={[{ category: "whip", variant: 1 }, { category: "tap", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="subImpact" variant={0} triggerMs={35860} volume={0.12} />

      <SfxCombo triggerMs={39467} layers={[{ category: "bassWhoosh", variant: 0 }, { category: "chime", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="success" variant={1} triggerMs={42180} volume={0.12} />
      <SfxCue category="pop" variant={1} triggerMs={45240} volume={0.11} />

      <SfxCombo triggerMs={50200} layers={[{ category: "whip", variant: 0 }, { category: "softNotif", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={52050} layers={[{ category: "mouseClick", variant: 0 }, { category: "success", variant: 1, offsetFrames: 2 }]} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={371}><D30A /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tIris} />

        <TransitionSeries.Sequence durationInFrames={133}><D30B sceneStartMs={11900} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tZoom} />

        <TransitionSeries.Sequence durationInFrames={247}><D30C sceneStartMs={15867} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWhip} />

        <TransitionSeries.Sequence durationInFrames={276}><D30D sceneStartMs={23733} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tRack} />

        <TransitionSeries.Sequence durationInFrames={224}><D30E sceneStartMs={32467} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tZoom} />

        <TransitionSeries.Sequence durationInFrames={333}><D30F sceneStartMs={39467} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWhip} />

        <TransitionSeries.Sequence durationInFrames={167}><D30G sceneStartMs={50200} /></TransitionSeries.Sequence>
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
