"use client";

import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { SignInButtons } from "@/features/session/sign-in-buttons";
import { useDataQueries } from "@/lib/client-services";
import { useErrorText } from "@/lib/use-error-text";
import { Workspace } from "./workspace";

export function ProjectsApp() {
  const { projectsQuery } = useDataQueries();
  const t = useTranslations("projects");
  const errorText = useErrorText();
  const { data: projects, error } = useQuery(projectsQuery);

  if (!projects) return error ? <p className="text-record">{errorText(error)}</p> : null;
  if (projects.length === 0) {
    return (
      <div className="grid min-h-[70dvh] content-center justify-items-center gap-6 py-6 text-center">
        <h1 className="text-2xl font-semibold text-balance sm:text-3xl">{t("signInTitle")}</h1>
        <div className="grid w-full max-w-xl justify-items-center gap-4 rounded-2xl border-2 border-accent bg-surface px-5 py-10 sm:px-10">
          <p className="mb-2 text-lg text-balance">{t("signIn")}</p>
          <SignInButtons />
        </div>
      </div>
    );
  }

  return <Workspace projects={projects} />;
}
