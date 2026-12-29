import { useTranslations } from "next-intl";
import { Icon } from "@/components/icons";
import { Voiceprint } from "@/components/voiceprint";
import { extension } from "@/lib/site";
import { Arrow, BrowserWindow, ExtensionIcon, ExtensionTab, Target } from "./browser-window";

const CHOSEN = "James";

/** What opens after a click on the icon: the voice of the person, the text and the finished recording. */
export function AppPicture() {
  const t = useTranslations("welcome");
  const tStudio = useTranslations("studio");
  const tProjects = useTranslations("projects");
  const tVoice = useTranslations("newVoice");
  const panel = "rounded-xl border border-line bg-surface p-4";
  const button = "flex items-center justify-center rounded-lg bg-accent px-4 text-center font-medium text-on-accent";
  const tab = "flex min-h-8 items-center justify-center gap-1.5 rounded-full px-4";
  const play = "flex shrink-0 items-center justify-center rounded-full";

  return (
    <BrowserWindow
      label={t("generateAlt", { name: extension.name })}
      tab={<ExtensionTab />}
      address={<ExtensionTab />}
      tools={
        <>
          <Target arrow={<Arrow className="end-[100%] top-[12%] w-32 rtl:-scale-x-100" />}>
            <ExtensionIcon className="size-8" />
          </Target>
          <Icon name="puzzle" className="size-6" />
          <span className="h-7 w-px bg-line" />
        </>
      }
    >
      <div data-theme="light" className="grid min-h-0 flex-1 grid-cols-[1.05fr_2fr_1.7fr] grid-rows-[auto_1fr_auto_auto] gap-3 rounded-b-xl bg-bg p-4 text-sm text-ink">
        <div className="row-span-4 flex min-w-0 flex-col gap-2">
          <p className="flex items-center justify-between text-base font-semibold">
            {tProjects("title")}
            <Icon name="panel" className="size-5 text-muted rtl:-scale-x-100" />
          </p>
          <p className="rounded-lg bg-accent-soft px-3 py-2.5 font-medium">{tProjects("project")} 1</p>
          <p className="flex items-center gap-2 px-3 py-1.5 text-accent">
            <Icon name="plus" className="size-4" />
            <span className="truncate">{tProjects("newText")}</span>
          </p>
          <p className="px-3 py-1.5">{tProjects("project")} 2</p>
          <p className={`${button} mt-1 min-h-10 py-1.5`}>{tProjects("create")}</p>
        </div>

        <div className="col-span-2 flex justify-center">
          <p className="grid grid-cols-2 rounded-full border border-line bg-surface p-1 text-center leading-tight font-medium">
            <span className={`${tab} bg-accent text-on-accent`}>
              <Icon name="microphone" className="size-4" />
              {tStudio("voiceCloning")}
            </span>
            <span className={`${tab} text-muted`}>
              <Icon name="text" className="size-4" />
              {tStudio("textToSpeech")}
            </span>
          </p>
        </div>

        <div className={`${panel} flex min-w-0 flex-col p-3!`}>
          <div className="flex min-h-0 flex-1 flex-col gap-2 rounded-lg border border-dashed border-muted/60 p-2.5">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="flex h-24 flex-col items-center justify-center gap-1.5 rounded-lg bg-accent px-1.5 text-center text-on-accent">
                <span className={`${play} size-8 bg-on-accent/15`}>
                  <Icon name="microphone" className="size-5" />
                </span>
                <span className="leading-tight font-medium text-balance">{tStudio("recordYours")}</span>
              </div>
              <div className="flex h-24 min-w-0 flex-col justify-between rounded-lg border border-accent bg-accent-soft p-2.5">
                <span className="flex items-center gap-2 text-accent">
                  <span className={`${play} size-8 bg-accent text-on-accent`}>
                    <Icon name="play" className="size-4" />
                  </span>
                  <Voiceprint seed={CHOSEN} className="h-6 min-w-0 flex-1" />
                </span>
                <bdi className="font-medium">{CHOSEN}</bdi>
              </div>
            </div>
            <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-1 text-center leading-tight">
              <span className={`${play} size-8 bg-accent-soft text-accent`}>
                <Icon name="upload" className="size-4" />
              </span>
              <span className="font-medium">{tStudio("uploadVoice")}</span>
            </div>
          </div>
        </div>

        <div className={`${panel} flex min-w-0 flex-col`}>
          <p className="text-base font-semibold">{tStudio("text")}</p>
          <p className="mt-3 min-h-0 flex-1 overflow-hidden rounded-lg border border-line p-3">
            <span className="line-clamp-6">{tVoice("script")}</span>
          </p>
        </div>

        <p className={`${button} col-span-2 min-h-12 text-base`}>{tStudio("generate")}</p>
        <div className="col-span-2 flex items-center gap-4 rounded-xl bg-accent-soft px-4 py-3 text-accent">
          <span className={`${play} size-11 bg-accent text-on-accent`}>
            <Icon name="play" className="size-5" />
          </span>
          <span className="font-medium">{tStudio("progress.completed")}</span>
          <Voiceprint seed={CHOSEN} className="h-8 min-w-0 flex-1" />
          <Icon name="download" className="size-6" />
        </div>
      </div>
    </BrowserWindow>
  );
}
