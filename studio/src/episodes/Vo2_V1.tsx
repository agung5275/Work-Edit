import React from "react";
import { Audio, staticFile } from "remotion";
import { TransitionSeries } from "@remotion/transitions";
import { MintCanvas } from "../components/MintCanvas";
import {
  BottomTimelineBar,
  getCreativeTransition,
} from "../components/MotionPrimitives";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import { SfxCascade, SfxCue } from "../components/SfxRig";
import {
  Beat1RiskAudit,
  Beat2ThreeFactors,
  Beat3MarginTrap,
  Beat4ScalvexHero,
  Beat5AdaptiveMarket,
  Beat6SecurityAndProfit,
  Beat7Team247,
  Beat8MobileCta,
} from "../components/ScalvexScenes";
import rawCaptions from "./Vo2_V1_captions.json";

const captions = rawCaptions as WhisperWord[];

export const VO2_TOTAL_FRAMES = 2235; // 74.5s @ 30fps

const CHAPTERS = [
  { startFrame: 0, label: "3 Faktor Rugi" },
  { startFrame: 123, label: "Kesalahan Trader" },
  { startFrame: 351, label: "Risiko Margin Call" },
  { startFrame: 548, label: "Solusi EA Scalvex" },
  { startFrame: 884, label: "Adaptif Semua Pasar" },
  { startFrame: 1180, label: "Keamanan & Profit" },
  { startFrame: 1532, label: "AI Desk 24/7" },
  { startFrame: 1891, label: "Buktikan 5 Hari" },
];

export const Vo2_V1: React.FC = () => {
  // Clean 10-frame transitions aligned to BeatShell's 10-frame exit settle (0ms audio drift)
  const t1 = getCreativeTransition(0); // slide from-right (10f)
  const t2 = getCreativeTransition(1); // wipe from-bottom-left (10f)
  const t3 = getCreativeTransition(3); // clean fade (10f)
  const t4 = getCreativeTransition(2); // slide from-bottom (10f)
  const t5 = getCreativeTransition(0); // slide from-right (10f)
  const t6 = getCreativeTransition(1); // wipe from-bottom-left (10f)
  const t7 = getCreativeTransition(3); // clean fade (10f)

  return (
    <MintCanvas>
      {/* Clean Normalized Voice Over (-14 LUFS) */}
      <Audio src={staticFile("episodes/Vo2_V1/vo_clean.m4a")} />

      {/* Layered, Non-Monotonous SFX Synced to VO Beats & Camera Moves */}
      <SfxCue category="subImpact" triggerMs={0} variant={0} />
      <SfxCue category="pop" triggerMs={420} variant={0} />
      <SfxCue category="pop" triggerMs={1500} variant={1} />
      <SfxCue category="pop" triggerMs={2600} variant={2} />

      <SfxCue category="whip" triggerMs={4020} variant={0} />
      <SfxCue category="tap" triggerMs={4100} variant={0} />
      <SfxCue category="alert" triggerMs={5720} variant={0} />
      <SfxCue category="pop" triggerMs={9040} variant={1} />

      <SfxCue category="whoosh" triggerMs={11620} variant={0} />
      <SfxCascade category="tick" startMs={11900} count={6} intervalFrames={8} />
      <SfxCue category="alert" triggerMs={14800} variant={1} />

      <SfxCue category="whip" triggerMs={18200} variant={1} />
      <SfxCue category="riser" triggerMs={19800} variant={0} />
      <SfxCue category="chime" triggerMs={21700} variant={0} />
      <SfxCue category="tap" triggerMs={22200} variant={1} />
      <SfxCue category="pop" triggerMs={25180} variant={2} />
      <SfxCue category="pop" triggerMs={27380} variant={0} />

      <SfxCue category="whoosh" triggerMs={29380} variant={1} />
      <SfxCue category="whip" triggerMs={30100} variant={0} />
      <SfxCue category="whoosh" triggerMs={32000} variant={2} />
      <SfxCue category="chime" triggerMs={34600} variant={1} />

      <SfxCue category="page" triggerMs={39260} variant={0} />
      <SfxCue category="subImpact" triggerMs={39400} variant={0} />
      <SfxCue category="pop" triggerMs={41800} variant={1} />
      <SfxCascade category="tick" startMs={45200} count={5} intervalFrames={10} />

      <SfxCue category="whoosh" triggerMs={50980} variant={0} />
      <SfxCue category="pop" triggerMs={56200} variant={2} />
      <SfxCue category="tap" triggerMs={57800} variant={0} />
      <SfxCascade category="tick" startMs={58800} count={7} intervalFrames={5} />

      <SfxCue category="whip" triggerMs={62960} variant={1} />
      <SfxCascade category="pop" startMs={67800} count={5} intervalFrames={6} />
      <SfxCue category="tap" triggerMs={68400} variant={2} />
      <SfxCue category="chime" triggerMs={70460} variant={2} />

      {/* Main Stage Scenes with Clean 10-Frame Transitions */}
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={133}>
          <Beat1RiskAudit sceneStartMs={0} durationInFrames={133} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={t1.presentation}
          timing={t1.timing}
        />

        <TransitionSeries.Sequence durationInFrames={238}>
          <Beat2ThreeFactors sceneStartMs={4100} durationInFrames={238} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={t2.presentation}
          timing={t2.timing}
        />

        <TransitionSeries.Sequence durationInFrames={207}>
          <Beat3MarginTrap sceneStartMs={11700} durationInFrames={207} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={t3.presentation}
          timing={t3.timing}
        />

        <TransitionSeries.Sequence durationInFrames={346}>
          <Beat4ScalvexHero sceneStartMs={18280} durationInFrames={346} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={t4.presentation}
          timing={t4.timing}
        />

        <TransitionSeries.Sequence durationInFrames={306}>
          <Beat5AdaptiveMarket sceneStartMs={29460} durationInFrames={306} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={t5.presentation}
          timing={t5.timing}
        />

        <TransitionSeries.Sequence durationInFrames={362}>
          <Beat6SecurityAndProfit sceneStartMs={39340} durationInFrames={362} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={t6.presentation}
          timing={t6.timing}
        />

        <TransitionSeries.Sequence durationInFrames={369}>
          <Beat7Team247 sceneStartMs={51060} durationInFrames={369} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={t7.presentation}
          timing={t7.timing}
        />

        <TransitionSeries.Sequence durationInFrames={344}>
          <Beat8MobileCta sceneStartMs={63040} durationInFrames={344} />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      {/* Clean Interactive Captions (No chunky background shapes) */}
      <SyncedPhraseBar words={captions} variant="auto" />

      {/* Bottom Timeline Progress Bar BELOW Visual Elements */}
      <BottomTimelineBar chapters={CHAPTERS} totalFrames={VO2_TOTAL_FRAMES} />
    </MintCanvas>
  );
};
