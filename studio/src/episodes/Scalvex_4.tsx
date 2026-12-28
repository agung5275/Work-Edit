import React from "react";
import { Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import {
  TransitionSeries,
  TransitionPresentation,
  linearTiming,
} from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { MintCanvas } from "../components/MintCanvas";
import { ScalvexFullBleedOutro, ScalvexWatermark } from "../components/ScalvexBrandLayer";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import { SfxCascade, SfxCombo, SfxCue } from "../components/SfxRig";
import {
  S1BareWhipsaw,
  S2SweepScanner,
  S3HumanVsAlgo,
  S4IslandMorph,
  S5AiCoreOrbit,
  S6Cta,
} from "../components/Scalvex4Scenes";
import rawCaptions from "./Scalvex_4_captions.json";

const captions = rawCaptions as WhisperWord[];

export const SCALVEX_4_TOTAL_FRAMES = 1606; // 53.53s @ 30fps (52.4s + full-bleed fade outro)

const xfade = () => ({
  presentation: fade() as unknown as TransitionPresentation<Record<string, unknown>>,
  timing: linearTiming({ durationInFrames: 12 }),
});

export const Scalvex_4: React.FC = () => {
  const frame = useCurrentFrame();
  const chromeOpacity = interpolate(frame, [1540, 1556], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const t = xfade();
  const tFadeOutro = {
    presentation: fade() as unknown as TransitionPresentation<Record<string, unknown>>,
    timing: linearTiming({ durationInFrames: 16 }),
  };
  return (
    <MintCanvas>
      <Audio src={staticFile("episodes/Scalvex_4/vo_clean.m4a")} />

      {/* Scene 1: whipsaw tracker */}
      <SfxCombo triggerMs={0} layers={[{ category: "boom", variant: 1 }, { category: "swoosh", variant: 1, offsetFrames: 1 }]} />
      <SfxCascade category="tick" startMs={1400} count={6} intervalFrames={9} volume={0.1} />
      <SfxCombo triggerMs={2400} layers={[{ category: "snap", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={3140} layers={[{ category: "whip", variant: 0 }, { category: "impactSlam", variant: 1, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={4560} layers={[{ category: "alert", variant: 0 }, { category: "zap", variant: 0, offsetFrames: 2 }, { category: "glitch", variant: 0, offsetFrames: 3 }]} />
      <SfxCombo triggerMs={6000} layers={[{ category: "mouseClick", variant: 0 }, { category: "bloop", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={6980} layers={[{ category: "glassShatter", variant: 0 }, { category: "impactSlam", variant: 0, offsetFrames: 1 }, { category: "boom", variant: 2, offsetFrames: 2 }]} />

      {/* Scene 2: sweep scanner */}
      <SfxCombo triggerMs={7800} layers={[{ category: "swordWhoosh", variant: 0 }, { category: "tap", variant: 1, offsetFrames: 3 }]} />
      <SfxCombo triggerMs={9280} layers={[{ category: "impactSlam", variant: 1 }, { category: "snap", variant: 1, offsetFrames: 1 }]} />
      <SfxCombo triggerMs={9820} layers={[{ category: "scrollClicks", variant: 0 }, { category: "swoosh", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={11460} layers={[{ category: "alert", variant: 0 }, { category: "pop", variant: 2, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={13480} layers={[{ category: "paperTear", variant: 1 }, { category: "tap", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={15200} layers={[{ category: "paperTear", variant: 0 }, { category: "glitch", variant: 2, offsetFrames: 2 }]} />

      {/* Scene 3: head fake split */}
      <SfxCombo triggerMs={15800} layers={[{ category: "whip", variant: 1 }, { category: "bassWhoosh", variant: 0, offsetFrames: 1 }, { category: "boom", variant: 0, offsetFrames: 3 }]} />
      <SfxCombo triggerMs={17500} layers={[{ category: "zap", variant: 0 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />
      <SfxCascade category="tick" startMs={19900} count={7} intervalFrames={9} volume={0.1} />
      <SfxCombo triggerMs={22440} layers={[{ category: "wheelClicks", variant: 0 }, { category: "tap", variant: 2, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={24040} layers={[{ category: "success", variant: 0 }, { category: "shutter", variant: 0, offsetFrames: 1 }]} />

      {/* Scene 4: island morph */}
      <SfxCombo triggerMs={24600} layers={[{ category: "bassWhoosh", variant: 1 }, { category: "bloop", variant: 0, offsetFrames: 3 }]} />
      <SfxCombo triggerMs={26660} layers={[{ category: "riserSciFi", variant: 0, offsetFrames: -4 }, { category: "swoosh", variant: 1, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={28280} layers={[{ category: "pop", variant: 0 }, { category: "snap", variant: 2, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={29280} layers={[{ category: "bell", variant: 0 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={31540} layers={[{ category: "glitch", variant: 1 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={33400} layers={[{ category: "impactSlam", variant: 0 }, { category: "zap", variant: 0, offsetFrames: 1 }]} />
      <SfxCombo triggerMs={34660} layers={[{ category: "glassShatter", variant: 1 }, { category: "boom", variant: 2, offsetFrames: 1 }]} />

      {/* Scene 5: AI core orbit */}
      <SfxCombo triggerMs={35420} layers={[{ category: "swordWhoosh", variant: 0 }, { category: "boom", variant: 3, offsetFrames: 2 }, { category: "sparkle", variant: 2, offsetFrames: 4 }]} />
      <SfxCombo triggerMs={38140} layers={[{ category: "pop", variant: 0 }, { category: "success", variant: 2, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={39120} layers={[{ category: "bloop", variant: 0 }, { category: "tap", variant: 0, offsetFrames: 2 }]} />
      <SfxCascade category="tick" startMs={40300} count={6} intervalFrames={20} volume={0.1} />
      <SfxCombo triggerMs={40700} layers={[{ category: "pop", variant: 1 }, { category: "snap", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={41420} layers={[{ category: "pop", variant: 2 }, { category: "mouseClick", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={41920} layers={[{ category: "alert", variant: 0 }, { category: "pop", variant: 3, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={43000} layers={[{ category: "cash", variant: 0 }, { category: "bell", variant: 1, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={44540} layers={[{ category: "success", variant: 0 }, { category: "sparkle", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={45060} layers={[{ category: "riserSciFi", variant: 0, offsetFrames: -3 }, { category: "chime", variant: 0, offsetFrames: 3 }]} />
      <SfxCombo triggerMs={46960} layers={[{ category: "cash", variant: 0 }, { category: "success", variant: 1, offsetFrames: 3 }]} />

      {/* Scene 6: CTA */}
      <SfxCombo triggerMs={47800} layers={[{ category: "whip", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={48900} layers={[{ category: "paperTear", variant: 0 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={50220} layers={[{ category: "boom", variant: 0 }, { category: "pop", variant: 2, offsetFrames: 2 }, { category: "sparkle", variant: 1, offsetFrames: 4 }]} />
      <SfxCombo triggerMs={50700} layers={[{ category: "mouseClick", variant: 1 }, { category: "success", variant: 1, offsetFrames: 2 }, { category: "sparkle", variant: 0, offsetFrames: 4 }]} />
      <SfxCue category="chime" triggerMs={51500} variant={2} volume={0.14} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={240}>
          <S1BareWhipsaw sceneStartMs={0} durationInFrames={240} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={t.presentation} timing={t.timing} />
        <TransitionSeries.Sequence durationInFrames={252}>
          <S2SweepScanner sceneStartMs={7600} durationInFrames={252} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={t.presentation} timing={t.timing} />
        <TransitionSeries.Sequence durationInFrames={282}>
          <S3HumanVsAlgo sceneStartMs={15600} durationInFrames={282} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={t.presentation} timing={t.timing} />
        <TransitionSeries.Sequence durationInFrames={330}>
          <S4IslandMorph sceneStartMs={24600} durationInFrames={330} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={t.presentation} timing={t.timing} />
        <TransitionSeries.Sequence durationInFrames={387}>
          <S5AiCoreOrbit sceneStartMs={35200} durationInFrames={387} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={t.presentation} timing={t.timing} />
        <TransitionSeries.Sequence durationInFrames={141}>
          <S6Cta sceneStartMs={47700} durationInFrames={141} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={tFadeOutro.presentation}
          timing={tFadeOutro.timing}
        />
        <TransitionSeries.Sequence durationInFrames={50}>
          <ScalvexFullBleedOutro />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <ScalvexWatermark opacity={chromeOpacity} />

      <div style={{ opacity: chromeOpacity }}>
        <SyncedPhraseBar words={captions} variant="auto" />
      </div>
    </MintCanvas>
  );
};
