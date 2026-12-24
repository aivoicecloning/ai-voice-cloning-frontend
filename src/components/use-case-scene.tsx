import { useLocale } from "next-intl";
import { sceneAudio } from "@/lib/scene-audio";
import type { UseCase } from "@/lib/use-cases";
import { PlayButton } from "./play-button";
import { Voiceprint } from "./voiceprint";

/** An illustration made of the interface itself: three lines of the given use case that can be listened to. */
export function UseCaseScene({ slug, lines }: { slug: UseCase; lines: string[][] }) {
  const locale = useLocale();
  return (
    <ul className="grid gap-3 rounded-3xl bg-accent-soft p-5 sm:p-8">
      {lines.map(([label, text], index) => (
        <li
          key={label}
          className="flex items-center gap-4 rounded-2xl bg-surface p-4 shadow-sm"
          style={{ marginInlineStart: `${index * 6}%`, marginInlineEnd: `${(lines.length - 1 - index) * 6}%` }}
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
