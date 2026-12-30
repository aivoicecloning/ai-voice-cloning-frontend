"use client";

import { useTranslations } from "next-intl";
import { Icon } from "@/components/icons";
import { card, dangerButton, field, iconButton, primaryButton } from "@/components/styles";
import type { Project, SavedText } from "@/lib/models";
import { titleOf } from "@/lib/title-of";
import { useErrorText } from "@/lib/use-error-text";
import { NewProject } from "./new-project";
import { ProjectMenu } from "./project-menu";
import { ProjectRow } from "./project-row";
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
  /** Only on wide screens. */
  isCollapsed: boolean;
  onCollapse: (isCollapsed: boolean) => void;
  isExpanded: (projectId: string) => boolean;
  onSearch: (search: string) => void;
  onExpand: (projectId: string) => void;
  /** Without a text opens the editor for a new one. */
  onOpen: (projectId: string, text?: SavedText) => void;
  onToggleText: (projectId: string, textId: string) => void;
  onRenameText: (project: Project, textId: string, name: string) => Promise<unknown>;
  onDeleteText: (project: Project, text: SavedText) => void;
  selection: { clear(): void; merge(): void; remove(): void };
  onCreateProject: (name: string) => Promise<unknown>;
  onRenameProject: (project: Project, name: string) => Promise<unknown>;
  onDeleteProject: (project: Project) => void;
};

/** The collapsed panel is a button at the edge of the window, away from the cards. The page is 72rem wide, a scrollbar takes 1rem. */
const COLLAPSED = "lg:size-14 lg:items-center lg:justify-center lg:ms-[calc(-0.7rem-max(0rem,(100vw-73rem)/2))]";

/**
 * Projects and their texts. Ends together with the list of recordings next to it, longer lists are scrolled inside. Narrow
 * screens show only the texts of the current project.
 */
export function ProjectsPanel(props: Props) {
  const { projects, current, texts, selected, search, error, isBusy, isCollapsed } = props;
  const t = useTranslations("projects");
  const errorText = useErrorText();

  const wanted = search.trim().toLocaleLowerCase();
  const isMatch = (value: string) => value.toLocaleLowerCase().includes(wanted);
  const found = projects
    .map((project) => {
      const all = texts[project.id] ?? [];
      return { project, texts: isMatch(project.name) ? all : all.filter((text) => isMatch(titleOf(text)) || isMatch(text.text)) };
    })
    .filter(({ project, texts }) => isMatch(project.name) || texts.length > 0);

  return (
    <nav
      aria-label={t("title")}
      className={`${card} flex max-h-[45dvh] flex-col gap-3 lg:row-span-3 lg:mt-15.5 lg:max-h-none lg:contain-size ${isCollapsed ? `max-lg:p-3 ${COLLAPSED}` : "p-3"}`}
    >
      <div className="hidden items-center justify-between lg:flex">
        {!isCollapsed && <h2 className="ps-1 text-lg font-semibold">{t("title")}</h2>}
        <button
          type="button"
          onClick={() => props.onCollapse(!isCollapsed)}
          aria-expanded={!isCollapsed}
          aria-label={t("title")}
          title={t("title")}
          className={`${iconButton} -my-1 size-9!`}
        >
          <Icon name="panel" className="size-6 rtl:-scale-x-100" />
        </button>
      </div>
      <div className={`contents ${isCollapsed ? "lg:hidden" : ""}`}>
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
        <label className="relative hidden shrink-0 lg:block">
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

        {error !== undefined && (
          <p role="alert" className="px-2 text-sm text-record">
            {errorText(error)}
          </p>
        )}

        {/* The list cuts off what sticks out, so the frame of a focused button is drawn inside it. */}
        <ul className="min-h-0 space-y-1 overflow-y-auto [&_button]:-outline-offset-2">
          {found.map(({ project, texts }) => {
            const isCurrent = project.id === current.id;
            const isExpanded = wanted !== "" || props.isExpanded(project.id);
            return (
              <li key={project.id} className={isCurrent ? undefined : "max-lg:hidden"}>
                <ProjectRow
                  project={project}
                  isCurrent={isCurrent}
                  isExpanded={isExpanded}
                  onOpen={() => props.onOpen(project.id)}
                  onExpand={() => props.onExpand(project.id)}
                  onRename={(name) => props.onRenameProject(project, name)}
                  onDelete={() => props.onDeleteProject(project)}
                />
                {(isExpanded || isCurrent) && (
                  <div className={`lg:ms-6 ${isExpanded ? "" : "lg:hidden"}`}>
                    <ul className="lg:mt-1">
                      {texts.map((text) => (
                        <TextItem
                          key={text.id}
                          text={text}
                          isOpened={text.id === props.openedTextId}
                          isSelected={selected.some(({ id }) => id === text.id)}
                          onToggle={() => props.onToggleText(project.id, text.id)}
                          onOpen={() => props.onOpen(project.id, text)}
                          onRename={(name) => props.onRenameText(project, text.id, name)}
                          onDelete={() => props.onDeleteText(project, text)}
                        />
                      ))}
                    </ul>
                    <button
                      type="button"
                      onClick={() => props.onOpen(project.id)}
                      aria-label={`${t("newText")}: ${project.name}`}
                      className="flex min-h-10 w-full items-center gap-3 rounded-lg px-3 text-[15px] text-accent transition-colors hover:bg-accent-soft"
                    >
                      <Icon name="plus" className="size-4" />
                      {t("newText")}
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        {found.length === 0 && <p className="px-2 text-[15px] text-muted">{t("nothingFound")}</p>}

        {selected.length > 0 ? (
          <div role="toolbar" aria-label={t("selected", { count: selected.length })} className="shrink-0 rounded-xl bg-accent-soft p-2">
            <div className="flex items-center justify-between gap-2 ps-2 text-sm font-medium">
              {t("selected", { count: selected.length })}
              <button
                type="button"
                onClick={props.selection.clear}
                aria-label={t("clearSelection")}
                title={t("clearSelection")}
                className={`${iconButton} size-8!`}
              >
                <Icon name="close" className="size-4" />
              </button>
            </div>
            <div className="mt-1 flex gap-2">
              <button
                type="button"
                onClick={props.selection.merge}
                disabled={isBusy || selected.length < 2}
                className={`${primaryButton} min-h-10 min-w-0 flex-1 px-3`}
              >
                {t("merge")}
              </button>
              <button
                type="button"
                onClick={props.selection.remove}
                disabled={isBusy}
                aria-label={t("deleteTexts")}
                title={t("deleteTexts")}
                className={`${dangerButton} min-h-10 px-5`}
              >
                <Icon name="trash" />
              </button>
            </div>
          </div>
        ) : (
          <div className="shrink-0 max-lg:hidden">
            <NewProject onCreate={props.onCreateProject} className={primaryButton}>
              {t("create")}
            </NewProject>
          </div>
        )}
      </div>
    </nav>
  );
}
