"use client";

import { useTranslations } from "next-intl";
import { Icon } from "@/components/icons";
import { card, field, iconButton, secondaryButton } from "@/components/styles";
import type { Project, SavedText } from "@/lib/api";
import { useErrorText } from "@/lib/use-error-text";
import { ProjectMenu } from "./project-menu";
import { TextItem } from "./text-item";

type Props = {
  projects: Project[];
  current: Project;
  /** By project. A project is missing until its texts are loaded. */
  texts: Partial<Record<string, SavedText[]>>;
  openedTextId: string | undefined;
  /** Texts of the current project. */
  selected: SavedText[];
  search: string;
  error: unknown;
  isBusy: boolean;
  isExpanded: (projectId: string) => boolean;
  onSearch: (search: string) => void;
  onExpand: (projectId: string) => void;
  /** Without a text opens the editor for a new one. */
  onOpen: (projectId: string, text?: SavedText, recordingId?: string) => void;
  onToggleText: (projectId: string, textId: string) => void;
  onClearSelection: () => void;
  onMerge: () => void;
  onDeleteSelected: () => void;
  onCreateProject: () => void;
  onRenameProject: (project: Project) => void;
  onDeleteProject: (project: Project) => void;
};

/** Projects, their texts and the recordings of every text. Narrow screens show only the texts of the current project. */
export function ProjectsPanel(props: Props) {
  const { projects, current, texts, selected, search, error, isBusy } = props;
  const t = useTranslations("projects");
  const errorText = useErrorText();

  const wanted = search.trim().toLocaleLowerCase();
  const isMatch = (value: string) => value.toLocaleLowerCase().includes(wanted);
  const found = projects
    .map((project) => {
      const all = texts[project.id] ?? [];
      return { project, texts: isMatch(project.name) ? all : all.filter(({ text }) => isMatch(text)) };
    })
    .filter(({ project, texts }) => isMatch(project.name) || texts.length > 0);

  return (
    <nav
      aria-label={t("title")}
      className={`${card} flex max-h-[45dvh] flex-col gap-3 p-3 lg:sticky lg:top-24 lg:mt-14.5 lg:h-[37rem] lg:max-h-[calc(100dvh-7rem)] lg:self-start`}
    >
      <div className="flex lg:hidden">
        <ProjectMenu
          projects={projects}
          current={current}
          onOpen={props.onOpen}
          onCreate={props.onCreateProject}
          onRename={props.onRenameProject}
          onDelete={props.onDeleteProject}
        />
      </div>
      <div className="hidden gap-1 lg:flex">
        <label className="relative min-w-0 flex-1">
          <Icon name="search" className="absolute start-3 top-3 size-5 text-muted" />
          <input
            type="search"
            value={search}
            onChange={(event) => props.onSearch(event.target.value)}
            aria-label={t("search")}
            placeholder={t("search")}
            className={`${field} ps-10`}
          />
        </label>
        <button
          type="button"
          onClick={props.onCreateProject}
          aria-label={t("create")}
          title={t("create")}
          className={`${iconButton} size-11 shrink-0`}
        >
          <Icon name="plus" />
        </button>
      </div>

      {selected.length > 0 && (
        <div role="toolbar" aria-label={t("selected", { count: selected.length })} className="rounded-xl bg-accent-soft p-2">
          <div className="flex items-center justify-between gap-2 ps-2 text-sm font-medium">
            {t("selected", { count: selected.length })}
            <button
              type="button"
              onClick={props.onClearSelection}
              aria-label={t("clearSelection")}
              title={t("clearSelection")}
              className={`${iconButton} size-8`}
            >
              <Icon name="close" className="size-4" />
            </button>
          </div>
          <div className="mt-1 flex gap-2">
            <button
              type="button"
              onClick={props.onMerge}
              disabled={isBusy || selected.length < 2}
              className={`${secondaryButton} min-h-10 min-w-0 flex-1 px-3`}
            >
              {t("merge")}
            </button>
            <button
              type="button"
              onClick={props.onDeleteSelected}
              disabled={isBusy}
              aria-label={t("deleteTexts")}
              title={t("deleteTexts")}
              className={`${secondaryButton} min-h-10 px-3`}
            >
              <Icon name="trash" />
            </button>
          </div>
        </div>
      )}
      {error !== undefined && (
        <p role="alert" className="px-2 text-sm text-record">
          {errorText(error)}
        </p>
      )}

      <ul className="min-h-0 space-y-1 overflow-y-auto">
        {found.map(({ project, texts }) => {
          const isCurrent = project.id === current.id;
          const isExpanded = wanted !== "" || props.isExpanded(project.id);
          return (
            <li key={project.id} className={isCurrent ? undefined : "max-lg:hidden"}>
              <div className="flex items-center rounded-xl transition-colors hover:bg-accent-soft has-aria-current:bg-accent-soft max-lg:hidden">
                <button
                  type="button"
                  onClick={() => props.onOpen(project.id)}
                  aria-current={isCurrent || undefined}
                  className="min-h-11 min-w-0 flex-1 truncate ps-3 text-start aria-current:font-medium"
                >
                  {project.name}
                </button>
                {isCurrent && !project.isDefault && (
                  <>
                    <button
                      type="button"
                      onClick={() => props.onRenameProject(project)}
                      aria-label={t("rename")}
                      title={t("rename")}
                      className={`${iconButton} size-8`}
                    >
                      <Icon name="edit" className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => props.onDeleteProject(project)}
                      aria-label={t("delete")}
                      title={t("delete")}
                      className={`${iconButton} size-8`}
                    >
                      <Icon name="trash" className="size-4" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => props.onExpand(project.id)}
                  aria-expanded={isExpanded}
                  aria-label={t("showTexts", { name: project.name })}
                  className={`${iconButton} size-10`}
                >
                  <Icon name="triangle" className={`size-4 transition-transform ${isExpanded ? "" : "rotate-180"}`} />
                </button>
              </div>
              {(isExpanded || isCurrent) && (
                <div className={isExpanded ? undefined : "lg:hidden"}>
                  <ul className="lg:mt-1">
                    {texts.map((text) => (
                      <TextItem
                        key={text.id}
                        text={text}
                        isOpened={text.id === props.openedTextId}
                        isSelected={selected.some(({ id }) => id === text.id)}
                        onToggle={() => props.onToggleText(project.id, text.id)}
                        onOpen={(recordingId) => props.onOpen(project.id, text, recordingId)}
                      />
                    ))}
                  </ul>
                  {isCurrent && (
                    <button
                      type="button"
                      onClick={() => props.onOpen(project.id)}
                      className="flex min-h-10 w-full items-center gap-2 rounded-lg px-2.5 text-[15px] text-accent transition-colors hover:bg-accent-soft"
                    >
                      <Icon name="plus" className="size-4" />
                      {t("newText")}
                    </button>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {found.length === 0 && <p className="px-2 text-[15px] text-muted">{t("nothingFound")}</p>}
    </nav>
  );
}
