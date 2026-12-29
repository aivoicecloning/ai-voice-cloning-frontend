import { useTranslations } from "next-intl";
import { Icon } from "@/components/icons";
import { extension } from "@/lib/site";
import { Arrow, BrowserWindow, ExtensionIcon, StepNumber, Target } from "./browser-window";

/** Where the extensions are in Chrome and how to pin this one. */
export function PinPicture() {
  const t = useTranslations("welcome");
  const tools = (
    <Target
      arrow={
        <>
          <Arrow className="end-[97%] -bottom-[22%] w-40 rtl:-scale-x-100" />
          <StepNumber className="end-[185%] top-[68%]">1</StepNumber>
        </>
      }
    >
      <Icon name="puzzle" className="size-7" />
    </Target>
  );

  return (
    <BrowserWindow
      label={t("pinAlt", { name: extension.name })}
      address={
        <>
          <Icon name="search" className="size-5" />
          <span className="truncate">{t("chrome.search")}</span>
        </>
      }
      tools={tools}
    >
      <div className="relative ms-auto me-33 -mt-1 w-105 rounded-2xl border border-line bg-surface shadow-2xl">
        <div className="p-6">
          <p className="flex items-center justify-between text-xl font-medium">
            {t("chrome.extensions")}
            <Icon name="close" className="size-6" />
          </p>
          <p className="mt-5 font-medium">{t("chrome.access")}</p>
          <p className="mt-1 text-sm text-muted">{t("chrome.accessText")}</p>
          <div className="mt-6 flex items-center gap-4">
            <ExtensionIcon className="size-13" />
            <span className="min-w-0 flex-1 text-lg">{extension.name}</span>
            <Target
              arrow={
                <>
                  <Arrow className="start-[108%] top-[35%] w-34 -scale-x-100 rtl:scale-x-100" />
                  <StepNumber className="start-[330%] top-[165%]">2</StepNumber>
                </>
              }
            >
              <Icon name="pin" className="size-7 text-accent" />
            </Target>
            <Icon name="more" className="size-6 text-muted" />
          </div>
        </div>
        <p className="flex items-center gap-5 border-t border-line px-7 py-5">
          <Icon name="settings" className="size-7 text-muted" />
          {t("chrome.manage")}
        </p>
      </div>
    </BrowserWindow>
  );
}
