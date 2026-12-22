"use client";

import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { iconButton } from "@/components/styles";
import { api, type Recording } from "@/lib/api";
import { useErrorText } from "@/lib/use-error-text";
import { useLanguageNames } from "@/lib/use-language-names";
import { formatTime, playAlone } from "./audio";

type Props = { recording: Recording; onDelete: (id: string) => void };

export function RecordingItem({ recording, onDelete }: Props) {
  const t = useTranslations("studio");
  const errorText = useErrorText();
  const { nameOf } = useLanguageNames();
  const { id, status } = recording;
  const isFinished = status === "completed" || status === "failed";

  return (
    <li className="grid gap-3 py-5 sm:grid-cols-[1fr_20rem] sm:gap-8">
      <div className="min-w-0">
        <p className="text-sm text-muted">
          {recording.voiceName} · {nameOf(recording.language)}
        </p>
        <p className="mt-1 line-clamp-2">{recording.text}</p>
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
            <p className={status === "failed" ? "text-record" : "animate-pulse text-accent"}>{t(`status.${status}`)}</p>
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

function Player({ src }: { src: string }) {
  const t = useTranslations("studio");
  const audio = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  return (
    <div className="flex min-w-0 flex-1 items-center gap-3">
      <audio
        ref={audio}
        src={src}
        preload="metadata"
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />
      <button
        type="button"
        onClick={() => (isPlaying ? audio.current!.pause() : playAlone(audio.current!))}
        aria-label={t(isPlaying ? "pause" : "play")}
        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent transition-colors hover:bg-accent/85"
      >
        <Icon name={isPlaying ? "pause" : "play"} />
      </button>
      <input
        type="range"
        min={0}
        max={duration || 1}
        step={0.1}
        value={time}
        onChange={(event) => {
          audio.current!.currentTime = Number(event.target.value);
        }}
        aria-label={t("position")}
        aria-valuetext={formatTime(time)}
        className="min-w-0 flex-1 accent-accent"
      />
      <span className="w-10 text-right text-sm text-muted tabular-nums">{formatTime(isPlaying ? time : duration)}</span>
    </div>
  );
}
