"use client";

import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { iconButton, secondaryButton } from "@/components/styles";
import { useSession } from "@/features/session/session";
import { SignInButtons } from "@/features/session/sign-in-buttons";
import { Studio } from "@/features/studio/studio";
import { announceChange } from "@/lib/announce-change";
import { api, type Project } from "@/lib/api";
import { useErrorText } from "@/lib/use-error-text";
import { useLoad, useReloadOnReturn } from "@/lib/use-load";
import { NameDialog } from "./name-dialog";
import { ProjectMenu } from "./project-menu";

/** The address remembers the project, so that it survives a reload and can be bookmarked. */
const open = (id: string) => window.history.replaceState(null, "", `?project=${id}`);

/** The window that is open: a new project has no project yet. */
type NameRequest = { project?: Project };

export function ProjectsApp() {
  const t = useTranslations("projects");
  const errorText = useErrorText();
  const { account } = useSession();
  const { data: projects, error: loadError, reload, clear } = useLoad(api.getProjects);
  const openedId = useSearchParams().get("project");
  const [nameRequest, setNameRequest] = useState<NameRequest>();
  const [error, setError] = useState<unknown>();
  useReloadOnReturn(reload);

  const previousAccount = useRef(account);
  useEffect(() => {
    // The next person at this computer must not see the projects of the previous one.
    if (previousAccount.current !== undefined && previousAccount.current !== account) clear();
    previousAccount.current = account;
    void reload();
  }, [account, reload, clear]);

  if (!projects) return loadError ? <p className="text-record">{errorText(loadError)}</p> : null;
  if (projects.length === 0) {
    return (
      <div className="grid justify-items-start gap-5">
        <p className="text-lg text-muted">{t("signIn")}</p>
        <SignInButtons />
      </div>
    );
  }

  const project = projects.find(({ id }) => id === openedId) ?? projects[0];

  async function refresh() {
    await reload();
    announceChange();
  }

  async function saveName(name: string) {
    if (nameRequest?.project) {
      await api.renameProject(nameRequest.project.id, name);
      await refresh();
    } else {
      const { id } = await api.createProject(name);
      await refresh();
      open(id);
    }
  }

  async function remove({ id, name }: Project) {
    if (!window.confirm(t("deleteConfirm", { name }))) return;
    setError(undefined);
    try {
      await api.deleteProject(id);
      await refresh();
    } catch (reason) {
      setError(reason);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
      <nav
        aria-label={t("title")}
        className="lg:sticky lg:top-24 lg:flex lg:max-h-[calc(100dvh-8rem)] lg:flex-col lg:gap-2 lg:self-start"
      >
        <div className="flex lg:hidden">
          <ProjectMenu
            projects={projects}
            current={project}
            onOpen={open}
            onCreate={() => setNameRequest({})}
            onRename={(project) => setNameRequest({ project })}
            onDelete={remove}
          />
        </div>
        <button type="button" onClick={() => setNameRequest({})} className={`${secondaryButton} max-lg:hidden`}>
          <Icon name="plus" />
          {t("create")}
        </button>
        <ul className="hidden min-h-0 gap-1 overflow-y-auto p-0.5 lg:grid">
          {projects.map(({ id, name }) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => open(id)}
                aria-current={id === project.id || undefined}
                className="w-full truncate rounded-xl px-3 py-2.5 text-start text-muted transition-colors hover:bg-accent-soft hover:text-ink aria-current:bg-accent-soft aria-current:font-medium aria-current:text-ink"
              >
                {name}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="min-w-0">
        {/* On narrow screens the menu above already shows the name. */}
        <div className="flex items-center gap-1 max-lg:sr-only">
          <h1 className="me-auto min-w-0 truncate text-3xl font-semibold">{project.name}</h1>
          {!project.isDefault && (
            <div className="flex max-lg:hidden">
              <button
                type="button"
                onClick={() => setNameRequest({ project })}
                aria-label={t("rename")}
                title={t("rename")}
                className={iconButton}
              >
                <Icon name="edit" />
              </button>
              <button
                type="button"
                onClick={() => remove(project)}
                aria-label={t("delete")}
                title={t("delete")}
                className={iconButton}
              >
                <Icon name="trash" />
              </button>
            </div>
          )}
        </div>
        {error !== undefined && (
          <p role="alert" className="mt-2 text-record">
            {errorText(error)}
          </p>
        )}
        <Studio projectId={project.id} />
      </div>

      {nameRequest && (
        <NameDialog
          title={t(nameRequest.project ? "rename" : "create")}
          action={t(nameRequest.project ? "save" : "add")}
          name={nameRequest.project?.name}
          onSave={saveName}
          onClose={() => setNameRequest(undefined)}
        />
      )}
    </div>
  );
}
