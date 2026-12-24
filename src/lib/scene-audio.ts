import type { Locale } from "@/i18n/routing";
import type { UseCase } from "./use-cases";

/** Recordings of the scenes in public/audio. One voice dubs the film scene, so all languages of the website share it. */
export function sceneAudio(locale: Locale, slug: UseCase, label: string, index: number): string {
  return slug === "video-and-games"
    ? `/audio/${slug}/${label.toLowerCase()}.mp3`
    : `/audio/${locale}/${slug}-${index + 1}.mp3`;
}
