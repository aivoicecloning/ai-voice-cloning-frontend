import { useLocale } from "next-intl";
import type { CSSProperties } from "react";
import { sceneAudio } from "@/lib/scene-audio";
import type { UseCase } from "@/lib/use-cases";
import { PlayButton } from "./play-button";
import { Voiceprint } from "./voiceprint";

/** An illustration made of the interface itself: three lines of the given use case that can be listened to. */
export function UseCaseScene({ slug, lines }: { slug: UseCase; lines: string[][] }) {
  const locale = useLocale();
  return (
    <ul className="grid grid-cols-1 gap-3 rounded-3xl bg-accent-soft p-5 sm:p-8">
      {lines.map(([label, text], index) => (
        <li
          key={label}
          // The steps start at 640 px: a phone has no room for them.
          className="flex items-center gap-4 rounded-2xl bg-surface p-4 shadow-sm sm:ms-(--step-start) sm:me-(--step-end)"
          style={{ "--step-start": `${index * 6}%`, "--step-end": `${(lines.length - 1 - index) * 6}%` } as CSSProperties}
        >
          <PlayButton src={sceneAudio(locale, slug, label, index)} text={text} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-4">
              <span className="shrink-0 text-sm text-muted">{label}</span>
              <Voiceprint seed={label + text} className="h-6 min-w-0 flex-1 text-accent" />
            </div>
            <p className="mt-1 font-medium">{text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
