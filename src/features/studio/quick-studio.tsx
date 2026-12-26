"use client";

import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { useSession } from "@/features/session/session";
import { useUnfinished } from "@/lib/unfinished";
import { Studio } from "./studio";

/** The studio of the home page. Everything made here goes to the default project. */
export function QuickStudio({ children }: { children: ReactNode }) {
  const t = useTranslations("projects");
  const [text, setText] = useState("");
  useUnfinished("text", text, setText, useSession());
  return (
    <Studio
      text={text}
      onTextChange={setText}
      recordingsNote={
        <p className="text-[15px] text-muted">
          {t("project")}: <span className="font-medium text-ink">Default Project</span>.{" "}
          <Link href="/app" title={t("openAppHint")} className="font-medium text-accent hover:underline">
            {t("openApp")}
          </Link>
        </p>
      }
    >
      {children}
    </Studio>
  );
}
