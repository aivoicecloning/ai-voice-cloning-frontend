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
      <div className="grid justify-items-start gap-5 py-6">
        <p className="text-lg text-muted">{t("signIn")}</p>
        <SignInButtons />
      </div>
    );
  }

  return <Workspace projects={projects} />;
}
