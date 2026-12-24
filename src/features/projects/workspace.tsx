"use client";

import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Studio } from "@/features/studio/studio";
import { announceChange } from "@/lib/announce-change";
import { api, type Project, type Recording, type SavedText, type VoiceOrder } from "@/lib/api";
import { useUnfinished } from "@/lib/unfinished";
import { NAME_LENGTH, NameDialog } from "./name-dialog";
import { ProjectsPanel } from "./projects-panel";
import { titleOf } from "./title-of";
import { useTexts } from "./use-texts";

/** The address remembers the project, so that it survives a reload and can be bookmarked. */
const remember = (projectId: string) => window.history.replaceState(null, "", `?project=${projectId}`);

/** What is in the editor. A new text has no identifier yet. */
type Draft = { textId?: string; text: string };

const NEW_TEXT: Draft = { text: "" };

/** What gets a name in the open window: a new project, a project or a text. */
type NameRequest = { project?: Project; text?: SavedText };

type Props = { projects: Project[]; onProjectsChange: () => Promise<unknown> };

/** Projects with their texts on one side, the studio for the opened text on the other. */
export function Workspace({ projects, onProjectsChange }: Props) {
  const t = useTranslations("projects");
  const openedId = useSearchParams().get("project");
  const project = projects.find(({ id }) => id === openedId) ?? projects[0];

  const [draft, setDraft] = useState(NEW_TEXT);
  /** Only texts of the opened project can be selected. */
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  /** What the person has expanded or collapsed. By default only the opened project is expanded. */
  const [expansion, setExpansion] = useState<Partial<Record<string, boolean>>>({});
  const [search, setSearch] = useState("");
  const [nameRequest, setNameRequest] = useState<NameRequest>();
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<unknown>();

  useUnfinished("draft", { textId: draft.textId, text: draft.text, selectedIds }, (kept) => {
    setDraft({ textId: kept.textId, text: kept.text });
    setSelectedIds(kept.selectedIds);
  });

  const isExpanded = (id: string) => expansion[id] ?? id === project.id;
  const {
    texts,
    error: loadError,
    reload: reloadTexts,
  } = useTexts(
    projects.map(({ id }) => id).filter((id) => search.trim() !== "" || id === project.id || isExpanded(id)),
  );

  const ownTexts = texts[project.id] ?? [];
  const selected = ownTexts.filter(({ id }) => selectedIds.includes(id));
  const stored = ownTexts.find(({ id }) => id === draft.textId);
  const words = draft.text.trim();
  const isUnsaved = words !== "" && words !== stored?.text;

  async function saveDraft() {
    if (!isUnsaved) return;
    const { id } = stored
      ? await api.changeSavedText(project.id, stored.id, words)
      : await api.addText(project.id, words);
    // The person may have typed more meanwhile.
    setDraft((current) => ({ ...current, textId: id }));
  }

  async function run(action: () => Promise<unknown>) {
    if (isBusy) return;
    setIsBusy(true);
    setError(undefined);
    try {
      await action();
    } catch (reason) {
      setError(reason);
    }
    await reloadTexts();
    setIsBusy(false);
  }

  /** What was typed is saved before something else takes its place. */
  const open = (projectId: string, text?: SavedText) =>
    run(async () => {
      // It is opened already: what is in the editor stays.
      if (text && text.id === draft.textId) return;
      await saveDraft();
      setDraft(text ? { textId: text.id, text: text.text } : NEW_TEXT);
      if (projectId === project.id) return;
      setSelectedIds([]);
      setExpansion((all) => ({ ...all, [projectId]: true }));
      remember(projectId);
    });

  function toggleText(projectId: string, id: string) {
    if (projectId === project.id) {
      setSelectedIds((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]));
    } else {
      void run(async () => {
        await saveDraft();
        setDraft(NEW_TEXT);
        setSelectedIds([id]);
        setExpansion((all) => ({ ...all, [projectId]: true }));
        remember(projectId);
      });
    }
  }

  const merge = () =>
    run(async () => {
      await saveDraft();
      const merged = await api.mergeSavedTexts(project.id, selected.map(({ id }) => id));
      setSelectedIds([]);
      setDraft({ textId: merged.id, text: merged.text });
    });

  function deleteSelected() {
    if (!window.confirm(t("deleteTextsConfirm", { count: selected.length }))) return;
    void run(async () => {
      for (const { id } of selected) {
        await api.deleteSavedText(project.id, id);
        if (id === draft.textId) setDraft(NEW_TEXT);
      }
    });
  }

  function deleteText(projectId: string, text: SavedText) {
    if (!window.confirm(t("deleteTextConfirm", { name: titleOf(text) }))) return;
    void run(async () => {
      await api.deleteSavedText(projectId, text.id);
      if (text.id === draft.textId) setDraft(NEW_TEXT);
    });
  }

  /** The studio shows the errors of this one. */
  async function voice(order: VoiceOrder) {
    try {
      await saveDraft();
      await api.voiceSavedTexts(project.id, order);
      setSelectedIds([]);
      setDraft(NEW_TEXT);
    } finally {
      await reloadTexts();
    }
  }

  /** The words that were just voiced have become a text of the project. */
  async function openOrdered({ textId, text }: Recording) {
    // The person may have opened or typed something else meanwhile.
    setDraft((current) => (current.text.trim() === text ? { ...current, textId } : current));
    await reloadTexts();
  }

  async function refreshProjects() {
    await onProjectsChange();
    announceChange();
  }

  async function saveName(name: string) {
    if (nameRequest?.project && nameRequest.text) {
      await api.renameSavedText(nameRequest.project.id, nameRequest.text.id, name);
      await reloadTexts();
      return;
    }
    if (nameRequest?.project) {
      await api.renameProject(nameRequest.project.id, name);
      await refreshProjects();
      return;
    }
    await saveDraft();
    const { id } = await api.createProject(name);
    await refreshProjects();
    setDraft(NEW_TEXT);
    setSelectedIds([]);
    remember(id);
  }

  function deleteProject({ id, name }: Project) {
    if (!window.confirm(t("deleteConfirm", { name }))) return;
    void run(async () => {
      await api.deleteProject(id);
      if (id === project.id) {
        setDraft(NEW_TEXT);
        setSelectedIds([]);
      }
      await refreshProjects();
    });
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[17.5rem_minmax(0,1fr)]">
      <Studio
        text={draft.text}
        onTextChange={(text) => setDraft((current) => ({ ...current, text }))}
        project={{
          id: project.id,
          // The opened text may have been deleted in another tab.
          textId: stored?.id,
          contents: ownTexts.map(({ id, recordings }) => [id, ...recordings.map(({ id }) => id)].join()).join(";"),
          selected,
          // Until the texts are loaded it is not known whether this one is among them.
          onSave: isUnsaved && texts[project.id] ? () => run(saveDraft) : undefined,
          onRecordingDeleted: reloadTexts,
          onOrdered: openOrdered,
          onVoice: voice,
        }}
      >
        {/* The panel already shows the name. */}
        <h1 className="sr-only">{project.name}</h1>
        <ProjectsPanel
          projects={projects}
          current={project}
          texts={texts}
          openedTextId={draft.textId}
          selected={selected}
          search={search}
          error={error ?? loadError}
          isBusy={isBusy}
          isExpanded={isExpanded}
          onSearch={setSearch}
          onExpand={(id) => setExpansion({ ...expansion, [id]: !isExpanded(id) })}
          onOpen={open}
          onToggleText={toggleText}
          onRenameText={(projectId, text) =>
            setNameRequest({ project: projects.find(({ id }) => id === projectId), text })
          }
          onDeleteText={deleteText}
          onClearSelection={() => setSelectedIds([])}
          onMerge={merge}
          onDeleteSelected={deleteSelected}
          onCreateProject={() => setNameRequest({})}
          onRenameProject={(project) => setNameRequest({ project })}
          onDeleteProject={deleteProject}
        />
      </Studio>

      {nameRequest && (
        <NameDialog
          title={t(nameRequest.project ? "rename" : "create")}
          label={t(nameRequest.text ? "textName" : "name")}
          placeholder={nameRequest.text ? undefined : t("namePlaceholder")}
          action={t(nameRequest.project ? "save" : "add")}
          name={nameRequest.text ? titleOf(nameRequest.text).slice(0, NAME_LENGTH) : nameRequest.project?.name}
          onSave={saveName}
          onClose={() => setNameRequest(undefined)}
        />
      )}
    </div>
  );
}
