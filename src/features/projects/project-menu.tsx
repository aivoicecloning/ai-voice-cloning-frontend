"use client";

import { useTranslations } from "next-intl";
import { Dropdown } from "@/components/dropdown";
import { Icon } from "@/components/icons";
import { iconButton } from "@/components/styles";
import type { Project } from "@/lib/api";

type Props = {
  projects: Project[];
  current: Project;
  onOpen: (id: string) => void;
  onCreate: () => void;
  onRename: (project: Project) => void;
  onDelete: (project: Project) => void;
};

/** Everything about projects in one line: choosing, creating, renaming and deleting. */
export function ProjectMenu({ projects, current, onOpen, onCreate, onRename, onDelete }: Props) {
  const t = useTranslations("projects");
  return (
    <Dropdown
      label={`${t("project")}: ${current.name}`}
      className="min-w-0 flex-1"
      triggerClassName="flex h-11 w-full items-center gap-2 rounded-xl border border-line bg-surface ps-3 pe-2.5 font-medium transition-colors hover:border-accent"
      panelClassName="start-0 z-10 max-h-[70dvh] w-[min(22rem,calc(100vw-3rem))] overflow-y-auto p-1.5"
      trigger={
        <>
          <span className="min-w-0 flex-1 truncate">{current.name}</span>
          <Icon name="chevron" className="size-4 text-muted" />
        </>
      }
    >
      <ul aria-label={t("title")}>
        {projects.map((project) => (
          <li
            key={project.id}
            className="flex items-center rounded-xl transition-colors hover:bg-accent-soft has-aria-current:bg-accent-soft"
          >
            <button
              type="button"
              data-closes
              onClick={() => onOpen(project.id)}
              aria-current={project.id === current.id || undefined}
              className="min-h-11 min-w-0 flex-1 truncate px-3 text-start aria-current:font-medium"
            >
              {project.name}
            </button>
            {!project.isDefault && (
              <>
                <button
                  type="button"
                  data-closes
                  onClick={() => onRename(project)}
                  aria-label={`${t("rename")}: ${project.name}`}
                  title={t("rename")}
                  className={`${iconButton} size-9`}
                >
                  <Icon name="edit" className="size-4" />
                </button>
                <button
                  type="button"
                  data-closes
                  onClick={() => onDelete(project)}
                  aria-label={`${t("delete")}: ${project.name}`}
                  title={t("delete")}
                  className={`${iconButton} size-9`}
                >
                  <Icon name="trash" className="size-4" />
                </button>
              </>
            )}
          </li>
        ))}
      </ul>
      <button
        type="button"
        data-closes
        onClick={onCreate}
        className="mt-1.5 flex min-h-11 w-full items-center gap-2 rounded-xl border-t border-line px-3 font-medium text-accent transition-colors hover:bg-accent-soft"
      >
        <Icon name="plus" className="size-4" />
        {t("create")}
      </button>
    </Dropdown>
  );
}
