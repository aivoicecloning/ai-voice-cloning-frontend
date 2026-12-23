"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { Icon } from "@/components/icons";
import { iconButton } from "@/components/styles";
import { api, type Recording } from "@/lib/api";
import { useErrorText } from "@/lib/use-error-text";
import { useLanguageNames } from "@/lib/use-language-names";
import { Player } from "./player";
import { SoundWave } from "./sound-wave";

type Props = {
  recording: Recording;
  /** The person has chosen this one in the list of texts. Another object means another click. */
  chosen: object | undefined;
  onDelete: (id: string) => void;
};

export function RecordingItem({ recording, chosen, onDelete }: Props) {
  const t = useTranslations("studio");
  const errorText = useErrorText();
  const { nameOf } = useLanguageNames();
  const { id, status } = recording;
  const isFinished = status === "completed" || status === "failed";

  const item = useRef<HTMLLIElement>(null);

  useEffect(() => {
    if (chosen) item.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [chosen]);

  return (
    <li ref={item} aria-current={chosen !== undefined || undefined} className="grid gap-3 py-5 sm:grid-cols-[1fr_20rem] sm:gap-8 aria-current:-mx-3 aria-current:rounded-xl aria-current:bg-accent-soft aria-current:px-3">
      <div className="min-w-0">
        <p className="text-sm text-muted">
          {recording.voiceName} · {nameOf(recording.language)}
        </p>
        <p dir="auto" className="mt-1 line-clamp-2">{recording.text}</p>
        {recording.translatedText && (
          <p className="mt-1 line-clamp-2 text-muted">
            <span className="sr-only">{t("translation")}: </span>
            {recording.translatedText}
          </p>
        )}
        {recording.usedFallback && <p className="mt-1 text-sm text-muted">{t("fallback")}</p>}
      </div>

      <div className="flex items-center gap-1">
        {status === "completed" ? (
          <Player src={api.audioUrl(id)} />
        ) : (
          <div role="status" className="flex-1">
            <p className={`flex items-center gap-3 font-medium ${status === "failed" ? "text-record" : "text-accent"}`}>
              {!isFinished && <SoundWave />}
              {t(`status.${status}`)}
            </p>
            {recording.errorCode && <p className="text-sm text-muted">{errorText(recording.errorCode)}</p>}
          </div>
        )}
        {status === "completed" && (
          <a href={api.audioUrl(id)} download={`${id}.mp3`} aria-label={t("download")} className={iconButton}>
            <Icon name="download" />
          </a>
        )}
        {isFinished && (
          <button type="button" onClick={() => onDelete(id)} aria-label={t("delete")} className={iconButton}>
            <Icon name="trash" />
          </button>
        )}
      </div>
    </li>
  );
}
