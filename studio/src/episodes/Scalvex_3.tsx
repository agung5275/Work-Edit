import React from "react";
import { Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import {
  TransitionSeries,
  TransitionPresentation,
  linearTiming,
  springTiming,
} from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { flip } from "@remotion/transitions/flip";
import { fade } from "@remotion/transitions/fade";
import { clockWipe } from "@remotion/transitions/clock-wipe";
import { MintCanvas } from "../components/MintCanvas";
import { ScalvexFullBleedOutro, ScalvexWatermark } from "../components/ScalvexBrandLayer";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import { SfxCascade, SfxCombo, SfxCue } from "../components/SfxRig";
import {
  Beat1MidnightCrashStakes,
  Beat2QuestionAlarmsMyth,
  Beat3HeadFake24hVsHuman,
  Beat4RehookRobotMyth,
  Beat5ScalvexAiCore,
  Beat6StopBegadangCta,
} from "../components/Scalvex3Scenes";
import rawCaptions from "./Scalvex_3_captions.json";

const captions = rawCaptions as WhisperWord[];

export const SCALVEX_3_TOTAL_FRAMES = 1615; // 53.83s @ 30fps (52.7s + full-bleed fade outro)

function makeTransition(kind: "slideR" | "wipeBL" | "flip" | "clock" | "slideB") {
  if (kind === "slideR") {
    return {
      presentation: slide({ direction: "from-right" }) as unknown as TransitionPresentation<Record<string, unknown>>,
      timing: springTiming({ config: { damping: 200 }, durationInFrames: 10 }),
    };
  }
  if (kind === "wipeBL") {
    return {
      presentation: wipe({ direction: "from-bottom-left" }) as unknown as TransitionPresentation<Record<string, unknown>>,
      timing: linearTiming({ durationInFrames: 10 }),
    };
  }
  if (kind === "flip") {
    return {
      presentation: flip({ direction: "from-right" }) as unknown as TransitionPresentation<Record<string, unknown>>,
      timing: springTiming({ config: { damping: 180 }, durationInFrames: 10 }),
    };
  }
  if (kind === "clock") {
    return {
      presentation: clockWipe({ width: 1080, height: 1920 }) as unknown as TransitionPresentation<Record<string, unknown>>,
      timing: linearTiming({ durationInFrames: 10 }),
    };
  }
  return {
    presentation: slide({ direction: "from-bottom" }) as unknown as TransitionPresentation<Record<string, unknown>>,
    timing: springTiming({ config: { damping: 200 }, durationInFrames: 10 }),
  };
}

export const Scalvex_3: React.FC = () => {
  const frame = useCurrentFrame();
  const chromeOpacity = interpolate(frame, [1549, 1565], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const t1 = makeTransition("wipeBL");
  const t2 = makeTransition("flip");
  const t3 = makeTransition("slideR");
  const t4 = makeTransition("clock");
  const t5 = makeTransition("slideB");
  const tFadeOutro = {
    presentation: fade() as unknown as TransitionPresentation<Record<string, unknown>>,
    timing: linearTiming({ durationInFrames: 16 }),
  };

  return (
    <MintCanvas>
      {/* Clean Normalized Voice Over (-14 LUFS) */}
      <Audio src={staticFile("episodes/Scalvex_3/vo_clean.m4a")} />

      {/* Stacked Combo SFX using newly uploaded MP3 pack + studio accents */}
      {/* Beat 1: Midnight Green -> Morning Crash -> 1 Week Profit Lost */}
      <SfxCombo
        triggerMs={0}
        layers={[
          { category: "boom", variant: 0 },
          { category: "swoosh", variant: 0, offsetFrames: 1 },
          { category: "chime", variant: 0, offsetFrames: 8 },
        ]}
      />
      <SfxCombo
        triggerMs={2200}
        layers={[
          { category: "wheelClicks", variant: 0 },
          { category: "zap", variant: 0, offsetFrames: 3 },
          { category: "alert", variant: 0, offsetFrames: 5 },
        ]}
      />
      <SfxCombo
        triggerMs={4920}
        layers={[
          { category: "riserSciFi", variant: 0, offsetFrames: -6 },
          { category: "impactSlam", variant: 0 },
          { category: "boom", variant: 2, offsetFrames: 3 },
        ]}
      />

      {/* Beat 2: Big Question + Price Alarms Stack */}
      <SfxCombo
        triggerMs={8540}
        layers={[
          { category: "swordWhoosh", variant: 0 },
          { category: "snap", variant: 0, offsetFrames: 2 },
          { category: "bell", variant: 0, offsetFrames: 4 },
        ]}
      />
      <SfxCombo
        triggerMs={12220}
        layers={[
          { category: "bassWhoosh", variant: 0 },
          { category: "pop", variant: 1, offsetFrames: 3 },
        ]}
      />
      <SfxCombo
        triggerMs={13560}
        layers={[
          { category: "tap", variant: 0 },
          { category: "softNotif", variant: 0, offsetFrames: 2 },
        ]}
      />
      <SfxCombo
        triggerMs={14780}
        layers={[
          { category: "tap", variant: 1 },
          { category: "bloop", variant: 0, offsetFrames: 2 },
        ]}
      />
      <SfxCombo
        triggerMs={15500}
        layers={[
          { category: "mouseClick", variant: 0 },
          { category: "bell", variant: 1, offsetFrames: 2 },
        ]}
      />

      {/* Beat 3: HEAD FAKE #1 ("Salah total!") -> 24H Orbit vs Human Cutoff */}
      <SfxCombo
        triggerMs={16720}
        layers={[
          { category: "glassShatter", variant: 0 },
          { category: "impactSlam", variant: 1, offsetFrames: 1 },
          { category: "glitch", variant: 1, offsetFrames: 2 },
        ]}
      />
      <SfxCombo
        triggerMs={18080}
        layers={[
          { category: "wheelClicks", variant: 0 },
          { category: "swoosh", variant: 1, offsetFrames: 2 },
        ]}
      />
      <SfxCombo
        triggerMs={20500}
        layers={[
          { category: "zap", variant: 0 },
          { category: "alert", variant: 0, offsetFrames: 2 },
        ]}
      />

      {/* Beat 4: Loop 2 Re-Hook -> Robot Kaku Myth */}
      <SfxCombo
        triggerMs={24920}
        layers={[
          { category: "bassWhoosh", variant: 1 },
          { category: "shutter", variant: 0, offsetFrames: 3 },
        ]}
      />
      <SfxCombo
        triggerMs={29580}
        layers={[
          { category: "typing", variant: 2 },
          { category: "glitch", variant: 0, offsetFrames: 3 },
        ]}
      />
      <SfxCombo
        triggerMs={33120}
        layers={[
          { category: "whip", variant: 0 },
          { category: "alert", variant: 0, offsetFrames: 2 },
        ]}
      />
      <SfxCombo
        triggerMs={33920}
        layers={[
          { category: "boom", variant: 2 },
          { category: "zap", variant: 0, offsetFrames: 2 },
        ]}
      />

      {/* Beat 5: HEAD FAKE #2 Solution Reveal -> EA Scalvex AI Core 3s */}
      <SfxCombo
        triggerMs={34740}
        layers={[
          { category: "swordWhoosh", variant: 0 },
          { category: "boom", variant: 3, offsetFrames: 2 },
          { category: "sparkle", variant: 2, offsetFrames: 4 },
        ]}
      />
      <SfxCombo
        triggerMs={36520}
        layers={[
          { category: "riserSciFi", variant: 0 },
          { category: "scrollClicks", variant: 0, offsetFrames: 4 },
        ]}
      />
      <SfxCascade category="tick" startMs={39200} count={6} intervalFrames={10} volume={0.11} />
      <SfxCombo
        triggerMs={39860}
        layers={[
          { category: "pop", variant: 0 },
          { category: "snap", variant: 0, offsetFrames: 2 },
        ]}
      />
      <SfxCombo
        triggerMs={40560}
        layers={[
          { category: "pop", variant: 1 },
          { category: "tap", variant: 0, offsetFrames: 2 },
        ]}
      />
      <SfxCombo
        triggerMs={41100}
        layers={[
          { category: "pop", variant: 2 },
          { category: "mouseClick", variant: 0, offsetFrames: 2 },
        ]}
      />
      <SfxCombo
        triggerMs={42000}
        layers={[
          { category: "cash", variant: 0 },
          { category: "bell", variant: 0, offsetFrames: 2 },
        ]}
      />
      <SfxCombo
        triggerMs={43280}
        layers={[
          { category: "success", variant: 0 },
          { category: "sparkle", variant: 0, offsetFrames: 2 },
        ]}
      />
      <SfxCombo
        triggerMs={44080}
        layers={[
          { category: "cash", variant: 0 },
          { category: "success", variant: 2, offsetFrames: 3 },
        ]}
      />

      {/* Beat 6: CTA Finale */}
      <SfxCombo
        triggerMs={48150}
        layers={[
          { category: "paperTear", variant: 0 },
          { category: "alert", variant: 0, offsetFrames: 2 },
        ]}
      />
      <SfxCombo
        triggerMs={50040}
        layers={[
          { category: "mouseClick", variant: 1 },
          { category: "success", variant: 1, offsetFrames: 2 },
          { category: "sparkle", variant: 1, offsetFrames: 4 },
        ]}
      />
      <SfxCue category="chime" triggerMs={51300} variant={2} volume={0.14} />

      {/* Main Stage */}
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={266}>
          <Beat1MidnightCrashStakes sceneStartMs={0} durationInFrames={266} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={t1.presentation} timing={t1.timing} />

        <TransitionSeries.Sequence durationInFrames={255}>
          <Beat2QuestionAlarmsMyth sceneStartMs={8533} durationInFrames={255} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={t2.presentation} timing={t2.timing} />

        <TransitionSeries.Sequence durationInFrames={256}>
          <Beat3HeadFake24hVsHuman sceneStartMs={16700} durationInFrames={256} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={t3.presentation} timing={t3.timing} />

        <TransitionSeries.Sequence durationInFrames={305}>
          <Beat4RehookRobotMyth sceneStartMs={24900} durationInFrames={305} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={t4.presentation} timing={t4.timing} />

        <TransitionSeries.Sequence durationInFrames={407}>
          <Beat5ScalvexAiCore sceneStartMs={34733} durationInFrames={407} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={t5.presentation} timing={t5.timing} />

        <TransitionSeries.Sequence durationInFrames={142}>
          <Beat6StopBegadangCta sceneStartMs={47967} durationInFrames={142} />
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

      {/* Clean Kinetic Captions */}
      <div style={{ opacity: chromeOpacity }}>
        <SyncedPhraseBar words={captions} variant="auto" />
      </div>
    </MintCanvas>
  );
};
