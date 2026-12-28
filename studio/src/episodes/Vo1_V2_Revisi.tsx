import React from "react";
import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import {
  CafeOrderCard,
  DMCallToActionCard,
  EntryUnlockCard,
  GoldFloorWavePro,
  IndicatorTerminalCard,
  KenanganBuncitCards,
  LiveEduRoomCard,
  MallDrainUI,
  MetricBarsCard,
  MonthlyDashboardZoom,
  MyBankAppCard,
  PhoneTradingApp,
  PortfolioChartPro,
  SignalStackCard,
  ToggleModalSwitchCard,
  TrustVerifyCard,
  VersusTabsComparison,
  WeeklyCoffeeSpringStack,
} from "../components/FintechScenes";
import { MintCanvas } from "../components/MintCanvas";
import { GoldBarsVector } from "../components/MintPrimitives";
import { DupoinFullBleedOutro, DupoinWatermark } from "../components/DupoinBrandLayer";
import { SceneMotionWrapper } from "../components/MotionPrimitives";
import { SyncedPhraseBar } from "../components/SyncedPhraseBar";
import { STYLE_THEME } from "../theme";
import captions from "./Vo1_V2_Revisi_captions.json";

const CenteredStage: React.FC<{
  from: number;
  durationInFrames: number;
  immediateStart?: boolean;
  children: React.ReactNode;
}> = ({ from, durationInFrames, immediateStart = false, children }) => {
  return (
    <Sequence from={from} durationInFrames={durationInFrames}>
      <div
        style={{
          position: "absolute",
          top: 440,
          bottom: 440,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          paddingLeft: STYLE_THEME.safeZone.horizontal,
          paddingRight: STYLE_THEME.safeZone.horizontal,
        }}
      >
        <SceneMotionWrapper
          durationInFrames={durationInFrames}
          immediateStart={immediateStart}
        >
          {children}
        </SceneMotionWrapper>
      </div>
    </Sequence>
  );
};

const SfxCue: React.FC<{ from: number; file: string; volume?: number }> = ({
  from,
  file,
  volume = 0.16,
}) => (
  <Sequence from={from} durationInFrames={45}>
    <Audio src={staticFile(`sfx/${file}`)} volume={volume} />
  </Sequence>
);

export const VO1_V2_REVISI_TOTAL_FRAMES = 2455;

export const Vo1_V2_Revisi: React.FC = () => {
  const frame = useCurrentFrame();
  const chromeOpacity = interpolate(frame, [2389, 2405], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <MintCanvas showGrid>
      <Audio src={staticFile("episodes/Vo1_V2_Revisi/vo_clean.m4a")} />

      <DupoinWatermark opacity={chromeOpacity} />

      {/* Progressive word-synced captions */}
      <div style={{ opacity: chromeOpacity }}>
        <SyncedPhraseBar words={captions} topOffset={328} fontSize={54} />
      </div>

      {/* UI SFX cues */}
      <SfxCue from={28} file="mouse-click.wav" volume={0.15} />
      <SfxCue from={118} file="switch.wav" volume={0.15} />
      <SfxCue from={166} file="mouse-click.wav" volume={0.16} />
      <SfxCue from={240} file="mouse-click.wav" volume={0.15} />
      <SfxCue from={353} file="ding.wav" volume={0.15} />
      <SfxCue from={411} file="whip.wav" volume={0.14} />
      <SfxCue from={585} file="whoosh.wav" volume={0.15} />
      <SfxCue from={603} file="switch.wav" volume={0.15} />
      <SfxCue from={720} file="ding.wav" volume={0.14} />
      <SfxCue from={801} file="mouse-click.wav" volume={0.16} />
      <SfxCue from={987} file="whoosh.wav" volume={0.14} />
      <SfxCue from={1056} file="switch.wav" volume={0.15} />
      <SfxCue from={1125} file="page-turn.wav" volume={0.15} />
      <SfxCue from={1224} file="whoosh.wav" volume={0.14} />
      <SfxCue from={1389} file="mouse-click.wav" volume={0.16} />
      <SfxCue from={1593} file="ding.wav" volume={0.15} />
      <SfxCue from={1683} file="switch.wav" volume={0.15} />
      <SfxCue from={1779} file="ding.wav" volume={0.15} />
      <SfxCue from={1959} file="whip.wav" volume={0.14} />
      <SfxCue from={2205} file="ding.wav" volume={0.16} />

      {/* Beat 1: Uang 50 dolar? Mending buat apa? Lu punya uang 50 dolar. */}
      <CenteredStage from={0} durationInFrames={124} immediateStart>
        <MyBankAppCard balance="$50.00" tapTileIndex={0} showCursor />
      </CenteredStage>

      {/* Beat 2: Jangan dipake nongkrong. */}
      <CenteredStage from={118} durationInFrames={54}>
        <MyBankAppCard balance="$50.00" crossed tapTileIndex={2} showCursor={false} />
      </CenteredStage>

      {/* Beat 3: Jangan dipake beli kopi. Serius. */}
      <CenteredStage from={166} durationInFrames={80}>
        <CafeOrderCard />
      </CenteredStage>

      {/* Beat 4: Coba hitung. Kopi 50 ribu, seminggu 5 kali. */}
      <CenteredStage from={240} durationInFrames={119}>
        <WeeklyCoffeeSpringStack />
      </CenteredStage>

      {/* Beat 5: Sebulan, udah 5 juta. */}
      <CenteredStage from={353} durationInFrames={64}>
        <MonthlyDashboardZoom />
      </CenteredStage>

      {/* Beat 6: Ke mall? Lebih parah. Uangnya habis. */}
      <CenteredStage from={411} durationInFrames={93}>
        <MallDrainUI />
      </CenteredStage>

      {/* Beat 7: Yang tinggal cuma kenangan. Sama perut buncit. */}
      <CenteredStage from={498} durationInFrames={93}>
        <KenanganBuncitCards />
      </CenteredStage>

      {/* Beat 8: Padahal 50 dolar itu bisa jadi modal awal. Bukan buat foya-foya. */}
      <CenteredStage from={585} durationInFrames={141}>
        <ToggleModalSwitchCard />
      </CenteredStage>

      {/* Beat 9: Tapi buat bangun bisnis lu di trading gold. */}
      <CenteredStage from={720} durationInFrames={87}>
        <PortfolioChartPro />
      </CenteredStage>

      {/* Beat 10: Yes, trading gold di broker lokal resmi. Yang jelas, terdaftar, aman. */}
      <CenteredStage from={801} durationInFrames={192}>
        <TrustVerifyCard />
      </CenteredStage>

      {/* Beat 11: Kenapa gold? Karena gold itu nyata. */}
      <CenteredStage from={987} durationInFrames={75}>
        <GoldBarsVector badgeText="ASET FISIK NYATA · BERNILAI" />
      </CenteredStage>

      {/* Beat 12: Nggak kayak crypto yang bisa hilang semalam. */}
      <CenteredStage from={1056} durationInFrames={75}>
        <MetricBarsCard
          rows={[
            {
              title: "Crypto (Risiko Ekstrem)",
              valueText: "-99% Semalam",
              targetPct: 95,
              tone: "red",
              icon: "trendDown",
            },
            {
              title: "Gold (XAU/USD Nyata)",
              valueText: "Stabil & Aman",
              targetPct: 90,
              tone: "green",
              icon: "shield",
            },
          ]}
        />
      </CenteredStage>

      {/* Beat 13: Gold naik turun. Tapi nilainya nggak pernah nol. */}
      <CenteredStage from={1125} durationInFrames={105}>
        <GoldFloorWavePro />
      </CenteredStage>

      {/* Beat 14: Modal 50 dolar udah cukup buat mulai. Nggak perlu nunggu kaya dulu. */}
      <CenteredStage from={1224} durationInFrames={171}>
        <EntryUnlockCard />
      </CenteredStage>

      {/* Beat 15: Mulai trading gold langsung dari smartphone + benefit */}
      <CenteredStage from={1389} durationInFrames={210}>
        <PhoneTradingApp />
      </CenteredStage>

      {/* Beat 16: 1. 20 sinyal trading harian. */}
      <CenteredStage from={1593} durationInFrames={96}>
        <SignalStackCard />
      </CenteredStage>

      {/* Beat 17: 2. Live trading bareng edukator setiap hari. */}
      <CenteredStage from={1683} durationInFrames={102}>
        <LiveEduRoomCard />
      </CenteredStage>

      {/* Beat 18: 3. Custom indicator > 10 tahun. Dan semua ini gratis! */}
      <CenteredStage from={1779} durationInFrames={186}>
        <IndicatorTerminalCard />
      </CenteredStage>

      {/* Beat 19: Kopi 10 menit vs Modal berkembang. Uang 50 dolar mau dibuang / dikembangin? */}
      <CenteredStage from={1959} durationInFrames={252}>
        <VersusTabsComparison />
      </CenteredStage>

      {/* Beat 20: DM gue sekarang · Dupoin Jakarta 2 · Kini semua bisa trading. */}
      <CenteredStage from={2205} durationInFrames={200}>
        <DMCallToActionCard />
      </CenteredStage>

      <Sequence from={2397} durationInFrames={58}>
        <DupoinFullBleedOutro fadeBgFrames={14} />
      </Sequence>
    </MintCanvas>
  );
};
