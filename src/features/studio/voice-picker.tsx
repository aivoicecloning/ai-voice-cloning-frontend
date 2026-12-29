"use client";

import { useTranslations } from "next-intl";
import { useId, useRef, useState } from "react";
import { card, secondaryButton } from "@/components/styles";
import { playAlone } from "@/lib/audio";
import { useSamples } from "@/lib/client-services";
import type { Voice } from "@/lib/models";
import { OwnVoices } from "./own-voices";
import { ReadyVoices } from "./ready-voices";
import type { VoiceChoice } from "./sample-button";
import { VOICES_PANEL, type VoiceTab } from "./voice-tabs";

type Props = {
  tab: VoiceTab;
  voices: Voice[] | undefined;
  hasFailed: boolean;
  selectedId: string | undefined;
  onSelect: (voice: Voice) => void;
  /** With a sample that is already chosen, or without one to record it. */
  onAdd: (sample?: File) => void;
  onDelete: (voice: Voice) => void;
  canTrain: (voice: Voice) => boolean;
  onTrain: (voice: Voice) => void;
  onRetry: () => void;
};

export function VoicePicker({ tab, voices, hasFailed, selectedId, onSelect, onAdd, onDelete, canTrain, onTrain, onRetry }: Props) {
  const api = useSamples();
  const t = useTranslations("studio");
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audio = useRef<HTMLAudioElement>(null);
  /** The previous page stays in the document, hidden. If the names were the same, only one voice on both could be marked. */
  const group = useId();

  function toggleSample(id: string) {
    const player = audio.current!;
    if (playingId === id) {
      player.pause();
      return;
    }
    player.src = api.sampleUrl(id);
    player.onplay = () => setPlayingId(id);
    playAlone(player);
  }

  const choice: VoiceChoice = { group, selectedId, onSelect, playingId, onToggleSample: toggleSample };
  const failure = hasFailed && !voices && (
    <div className="grid justify-items-start gap-3">
      <p className="text-muted">{t("loadFailed")}</p>
      <button type="button" onClick={onRetry} className={secondaryButton}>
        {t("retry")}
      </button>
    </div>
  );

  return (
    <section aria-label={t("voices")} className={`${card} p-4 sm:p-5`}>
      {/* As tall in both tabs, so that nothing below moves on a wide screen. */}
      <div id={VOICES_PANEL} role="tabpanel" aria-label={t(tab === "ready" ? "textToSpeech" : "voiceCloning")} className="flow-root lg:h-[26.5rem]">
        {tab === "ready" ? (
          <ReadyVoices voices={voices?.filter((voice) => voice.isPreset)} failure={failure} choice={choice} />
        ) : (
          <OwnVoices
            voices={voices?.filter((voice) => !voice.isPreset)}
            failure={failure}
            choice={choice}
            onAdd={onAdd}
            onDelete={onDelete}
            canTrain={canTrain}
            onTrain={onTrain}
          />
        )}
      </div>
      {/* A voice of the other tab has no button to stop it. */}
      <audio key={tab} ref={audio} onPause={() => setPlayingId(null)} hidden />
    </section>
  );
}
