"use client";

import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { playAlone } from "@/lib/audio";
import { Icon } from "./icons";

/** Plays a short recording. Nothing is downloaded before the first press. */
export function PlayButton({ src, text }: { src: string; text: string }) {
  const t = useTranslations("studio");
  const audio = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <>
      <audio
        ref={audio}
        src={src}
        preload="none"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
      />
      <button
        type="button"
        onClick={() => (isPlaying ? audio.current!.pause() : playAlone(audio.current!))}
        aria-label={`${t(isPlaying ? "pause" : "play")}: ${text}`}
        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent transition-colors hover:bg-accent/85"
      >
        <Icon name={isPlaying ? "pause" : "play"} />
      </button>
    </>
  );
}
