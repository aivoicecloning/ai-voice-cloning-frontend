"use client";

import { useLocale, useTranslations } from "next-intl";
import { useId, useRef, useState } from "react";
import { CardMenu, CardMenuAction, CardMenuUpload } from "@/components/card-menu";
import { Icon } from "@/components/icons";
import { card, iconButton, secondaryButton } from "@/components/styles";
import { Voiceprint } from "@/components/voiceprint";
import { useSamples } from "@/lib/client-services";
import type { Voice } from "@/lib/models";
import { useLanguageNames } from "@/lib/use-language-names";
import { playAlone, SAMPLE_TYPES } from "@/lib/audio";

type Props = {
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

const SKELETON_TILES = 7;
const tile = "relative h-28 rounded-xl border p-3 text-start transition-colors";

export function VoicePicker({ voices, hasFailed, selectedId, onSelect, onAdd, onDelete, canTrain, onTrain, onRetry }: Props) {
  const api = useSamples();
  const t = useTranslations("studio");
  const tTraining = useTranslations("training");
  const locale = useLocale();
  const { nameOf, sort } = useLanguageNames();
  const [language, setLanguage] = useState("");
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audio = useRef<HTMLAudioElement>(null);
  /** The previous page stays in the document, hidden. If the names were the same, only one voice on both could be marked. */
  const group = useId();

  const languages = sort([...new Set(voices?.map((voice) => voice.language))]);
  // The visitor's own voices come first, then ready voices in the language of the site.
  const rank = (voice: Voice) => (!voice.isPreset ? 0 : voice.language === locale ? 1 : 2);
  const shown = voices
    ?.filter((voice) => !language || voice.language === language)
    .toSorted((a, b) => rank(a) - rank(b));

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

  return (
    <section aria-labelledby="voices-title" className={`${card} @container flex flex-col p-4 sm:p-5`}>
      <div className="mb-4 flex h-10 items-center justify-between gap-2">
        <h2 id="voices-title" className="text-lg font-semibold">
          {t("voices")}
        </h2>
        <div className="flex min-w-0 gap-1">
          <div className="relative min-w-0">
            <select
              aria-label={t("filter")}
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
              className="h-10 w-full max-w-52 appearance-none rounded-xl border border-line bg-surface ps-3 pe-10 text-[15px] text-ellipsis transition-colors hover:border-accent"
            >
              <option value="">{t("allLanguages")}</option>
              {languages.map((code) => (
                <option key={code} value={code}>
                  {nameOf(code)}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute inset-y-2 end-0 flex w-8 items-center justify-center border-s border-line">
              <Icon name="chevron" className="size-4" />
            </span>
          </div>
          <CardMenu>
            <CardMenuUpload label={t("uploadVoice")} accept={SAMPLE_TYPES} onChoose={onAdd} />
            <CardMenuAction icon="microphone" label={t("recordVoice")} onClick={() => onAdd()} />
          </CardMenu>
        </div>
      </div>

      <div className="-m-1 grid max-h-[23rem] auto-rows-max grid-cols-2 content-start gap-3 overflow-y-auto p-1 @min-[26rem]:grid-cols-3 lg:min-h-[23rem]">
        <button
          type="button"
          onClick={() => onAdd()}
          className={`${tile} flex flex-col justify-between border-transparent bg-accent px-2.5 text-on-accent hover:bg-accent/85`}
        >
          <Icon name="microphone" className="size-6" />
          <span>
            <span className="block font-medium whitespace-nowrap">{t("recordOwn")}</span>
            <span className="block text-xs whitespace-nowrap opacity-80 min-[360px]:text-[13px]">{t("recordOwnHint")}</span>
          </span>
        </button>

        {shown?.map((voice) => (
          <div
            key={voice.id}
            className={`${tile} border-line hover:border-accent has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:outline-2 has-focus-visible:outline-accent`}
          >
            <label className="absolute inset-0 flex flex-col justify-end p-3">
              <input
                type="radio"
                name={group}
                checked={voice.id === selectedId}
                onChange={() => onSelect(voice)}
                className="sr-only"
              />
              <span className="truncate font-medium">{voice.name}</span>
              <span className="truncate text-sm text-muted">
                {nameOf(voice.language)}
                {!voice.isPreset && ` · ${voice.isTrained ? tTraining("trained") : t("yourVoice")}`}
              </span>
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleSample(voice.id)}
                aria-label={t(playingId === voice.id ? "stopSample" : "playSample", { name: voice.name })}
                className="relative flex size-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent transition-colors hover:bg-accent hover:text-on-accent"
              >
                <Icon name={playingId === voice.id ? "pause" : "play"} className="size-4" />
              </button>
              {canTrain(voice) ? (
                // Two buttons leave no room for the picture.
                <span className="flex-1" />
              ) : (
                <Voiceprint seed={voice.id} className="pointer-events-none h-6 min-w-0 flex-1 text-accent" />
              )}
              {canTrain(voice) && (
                <button
                  type="button"
                  onClick={() => onTrain(voice)}
                  aria-label={tTraining("open", { name: voice.name })}
                  title={tTraining("title")}
                  className={`${iconButton} relative -me-2 size-8`}
                >
                  <Icon name="train" className="size-4" />
                </button>
              )}
              {!voice.isPreset && (
                <button
                  type="button"
                  onClick={() => onDelete(voice)}
                  aria-label={t("deleteVoice", { name: voice.name })}
                  className={`${iconButton} relative -me-1 size-8`}
                >
                  <Icon name="trash" className="size-4" />
                </button>
              )}
            </div>
          </div>
        ))}

        {!voices &&
          !hasFailed &&
          Array.from({ length: SKELETON_TILES }, (_, index) => (
            <div key={index} className={`${tile} animate-pulse border-line bg-bg`} />
          ))}

        {hasFailed && !voices && (
          <div className="col-span-full grid justify-items-start gap-3">
            <p className="text-muted">{t("loadFailed")}</p>
            <button type="button" onClick={onRetry} className={secondaryButton}>
              {t("retry")}
            </button>
          </div>
        )}
        {shown?.length === 0 && <p className="col-span-full text-muted">{t("noVoices")}</p>}
      </div>
      <audio ref={audio} onPause={() => setPlayingId(null)} hidden />
    </section>
  );
}
