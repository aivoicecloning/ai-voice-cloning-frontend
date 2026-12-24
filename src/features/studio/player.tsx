"use client";

import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { formatTime, playAlone } from "@/lib/audio";

export function Player({ src }: { src: string }) {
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
      <span className="w-10 text-end text-sm text-muted tabular-nums">{formatTime(isPlaying ? time : duration)}</span>
    </div>
  );
}
