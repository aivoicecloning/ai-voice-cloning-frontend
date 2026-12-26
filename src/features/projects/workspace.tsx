"use client";

import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Studio } from "@/features/studio/studio";
import { announceChange } from "@/lib/announce-change";
import type { Project, Recording, SavedText, VoiceOrder } from "@/lib/models";
import { useLibrary } from "@/lib/use-library";
import { titleOf } from "@/lib/title-of";
import { useSession } from "@/features/session/session";
import { useUnfinished } from "@/lib/unfinished";
import { ProjectsPanel } from "./projects-panel";
import { useExpanded } from "./use-expanded";
import { useTexts } from "./use-texts";

/** The address remembers the project, so that it survives a reload and can be bookmarked. */
const remember = (projectId: string) => window.history.replaceState(null, "", `?project=${projectId}`);

/** What is in the editor. A new text has no identifier yet. */
type Draft = { textId?: string; text: string };

const NEW_TEXT: Draft = { text: "" };

/** Projects with their texts on one side, the studio for the opened text on the other. */
export function Workspace({ projects }: { projects: Project[] }) {
  const library = useLibrary();
  const t = useTranslations("projects");
  const openedId = useSearchParams().get("project");
  const project = projects.find(({ id }) => id === openedId) ?? projects[0];

  const [draft, setDraft] = useState(NEW_TEXT);
  /** Only texts of the opened project can be selected. */
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<unknown>();

  useUnfinished("draft", { textId: draft.textId, text: draft.text, selectedIds }, (kept) => {
    setDraft({ textId: kept.textId, text: kept.text });
    setSelectedIds(kept.selectedIds);
  }, useSession(), project.id);

  const { isExpanded, toggleExpanded } = useExpanded(project.id);
  const { texts, error: loadError } = useTexts(
    projects.filter(({ id }) => search.trim() !== "" || id === project.id || isExpanded(id)),
  );

  const ownTexts = texts[project.id] ?? [];
  const selected = ownTexts.filter(({ id }) => selectedIds.includes(id));
  const stored = ownTexts.find(({ id }) => id === draft.textId);
  const words = draft.text.trim();
  const isUnsaved = words !== "" && words !== stored?.text;

  async function saveDraft() {
    if (!isUnsaved) return;
    const { id } = await library.saveText(project, words, stored?.id);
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
        remember(projectId);
      });
    }
  }

  const merge = () =>
    run(async () => {
      await saveDraft();
      const merged = await library.mergeTexts(project, selected.map(({ id }) => id));
      setSelectedIds([]);
      setDraft({ textId: merged.id, text: merged.text });
    });

  function deleteSelected() {
    if (!window.confirm(t("deleteTextsConfirm", { count: selected.length }))) return;
    void run(async () => {
      for (const { id } of selected) {
        await library.deleteText(project, id);
        if (id === draft.textId) setDraft(NEW_TEXT);
      }
    });
  }

  function deleteText(owner: Project, text: SavedText) {
    if (!window.confirm(t("deleteTextConfirm", { name: titleOf(text) }))) return;
    void run(async () => {
      await library.deleteText(owner, text.id);
      if (text.id === draft.textId) setDraft(NEW_TEXT);
    });
  }

  /** The studio shows the errors of this one. */
  async function voice(order: VoiceOrder) {
    await saveDraft();
    await library.voiceTexts(project, order);
    setSelectedIds([]);
    setDraft(NEW_TEXT);
  }

  /** The words that were just voiced have become a text of the project. */
  function openOrdered({ textId, text }: Recording) {
    // The person may have opened or typed something else meanwhile.
    setDraft((current) => (current.text.trim() === text ? { ...current, textId } : current));
  }

  async function renameProject({ id }: Project, name: string) {
    await library.renameProject(id, name);
    announceChange();
  }

  async function createProject(name: string) {
    await saveDraft();
    const { id } = await library.createProject(name);
    announceChange();
    setDraft(NEW_TEXT);
    setSelectedIds([]);
    remember(id);
  }

  function deleteProject({ id, name }: Project) {
    if (!window.confirm(t("deleteConfirm", { name }))) return;
    void run(async () => {
      await library.deleteProject(id);
      announceChange();
      if (id === project.id) {
        setDraft(NEW_TEXT);
        setSelectedIds([]);
      }
    });
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[17.5rem_minmax(0,1fr)]">
      <Studio
        text={draft.text}
        onTextChange={(text) => setDraft((current) => ({ ...current, text }))}
        project={{
          id: project.id,
          isDefault: project.isDefault,
          // The opened text may have been deleted in another tab.
          textId: stored?.id,
          selected,
          // Until the texts are loaded it is not known whether this one is among them.
          onSave: isUnsaved && texts[project.id] ? () => run(saveDraft) : undefined,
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
          onExpand={toggleExpanded}
          onOpen={open}
          onToggleText={toggleText}
          onRenameText={library.renameText}
          onDeleteText={deleteText}
          onClearSelection={() => setSelectedIds([])}
          onMerge={merge}
          onDeleteSelected={deleteSelected}
          onCreateProject={createProject}
          onRenameProject={renameProject}
          onDeleteProject={deleteProject}
        />
      </Studio>
    </div>
  );
}
