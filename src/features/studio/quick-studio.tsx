"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Studio } from "./studio";

/** The studio of the home page. Everything made here goes to the default project. */
export function QuickStudio() {
  const t = useTranslations("projects");
  return (
    <Studio
      recordingsNote={
        <p className="text-[15px] text-muted">
          {t("project")}: <span className="font-medium text-ink">Default</span>.{" "}
          <Link href="/app" title={t("openAppHint")} className="font-medium text-accent hover:underline">
            {t("openApp")}
          </Link>
        </p>
      }
    />
  );
}
