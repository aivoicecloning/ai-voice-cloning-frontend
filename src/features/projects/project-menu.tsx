"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Dropdown } from "@/components/dropdown";
import { Icon } from "@/components/icons";
import { NameField } from "@/components/name-field";
import { iconButton } from "@/components/styles";
import { NAME_LENGTH, type Project } from "@/lib/models";
import { NewProject } from "./new-project";

type Props = {
  projects: Project[];
  current: Project;
  onOpen: (id: string) => void;
  onCreate: (name: string) => Promise<unknown>;
  onRename: (project: Project, name: string) => Promise<unknown>;
  onDelete: (project: Project) => void;
};

/** Everything about projects in one line: choosing, creating, renaming and deleting. */
export function ProjectMenu({ projects, current, onOpen, onCreate, onRename, onDelete }: Props) {
  const t = useTranslations("projects");
  return (
    // Another project comes with another menu, a closed one.
    <Dropdown
      key={current.id}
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
          <Item
            key={project.id}
            project={project}
            isCurrent={project.id === current.id}
            onOpen={() => onOpen(project.id)}
            onRename={(name) => onRename(project, name)}
            onDelete={() => onDelete(project)}
          />
        ))}
      </ul>
      <div className="mt-1.5 border-t border-line pt-1.5">
        <NewProject
          onCreate={onCreate}
          className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 font-medium text-accent transition-colors hover:bg-accent-soft"
        >
          <Icon name="plus" className="size-4" />
          {t("create")}
        </NewProject>
      </div>
    </Dropdown>
  );
}

type ItemProps = {
  project: Project;
  isCurrent: boolean;
  onOpen: () => void;
  onRename: (name: string) => Promise<unknown>;
  onDelete: () => void;
};

function Item({ project, isCurrent, onOpen, onRename, onDelete }: ItemProps) {
  const t = useTranslations("projects");
  const [isRenaming, setIsRenaming] = useState(false);

  return (
    <li
      className={`flex min-h-11 items-center rounded-xl transition-colors hover:bg-accent-soft ${isCurrent ? "bg-accent-soft font-medium" : ""}`}
    >
      {isRenaming ? (
        <NameField
          name={project.name}
          maxLength={NAME_LENGTH}
          onSave={onRename}
          onClose={() => setIsRenaming(false)}
          className="ps-3 pe-1"
        />
      ) : (
        <button
          type="button"
          data-closes
          onClick={onOpen}
          aria-current={isCurrent || undefined}
          className="min-h-11 min-w-0 flex-1 truncate px-3 text-start"
        >
          {project.name}
        </button>
      )}
      {!project.isDefault && (
        <div className={`flex shrink-0 overflow-hidden ${isRenaming ? "w-0" : ""}`}>
          <button
            type="button"
            onClick={() => setIsRenaming(true)}
            aria-label={`${t("rename")}: ${project.name}`}
            title={t("rename")}
            className={`${iconButton} size-9`}
          >
            <Icon name="edit" className="size-4" />
          </button>
          <button
            type="button"
            data-closes
            onClick={onDelete}
            aria-label={`${t("delete")}: ${project.name}`}
            title={t("delete")}
            className={`${iconButton} size-9`}
          >
            <Icon name="trash" className="size-4" />
          </button>
        </div>
      )}
    </li>
  );
}
