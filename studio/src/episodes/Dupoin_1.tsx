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
import { DupoinFullBleedOutro, DupoinWatermark } from "../components/DupoinBrandLayer";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import { SfxCascade, SfxCombo, SfxCue } from "../components/SfxRig";
import {
  Beat1StakesGoldVault,
  Beat2QuestionOverloadChart,
  Beat3HeadFakeThreeTraps,
  Beat4RehookDavidVsPro,
  Beat5DupoinBentoUnlock,
  Beat6ChoiceAndDmCta,
} from "../components/Dupoin1Scenes";
import rawCaptions from "./Dupoin_1_captions.json";

const captions = rawCaptions as WhisperWord[];

export const DUPOIN_1_TOTAL_FRAMES = 1564; // 52.13s @ 30fps (VO 51.0s + full-bleed fade outro)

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

export const Dupoin_1: React.FC = () => {
  const frame = useCurrentFrame();
  const chromeOpacity = interpolate(frame, [1498, 1514], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const t1 = makeTransition("flip");
  const t2 = makeTransition("wipeBL");
  const t3 = makeTransition("clock");
  const t4 = makeTransition("slideR");
  const t5 = makeTransition("slideB");
  const tFadeOutro = {
    presentation: fade() as unknown as TransitionPresentation<Record<string, unknown>>,
    timing: linearTiming({ durationInFrames: 16 }),
  };

  return (
    <MintCanvas>
      {/* Clean Normalized Voice Over (-14 LUFS) */}
      <Audio src={staticFile("episodes/Dupoin_1/vo_clean.m4a")} />

      {/* Stacked Combo SFX using newly uploaded MP3 pack + studio accents */}
      {/* Beat 1: Opening Stakes + Equity Burn + Donasi Receipt */}
      <SfxCombo
        triggerMs={0}
        layers={[
          { category: "boom", variant: 1 },
          { category: "swoosh", variant: 0, offsetFrames: 1 },
          { category: "cash", variant: 0, offsetFrames: 10 },
        ]}
      />
      <SfxCombo
        triggerMs={2760}
        layers={[
          { category: "wheelClicks", variant: 0 },
          { category: "zap", variant: 0, offsetFrames: 3 },
          { category: "alert", variant: 0, offsetFrames: 5 },
        ]}
      />
      <SfxCombo
        triggerMs={4880}
        layers={[
          { category: "snap", variant: 0 },
          { category: "pop", variant: 0, offsetFrames: 2 },
        ]}
      />
      <SfxCombo
        triggerMs={6880}
        layers={[
          { category: "riserSciFi", variant: 0, offsetFrames: -8 },
          { category: "impactSlam", variant: 0 },
          { category: "paperTear", variant: 0, offsetFrames: 3 },
        ]}
      />

      {/* Beat 2: Big Question + Cluttered Indicators Myth */}
      <SfxCombo
        triggerMs={10260}
        layers={[
          { category: "swordWhoosh", variant: 0 },
          { category: "snap", variant: 1, offsetFrames: 2 },
          { category: "bell", variant: 0, offsetFrames: 4 },
        ]}
      />
      <SfxCombo
        triggerMs={13200}
        layers={[
          { category: "bassWhoosh", variant: 0 },
          { category: "typing", variant: 2, offsetFrames: 4 },
        ]}
      />
      <SfxCascade category="pop" startMs={13600} count={5} intervalFrames={12} volume={0.12} />
      <SfxCombo
        triggerMs={15500}
        layers={[
          { category: "mouseClick", variant: 0 },
          { category: "bloop", variant: 0, offsetFrames: 2 },
        ]}
      />

      {/* Beat 3: HEAD FAKE #1 ("Padahal bukan!") + 3 Trap Cards */}
      <SfxCombo
        triggerMs={17840}
        layers={[
          { category: "glassShatter", variant: 0 },
          { category: "impactSlam", variant: 0, offsetFrames: 1 },
          { category: "glitch", variant: 1, offsetFrames: 2 },
        ]}
      />
      <SfxCombo
        triggerMs={21680}
        layers={[
          { category: "glitch", variant: 0 },
          { category: "tap", variant: 0, offsetFrames: 2 },
        ]}
      />
      <SfxCombo
        triggerMs={22720}
        layers={[
          { category: "alert", variant: 0 },
          { category: "snap", variant: 2, offsetFrames: 2 },
        ]}
      />
      <SfxCombo
        triggerMs={23920}
        layers={[
          { category: "boom", variant: 2 },
          { category: "zap", variant: 0, offsetFrames: 2 },
          { category: "scrollClicks", variant: 0, offsetFrames: 4 },
        ]}
      />

      {/* Beat 4: Loop 2 Re-Hook ("Modal 50 dolar... Mustahil kan?") */}
      <SfxCombo
        triggerMs={25540}
        layers={[
          { category: "bassWhoosh", variant: 1 },
          { category: "shutter", variant: 0, offsetFrames: 3 },
        ]}
      />
      <SfxCombo
        triggerMs={28500}
        layers={[
          { category: "wheelClicks", variant: 0 },
          { category: "pop", variant: 1, offsetFrames: 4 },
        ]}
      />
      <SfxCombo
        triggerMs={30780}
        layers={[
          { category: "swordWhoosh", variant: 0 },
          { category: "glitch", variant: 0, offsetFrames: 3 },
        ]}
      />

      {/* Beat 5: HEAD FAKE #2 Reveal (Dupoin Bento + Gratis!) */}
      <SfxCombo
        triggerMs={32480}
        layers={[
          { category: "swoosh", variant: 1 },
          { category: "boom", variant: 3, offsetFrames: 2 },
          { category: "sparkle", variant: 2, offsetFrames: 4 },
        ]}
      />
      <SfxCombo
        triggerMs={35120}
        layers={[
          { category: "cash", variant: 0 },
          { category: "bell", variant: 0, offsetFrames: 2 },
          { category: "scrollClicks", variant: 0, offsetFrames: 5 },
        ]}
      />
      <SfxCombo
        triggerMs={38240}
        layers={[
          { category: "mouseClick", variant: 0 },
          { category: "softNotif", variant: 0, offsetFrames: 2 },
        ]}
      />
      <SfxCombo
        triggerMs={40220}
        layers={[
          { category: "typing", variant: 1 },
          { category: "success", variant: 2, offsetFrames: 4 },
        ]}
      />
      <SfxCombo
        triggerMs={42780}
        layers={[
          { category: "success", variant: 0 },
          { category: "snap", variant: 0, offsetFrames: 1 },
          { category: "sparkle", variant: 1, offsetFrames: 3 },
        ]}
      />

      {/* Beat 6: CTA Finale ("Buang modal vs mulai terarah -> DM Sekarang") */}
      <SfxCombo
        triggerMs={43800}
        layers={[
          { category: "whip", variant: 0 },
          { category: "pop", variant: 0, offsetFrames: 2 },
        ]}
      />
      <SfxCombo
        triggerMs={44500}
        layers={[
          { category: "paperTear", variant: 0 },
          { category: "alert", variant: 0, offsetFrames: 2 },
        ]}
      />
      <SfxCombo
        triggerMs={45000}
        layers={[
          { category: "mouseClick", variant: 1 },
          { category: "chime", variant: 0, offsetFrames: 2 },
        ]}
      />
      <SfxCombo
        triggerMs={46140}
        layers={[
          { category: "snap", variant: 1 },
          { category: "cash", variant: 0, offsetFrames: 2 },
        ]}
      />
      <SfxCombo
        triggerMs={47300}
        layers={[
          { category: "sparkle", variant: 0 },
          { category: "success", variant: 1, offsetFrames: 3 },
        ]}
      />
      <SfxCue category="chime" triggerMs={49400} variant={2} volume={0.14} />

      {/* Main Stage */}
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={318}>
          <Beat1StakesGoldVault sceneStartMs={0} durationInFrames={318} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={t1.presentation} timing={t1.timing} />

        <TransitionSeries.Sequence durationInFrames={237}>
          <Beat2QuestionOverloadChart sceneStartMs={10267} durationInFrames={237} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={t2.presentation} timing={t2.timing} />

        <TransitionSeries.Sequence durationInFrames={241}>
          <Beat3HeadFakeThreeTraps sceneStartMs={17833} durationInFrames={241} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={t3.presentation} timing={t3.timing} />

        <TransitionSeries.Sequence durationInFrames={218}>
          <Beat4RehookDavidVsPro sceneStartMs={25533} durationInFrames={218} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={t4.presentation} timing={t4.timing} />

        <TransitionSeries.Sequence durationInFrames={350}>
          <Beat5DupoinBentoUnlock sceneStartMs={32467} durationInFrames={350} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={t5.presentation} timing={t5.timing} />

        <TransitionSeries.Sequence durationInFrames={216}>
          <Beat6ChoiceAndDmCta sceneStartMs={43800} durationInFrames={216} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={tFadeOutro.presentation}
          timing={tFadeOutro.timing}
        />
        <TransitionSeries.Sequence durationInFrames={50}>
          <DupoinFullBleedOutro />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <DupoinWatermark opacity={chromeOpacity} />

      {/* Clean Kinetic Captions */}
      <div style={{ opacity: chromeOpacity }}>
        <SyncedPhraseBar words={captions} variant="auto" />
      </div>
    </MintCanvas>
  );
};
