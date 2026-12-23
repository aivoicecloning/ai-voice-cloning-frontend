"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { useSession } from "@/features/session/session";
import { SignInButtons } from "@/features/session/sign-in-buttons";
import { api } from "@/lib/api";
import { useErrorText } from "@/lib/use-error-text";
import { useLoad, useReloadOnReturn } from "@/lib/use-load";
import { Workspace } from "./workspace";

export function ProjectsApp() {
  const t = useTranslations("projects");
  const errorText = useErrorText();
  const { account } = useSession();
  const { data: projects, error, reload, clear } = useLoad(api.getProjects);
  useReloadOnReturn(reload);

  const previousAccount = useRef(account);
  useEffect(() => {
    // The next person at this computer must not see the projects of the previous one.
    if (previousAccount.current !== undefined && previousAccount.current !== account) clear();
    previousAccount.current = account;
    void reload();
  }, [account, reload, clear]);

  if (!projects) return error ? <p className="text-record">{errorText(error)}</p> : null;
  if (projects.length === 0) {
    return (
      <div className="grid justify-items-start gap-5 py-6">
        <p className="text-lg text-muted">{t("signIn")}</p>
        <SignInButtons />
      </div>
    );
  }

  return <Workspace projects={projects} onProjectsChange={reload} />;
}
