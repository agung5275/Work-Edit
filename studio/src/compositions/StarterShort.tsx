import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { MintCanvas } from "../components/MintCanvas";
import { MintChartCard } from "../components/MintChartCard";
import { PersonaCompare } from "../components/PersonaCompare";
import { PhraseCaption } from "../components/PhraseCaption";
import { STYLE_THEME } from "../theme";

type StarterShortProps = {
  hookText?: string;
  subText?: string;
};

export const StarterShort: React.FC<StarterShortProps> = () => {
  return (
    <MintCanvas>
      <Sequence from={0} durationInFrames={75}>
        <PhraseCaption
          words={[
            { text: "2 orang", startFrame: 0, emphasis: "bold" },
            { text: "Open", startFrame: 12, emphasis: "normal" },
            { text: "Posisi", startFrame: 24, emphasis: "bold" },
          ]}
        />
        <AbsoluteFill
          style={{
            top: STYLE_THEME.safeZone.stageTop,
            alignItems: "center",
          }}
        >
          <PersonaCompare
            left={{ label: "A", amountText: "Rp81.980", tone: "neutral" }}
            right={{ label: "B", amountText: "Rp4.687.100", tone: "profit" }}
          />
        </AbsoluteFill>
      </Sequence>

      <Sequence from={75} durationInFrames={75}>
        <PhraseCaption
          words={[
            { text: "Kalau 1 Lot", startFrame: 0, emphasis: "normal" },
            { text: "Untung atau", startFrame: 12, emphasis: "bold" },
            { text: "Ruginya", startFrame: 24, emphasis: "green" },
          ]}
        />
        <AbsoluteFill
          style={{
            top: STYLE_THEME.safeZone.stageTop,
            alignItems: "center",
          }}
        >
          <MintChartCard />
        </AbsoluteFill>
      </Sequence>
    </MintCanvas>
  );
};
