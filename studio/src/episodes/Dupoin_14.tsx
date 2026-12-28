import React from "react";
import { Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { TransitionSeries, TransitionPresentation, springTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { MintCanvas } from "../components/MintCanvas";
import { DupoinFullBleedOutro, DupoinWatermark } from "../components/DupoinBrandLayer";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import { getCreativeTransition } from "../components/MotionPrimitives";
import { SfxCascade, SfxCombo, SfxCue } from "../components/SfxRig";
import { STYLE_THEME } from "../theme";
import { D14A, D14B, D14C, D14D, D14E, D14F } from "../components/Dupoin14Scenes";
import rawCaptions from "./Dupoin_14_captions.json";

const captions = rawCaptions as WhisperWord[];

// 45.76s clean VO (40.89s main + 0.25s pause + 4.62s permanent CTA) + 1.80s full-bleed Dupoin outro, NO BGM
// Total = (269+80+413+281+251+162+54) - (14+11+14+14+14+16) = 1510 - 83 = 1427f @ 30fps (47.57s)
export const DUPOIN_14_TOTAL_FRAMES = 1427;

const t0 = getCreativeTransition(0, 30); // zoomDive (14f)
const t1 = getCreativeTransition(1, 30); // whipPan (11f)
const t2 = getCreativeTransition(2, 30); // irisMorph (14f)
const t3 = getCreativeTransition(3, 30); // rackFocus (14f)
const t4 = getCreativeTransition(4, 30); // zoomDive (14f)
const tFadeOutro = {
  presentation: fade() as unknown as TransitionPresentation<Record<string, unknown>>,
  timing: springTiming({ config: { damping: 200 }, durationInFrames: 16 }),
};

export const Dupoin_14: React.FC = () => {
  const frame = useCurrentFrame();
  // Smoothly eased fade of watermark + captions before DupoinFullBleedOutro starts at frame 1373
  const chromeOpacity = interpolate(frame, [1355, 1371], [1, 0], {
    easing: Easing.bezier(...STYLE_THEME.easings.easeInSmooth),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <MintCanvas showGrid>
      <Audio src={staticFile("vo/Dupoin_14.wav")} />

      {/* Layered non-monotonous SFX cues synced to exact real Whisper VO ms (NO BGM) */}
      {/* Scene 1: SL Hit & Rebound */}
      <SfxCombo triggerMs={0} layers={[{ category: "whoosh", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 3 }]} />
      <SfxCombo triggerMs={2220} layers={[{ category: "alert", variant: 0 }, { category: "subImpact", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="tap" variant={1} triggerMs={4340} />
      <SfxCascade category="tick" startMs={6040} count={5} intervalFrames={4} volume={0.07} />

      {/* Scene 2: Dark Myth-Buster */}
      <SfxCombo triggerMs={8550} layers={[{ category: "whip", variant: 0 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={9850} layers={[{ category: "impactSlam", variant: 0 }, { category: "zap", variant: 0, offsetFrames: 1 }]} />

      {/* Scene 3: Liquidity Pool & 20-Candle Sweep */}
      <SfxCombo triggerMs={11040} layers={[{ category: "page", variant: 0 }, { category: "tap", variant: 0, offsetFrames: 2 }]} />
      <SfxCascade category="pop" startMs={14080} count={4} intervalFrames={5} volume={0.09} />
      <SfxCombo triggerMs={20240} layers={[{ category: "swoosh", variant: 0 }, { category: "subImpact", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="chime" variant={0} triggerMs={23180} />

      {/* Scene 4: Wide SL vs Lot Size Trap */}
      <SfxCombo triggerMs={24160} layers={[{ category: "whoosh", variant: 1 }, { category: "tap", variant: 2, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={26950} layers={[{ category: "mouseClick", variant: 0 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="subImpact" variant={0} triggerMs={28860} />

      {/* Scene 5: Reclaim Playbook */}
      <SfxCombo triggerMs={33200} layers={[{ category: "bassWhoosh", variant: 0 }, { category: "pop", variant: 2, offsetFrames: 2 }]} />
      <SfxCue category="pop" variant={0} triggerMs={36000} />
      <SfxCue category="chime" variant={1} triggerMs={38440} />

      {/* Scene 6: 9:19.5 Light Porcelain iPhone Permanent CTA */}
      <SfxCombo triggerMs={41143} layers={[{ category: "whoosh", variant: 2 }, { category: "softNotif", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={42900} layers={[{ category: "mouseClick", variant: 0 }, { category: "success", variant: 1, offsetFrames: 2 }]} />

      <TransitionSeries>
        {/* Scene 1: 0ms–8500ms (0–255f + 14f overlap) */}
        <TransitionSeries.Sequence durationInFrames={269}>
          <D14A />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t0} />

        {/* Scene 2: 8500ms–10800ms (255–324f + 11f overlap) */}
        <TransitionSeries.Sequence durationInFrames={80}>
          <D14B sceneStartMs={8500} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t1} />

        {/* Scene 3: 10800ms–24100ms (324–723f + 14f overlap) */}
        <TransitionSeries.Sequence durationInFrames={413}>
          <D14C sceneStartMs={10800} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t2} />

        {/* Scene 4: 24100ms–33000ms (723–990f + 14f overlap) */}
        <TransitionSeries.Sequence durationInFrames={281}>
          <D14D sceneStartMs={24100} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t3} />

        {/* Scene 5: 33000ms–40900ms (990–1227f + 14f overlap) */}
        <TransitionSeries.Sequence durationInFrames={251}>
          <D14E sceneStartMs={33000} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t4} />

        {/* Scene 6: 40900ms–45767ms (1227–1373f + 16f overlap) */}
        <TransitionSeries.Sequence durationInFrames={162}>
          <D14F sceneStartMs={40900} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tFadeOutro} />

        {/* Scene 7: Official Full-Bleed Dupoin Logo Outro (54f @ 30fps, opacity 0% -> 100%) */}
        <TransitionSeries.Sequence durationInFrames={54}>
          <DupoinFullBleedOutro />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <DupoinWatermark opacity={chromeOpacity} />

      <div style={{ opacity: chromeOpacity }}>
        <SyncedPhraseBar
          words={captions}
          topOffset={275}
          maxWordsPerPhrase={4}
          variant="karaoke-pop"
        />
      </div>
    </MintCanvas>
  );
};
