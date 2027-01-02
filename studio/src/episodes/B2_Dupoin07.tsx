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
  B2D07A,
  B2D07B,
  B2D07C,
  B2D07D,
  B2D07E,
  B2D07F,
  B2D07G,
  B2D07H,
} from "../components/B2Dupoin07Scenes";
import rawCaptions from "./B2_Dupoin07_captions.json";

const captions = rawCaptions as WhisperWord[];

// 38.07s clean VO (33.20s main + 0.25s + 4.62s CTA) + 1.80s DupoinFullBleedOutro
// Total = (221+151+138+71+176+191+137+169+54) - (14+11+14+14+14+11+14+16) = 1308 - 108 = 1200f @ 30fps (40.00s)
export const B2_DUPOIN_07_TOTAL_FRAMES = 1200;

const tZoom = getCreativeTransition(0, 30); // 14f
const tWhip = getCreativeTransition(1, 30); // 11f
const tIris = getCreativeTransition(2, 30); // 14f
const tRack = getCreativeTransition(3, 30); // 14f
const tFadeOutro = {
  presentation: fade() as unknown as TransitionPresentation<Record<string, unknown>>,
  timing: springTiming({ config: { damping: 200 }, durationInFrames: 16 }),
};

export const B2_Dupoin07: React.FC = () => {
  const frame = useCurrentFrame();
  // Smooth fade of watermark + captions before DupoinFullBleedOutro starts at frame 1146
  const chromeOpacity = interpolate(frame, [1128, 1144], [1, 0], {
    easing: Easing.bezier(...STYLE_THEME.easings.easeInSmooth),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <MintCanvas showGrid>
      <Audio src={staticFile("vo/B2_Dupoin07.wav")} />

      {/* Layered SFX synced to exact VO ms timestamps (NO BGM) */}
      <SfxCombo triggerMs={0} layers={[{ category: "whoosh", variant: 0 }, { category: "alert", variant: 0, offsetFrames: 3 }]} />
      <SfxCue category="tick" variant={0} triggerMs={2460} volume={0.12} />
      <SfxCue category="subImpact" variant={0} triggerMs={4660} volume={0.13} />

      <SfxCombo triggerMs={6900} layers={[{ category: "whip", variant: 0 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="tap" variant={0} triggerMs={7900} volume={0.12} />
      <SfxCue category="tap" variant={1} triggerMs={9360} volume={0.12} />
      <SfxCue category="alert" variant={1} triggerMs={10180} volume={0.12} />

      <SfxCombo triggerMs={11550} layers={[{ category: "page", variant: 0 }, { category: "tick", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="riser" variant={0} triggerMs={14000} volume={0.11} />

      <SfxCombo triggerMs={15700} layers={[{ category: "subImpact", variant: 0 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="pop" variant={0} triggerMs={16600} volume={0.12} />
      <SfxCue category="pop" variant={1} triggerMs={17040} volume={0.12} />

      <SfxCombo triggerMs={17600} layers={[{ category: "swoosh", variant: 0 }, { category: "chime", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="tap" variant={0} triggerMs={18980} volume={0.12} />
      <SfxCue category="tap" variant={1} triggerMs={20600} volume={0.12} />

      <SfxCombo triggerMs={23000} layers={[{ category: "whip", variant: 1 }, { category: "subImpact", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="alert" variant={0} triggerMs={24920} volume={0.13} />
      <SfxCue category="riser" variant={0} triggerMs={27220} volume={0.11} />

      <SfxCombo triggerMs={29000} layers={[{ category: "page", variant: 1 }, { category: "tick", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="tap" variant={0} triggerMs={30100} volume={0.11} />
      <SfxCombo triggerMs={31267} layers={[{ category: "mouseClick", variant: 0 }, { category: "success", variant: 0, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={33100} layers={[{ category: "swoosh", variant: 0 }, { category: "softNotif", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={35267} layers={[{ category: "mouseClick", variant: 0 }, { category: "success", variant: 1, offsetFrames: 2 }]} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={221}><B2D07A /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tZoom} />

        <TransitionSeries.Sequence durationInFrames={151}><B2D07B sceneStartMs={6900} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWhip} />

        <TransitionSeries.Sequence durationInFrames={138}><B2D07C sceneStartMs={11550} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tIris} />

        <TransitionSeries.Sequence durationInFrames={71}><B2D07D sceneStartMs={15700} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tRack} />

        <TransitionSeries.Sequence durationInFrames={176}><B2D07E sceneStartMs={17600} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tZoom} />

        <TransitionSeries.Sequence durationInFrames={191}><B2D07F sceneStartMs={23000} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWhip} />

        <TransitionSeries.Sequence durationInFrames={137}><B2D07G sceneStartMs={29000} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tIris} />

        <TransitionSeries.Sequence durationInFrames={169}><B2D07H sceneStartMs={33100} /></TransitionSeries.Sequence>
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
