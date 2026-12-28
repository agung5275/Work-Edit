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
import { D15A, D15B, D15C, D15D, D15E, D15F } from "../components/Dupoin15Scenes";
import rawCaptions from "./Dupoin_15_captions.json";

const captions = rawCaptions as WhisperWord[];

// 51.42s clean VO (46.55s main + 0.25s pause + 4.62s permanent CTA) + 1.80s full-bleed Dupoin outro, NO BGM
// Total = (284 + 143 + 242 + 443 + 359 + 166 + 54) - (14 + 11 + 14 + 14 + 14 + 16) = 1691 - 83 = 1608f @ 30fps (53.60s)
export const DUPOIN_15_TOTAL_FRAMES = 1608;

const t0 = getCreativeTransition(0, 30); // zoomDive (14f)
const t1 = getCreativeTransition(1, 30); // whipPan (11f)
const t2 = getCreativeTransition(2, 30); // irisMorph (14f)
const t3 = getCreativeTransition(3, 30); // rackFocus (14f)
const t4 = getCreativeTransition(4, 30); // zoomDive (14f)
const tFadeOutro = {
  presentation: fade() as unknown as TransitionPresentation<Record<string, unknown>>,
  timing: springTiming({ config: { damping: 200 }, durationInFrames: 16 }),
};

export const Dupoin_15: React.FC = () => {
  const frame = useCurrentFrame();
  // Smoothly eased fade of watermark + captions before DupoinFullBleedOutro starts at frame 1554
  const chromeOpacity = interpolate(frame, [1536, 1552], [1, 0], {
    easing: Easing.bezier(...STYLE_THEME.easings.easeInSmooth),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <MintCanvas showGrid>
      <Audio src={staticFile("vo/Dupoin_15.wav")} />

      {/* Layered non-monotonous SFX cues synced to real Whisper VO ms (NO BGM) */}
      {/* Scene 1: 3D Tilted 18-Candle Breakout Terminal + Ritel Trap Audit */}
      <SfxCombo triggerMs={0} layers={[{ category: "whoosh", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 3 }]} />
      <SfxCombo triggerMs={2600} layers={[{ category: "tap", variant: 0 }, { category: "mouseClick", variant: 0, offsetFrames: 3 }]} />
      <SfxCombo triggerMs={6800} layers={[{ category: "alert", variant: 0 }, { category: "subImpact", variant: 0, offsetFrames: 2 }]} />

      {/* Scene 2: Big Question Split + Trigonometric Gauge */}
      <SfxCombo triggerMs={9020} layers={[{ category: "whip", variant: 0 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />
      <SfxCascade category="tick" startMs={9300} count={3} intervalFrames={17} volume={0.08} />
      <SfxCombo triggerMs={11740} layers={[{ category: "swoosh", variant: 0 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />

      {/* Scene 3: FOMO Sentiment + 16-Candle Stack */}
      <SfxCombo triggerMs={13450} layers={[{ category: "page", variant: 0 }, { category: "tap", variant: 1, offsetFrames: 2 }]} />
      <SfxCascade category="pop" startMs={18780} count={3} intervalFrames={16} volume={0.10} />

      {/* Scene 4: Dark Obsidian Institutional X-Ray + Head Fake Slam */}
      <SfxCombo triggerMs={21020} layers={[{ category: "bassWhoosh", variant: 0 }, { category: "tap", variant: 2, offsetFrames: 2 }]} />
      <SfxCascade category="tick" startMs={24080} count={5} intervalFrames={7} volume={0.07} />
      <SfxCombo triggerMs={30240} layers={[{ category: "impactSlam", variant: 0 }, { category: "zap", variant: 0, offsetFrames: 1 }]} />
      <SfxCue category="alert" variant={0} triggerMs={32800} />

      {/* Scene 5: Duel Fakeout vs Valid Retest + 2-Step Checklist */}
      <SfxCombo triggerMs={35340} layers={[{ category: "whoosh", variant: 1 }, { category: "pop", variant: 2, offsetFrames: 2 }]} />
      <SfxCue category="tap" variant={0} triggerMs={38260} />
      <SfxCue category="chime" variant={0} triggerMs={41000} />
      <SfxCombo triggerMs={43780} layers={[{ category: "pop", variant: 1 }, { category: "success", variant: 0, offsetFrames: 3 }]} />

      {/* Scene 6: 9:19.5 Dark-Emerald iPhone Permanent CTA */}
      <SfxCombo triggerMs={46800} layers={[{ category: "whoosh", variant: 2 }, { category: "softNotif", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={48500} layers={[{ category: "mouseClick", variant: 0 }, { category: "success", variant: 1, offsetFrames: 2 }]} />

      <TransitionSeries>
        {/* Scene 1: 0ms–9000ms (0–270f + 14f overlap) */}
        <TransitionSeries.Sequence durationInFrames={284}>
          <D15A />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t0} />

        {/* Scene 2: 9000ms–13400ms (270–402f + 11f overlap) */}
        <TransitionSeries.Sequence durationInFrames={143}>
          <D15B sceneStartMs={9000} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t1} />

        {/* Scene 3: 13400ms–21000ms (402–630f + 14f overlap) */}
        <TransitionSeries.Sequence durationInFrames={242}>
          <D15C sceneStartMs={13400} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t2} />

        {/* Scene 4: 21000ms–35300ms (630–1059f + 14f overlap) */}
        <TransitionSeries.Sequence durationInFrames={443}>
          <D15D sceneStartMs={21000} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t3} />

        {/* Scene 5: 35300ms–46800ms (1059–1404f + 14f overlap) */}
        <TransitionSeries.Sequence durationInFrames={359}>
          <D15E sceneStartMs={35300} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t4} />

        {/* Scene 6: 46800ms–51800ms (1404–1554f + 16f overlap) */}
        <TransitionSeries.Sequence durationInFrames={166}>
          <D15F sceneStartMs={46800} />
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
