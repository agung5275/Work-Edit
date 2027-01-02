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
  B2D08A,
  B2D08B,
  B2D08C,
  B2D08D,
  B2D08E,
  B2D08F,
  B2D08G,
  B2D08H,
} from "../components/B2Dupoin08Scenes";
import rawCaptions from "./B2_Dupoin08_captions.json";

const captions = rawCaptions as WhisperWord[];

// 38.46s clean VO (33.59s main + 0.25s + 4.62s CTA) + 1.80s DupoinFullBleedOutro
// Total = (172+185+207+211+93+73+155+169+54) - (14+11+14+14+11+14+14+16) = 1319 - 108 = 1211f @ 30fps (40.37s)
export const B2_DUPOIN_08_TOTAL_FRAMES = 1211;

const tZoom = getCreativeTransition(0, 30); // 14f
const tWhip = getCreativeTransition(1, 30); // 11f
const tIris = getCreativeTransition(2, 30); // 14f
const tRack = getCreativeTransition(3, 30); // 14f
const tFadeOutro = {
  presentation: fade() as unknown as TransitionPresentation<Record<string, unknown>>,
  timing: springTiming({ config: { damping: 200 }, durationInFrames: 16 }),
};

export const B2_Dupoin08: React.FC = () => {
  const frame = useCurrentFrame();
  // Smooth fade of watermark + captions before DupoinFullBleedOutro starts at frame 1157
  const chromeOpacity = interpolate(frame, [1139, 1155], [1, 0], {
    easing: Easing.bezier(...STYLE_THEME.easings.easeInSmooth),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <MintCanvas showGrid>
      <Audio src={staticFile("vo/B2_Dupoin08.wav")} />

      {/* Layered SFX synced to exact VO ms timestamps (NO BGM) */}
      <SfxCombo triggerMs={0} layers={[{ category: "whoosh", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 3 }]} />
      <SfxCue category="alert" variant={0} triggerMs={1280} volume={0.12} />
      <SfxCue category="tick" variant={0} triggerMs={3480} volume={0.11} />

      <SfxCombo triggerMs={5267} layers={[{ category: "whip", variant: 0 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="tap" variant={0} triggerMs={6400} volume={0.12} />
      <SfxCombo triggerMs={8160} layers={[{ category: "subImpact", variant: 0 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={11067} layers={[{ category: "page", variant: 0 }, { category: "tick", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="chime" variant={0} triggerMs={14180} volume={0.12} />
      <SfxCue category="pop" variant={2} triggerMs={16160} volume={0.12} />

      <SfxCombo triggerMs={17500} layers={[{ category: "subImpact", variant: 0 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="riser" variant={0} triggerMs={20460} volume={0.11} />
      <SfxCue category="tap" variant={1} triggerMs={22400} volume={0.12} />

      <SfxCombo triggerMs={24067} layers={[{ category: "swoosh", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="tick" variant={0} triggerMs={25340} volume={0.11} />

      <SfxCombo triggerMs={26800} layers={[{ category: "whip", variant: 1 }, { category: "tap", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="tap" variant={1} triggerMs={27600} volume={0.12} />

      <SfxCombo triggerMs={28767} layers={[{ category: "page", variant: 1 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="chime" variant={1} triggerMs={30160} volume={0.12} />
      <SfxCue category="tap" variant={0} triggerMs={32080} volume={0.11} />

      <SfxCombo triggerMs={33467} layers={[{ category: "swoosh", variant: 0 }, { category: "softNotif", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={35733} layers={[{ category: "mouseClick", variant: 0 }, { category: "success", variant: 1, offsetFrames: 2 }]} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={172}><B2D08A /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tZoom} />

        <TransitionSeries.Sequence durationInFrames={185}><B2D08B sceneStartMs={5267} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWhip} />

        <TransitionSeries.Sequence durationInFrames={207}><B2D08C sceneStartMs={11067} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tIris} />

        <TransitionSeries.Sequence durationInFrames={211}><B2D08D sceneStartMs={17500} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tRack} />

        <TransitionSeries.Sequence durationInFrames={93}><B2D08E sceneStartMs={24067} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWhip} />

        <TransitionSeries.Sequence durationInFrames={73}><B2D08F sceneStartMs={26800} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tIris} />

        <TransitionSeries.Sequence durationInFrames={155}><B2D08G sceneStartMs={28767} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tRack} />

        <TransitionSeries.Sequence durationInFrames={169}><B2D08H sceneStartMs={33467} /></TransitionSeries.Sequence>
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
