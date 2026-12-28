import React from "react";
import { Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { TransitionSeries, TransitionPresentation, springTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { MintCanvas } from "../components/MintCanvas";
import { DupoinFullBleedOutro, DupoinWatermark } from "../components/DupoinBrandLayer";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import { getCreativeTransition } from "../components/MotionPrimitives";
import { SfxCascade, SfxCombo, SfxCue } from "../components/SfxRig";
import { D13A, D13B, D13C, D13D, D13E, D13F } from "../components/Dupoin13Scenes";
import rawCaptions from "./Dupoin_13_captions.json";

const captions = rawCaptions as WhisperWord[];

// 54.65s clean VO (49.78s main + 0.25s pause + 4.62s permanent CTA) + 1.80s full-bleed Dupoin outro, NO BGM
// Total = (320+125+308+392+419+159+54) - (14+11+14+14+14+16) = 1777 - 83 = 1694f @ 30fps (56.47s)
export const DUPOIN_13_TOTAL_FRAMES = 1694;

// AE-style non-PPT transitions + smooth 0%->100% official logo outro fade
const t0 = getCreativeTransition(0, 30); // zoomDive (14f)
const t1 = getCreativeTransition(1, 30); // whipPan (11f)
const t2 = getCreativeTransition(2, 30); // irisMorph (14f)
const t3 = getCreativeTransition(3, 30); // rackFocus (14f)
const t4 = getCreativeTransition(4, 30); // zoomDive (14f)
const tFadeOutro = {
  presentation: fade() as unknown as TransitionPresentation<Record<string, unknown>>,
  timing: springTiming({ config: { damping: 200 }, durationInFrames: 16 }),
};

export const Dupoin_13: React.FC = () => {
  const frame = useCurrentFrame();
  // Cleanly fade watermark + captions right before DupoinFullBleedOutro begins at frame 1640
  const chromeOpacity = interpolate(frame, [1622, 1638], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <MintCanvas showGrid>
      <Audio src={staticFile("vo/Dupoin_13.wav")} />

      {/* Layered SFX synced to updated v2 VO timestamps (NO BGM per Dupoin standard) */}
      {/* Scene 1: S&P 500 + Brent $81 + Trap Selasa */}
      <SfxCombo triggerMs={0} layers={[{ category: "whoosh", variant: 1 }, { category: "pop", variant: 0, offsetFrames: 3 }]} />
      <SfxCascade category="tick" startMs={1020} count={6} intervalFrames={5} volume={0.07} />
      <SfxCue category="pop" variant={2} triggerMs={2880} />
      <SfxCombo triggerMs={7180} layers={[{ category: "tap", variant: 0 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />

      {/* Scene 2: Macro Calendar Selasa 22 */}
      <SfxCombo triggerMs={10380} layers={[{ category: "page", variant: 0 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="alert" variant={0} triggerMs={12640} />

      {/* Scene 3: Giant Gauge 103,3 */}
      <SfxCombo triggerMs={14080} layers={[{ category: "swoosh", variant: 0 }, { category: "pop", variant: 2, offsetFrames: 3 }]} />
      <SfxCascade category="tick" startMs={18720} count={5} intervalFrames={5} volume={0.07} />
      <SfxCue category="tap" variant={1} triggerMs={20800} />

      {/* Scene 4: Domino Inflation ($81) + 22-Candle DXY Breakout */}
      <SfxCombo triggerMs={23880} layers={[{ category: "impactSlam", variant: 0 }, { category: "zap", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="pop" variant={0} triggerMs={27880} />
      <SfxCue category="tap" variant={0} triggerMs={31400} />
      <SfxCombo triggerMs={34900} layers={[{ category: "subImpact", variant: 0 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />

      {/* Scene 5: Level Penentu XAU/USD $3,630-$3,650 / $3,600 / $3,700 */}
      <SfxCombo triggerMs={36660} layers={[{ category: "bassWhoosh", variant: 0 }, { category: "pop", variant: 1, offsetFrames: 3 }]} />
      <SfxCue category="alert" variant={0} triggerMs={39460} />
      <SfxCombo triggerMs={43440} layers={[{ category: "whip", variant: 1 }, { category: "subImpact", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="chime" variant={1} triggerMs={48100} />

      {/* Scene 6: 9:19.5 iPhone Permanent CTA */}
      <SfxCombo triggerMs={50034} layers={[{ category: "whoosh", variant: 2 }, { category: "pop", variant: 2, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={52200} layers={[{ category: "mouseClick", variant: 0 }, { category: "success", variant: 1, offsetFrames: 2 }]} />

      <TransitionSeries>
        {/* Scene 1: 3D Layered S&P 500 + Brent $81 (0ms–10200ms) */}
        <TransitionSeries.Sequence durationInFrames={320}>
          <D13A />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t0} />

        {/* Scene 2: Zoomed Macro Calendar (10200ms–14000ms) */}
        <TransitionSeries.Sequence durationInFrames={125}>
          <D13B sceneStartMs={10200} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t1} />

        {/* Scene 3: Scorecard + 180° Arc + 4-Mo Columns (14000ms–23800ms) */}
        <TransitionSeries.Sequence durationInFrames={308}>
          <D13C sceneStartMs={14000} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t2} />

        {/* Scene 4: Domino Chain ($81) + DXY H4 22-Candle (23800ms–36400ms) */}
        <TransitionSeries.Sequence durationInFrames={392}>
          <D13D sceneStartMs={23800} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t3} />

        {/* Scene 5: Y-Aligned XAU/USD Level Matrix (36400ms–49900ms) */}
        <TransitionSeries.Sequence durationInFrames={419}>
          <D13E sceneStartMs={36400} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t4} />

        {/* Scene 6: Hardware-Locked 9:19.5 iPhone CTA (49900ms–54667ms) */}
        <TransitionSeries.Sequence durationInFrames={159}>
          <D13F sceneStartMs={49900} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tFadeOutro} />

        {/* Scene 7: Official Full-Bleed Dupoin Logo Outro (54f, fade 0% -> 100%) */}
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
