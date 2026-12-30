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
import { NEW_TEXT, useDraft } from "./use-draft";
import { useCollapsed } from "./use-collapsed";
import { useExpanded } from "./use-expanded";
import { useTexts } from "./use-texts";

/** The address remembers the project, so that it survives a reload and can be bookmarked. */
const remember = (projectId: string) => window.history.replaceState(null, "", `?project=${projectId}`);

/**
 * The button of the collapsed panel stands next to the cards, and the cards in the middle of the page: everything moves by
 * half of the button with its gap. In a narrower window there is less room for that. The page is 72rem wide.
 */
const COLLAPSED =
  "lg:grid-cols-[3.5rem_minmax(0,1fr)] lg:-ms-[min(2.25rem,0.75rem+max(0rem,(100vw-73rem)/2))] lg:me-[min(2.25rem,0.75rem+max(0rem,(100vw-73rem)/2))]";

/** Projects with their texts on one side, the studio for the opened text on the other. */
export function Workspace({ projects }: { projects: Project[] }) {
  const library = useLibrary();
  const t = useTranslations("projects");
  const openedId = useSearchParams().get("project");
  const project = projects.find(({ id }) => id === openedId) ?? projects[0];

  const { draft, replace, change, revision, attach } = useDraft(project.id);
  /** Only texts of the opened project can be selected. */
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<unknown>();

  useUnfinished("draft", { textId: draft.textId, text: draft.text, selectedIds }, (kept) => {
    replace({ textId: kept.textId, text: kept.text });
    setSelectedIds(kept.selectedIds);
  }, useSession(), project.id);

  const { isExpanded, toggleExpanded } = useExpanded(project.id);
  const { texts, error: loadError } = useTexts(
    projects.filter(({ id }) => search.trim() !== "" || id === project.id || isExpanded(id)),
  );

  const [isCollapsed, setIsCollapsed] = useCollapsed();
  const problem = error ?? loadError;
  // The panel shows what went wrong, so it opens for that.
  const isPanelCollapsed = isCollapsed && problem === undefined;

  function collapse(isCollapsed: boolean) {
    setError(undefined);
    setIsCollapsed(isCollapsed);
  }

  const ownTexts = texts[project.id] ?? [];
  const selected = ownTexts.filter(({ id }) => selectedIds.includes(id));
  const stored = ownTexts.find(({ id }) => id === draft.textId);
  const words = draft.text.trim();
  const isUnsaved = words !== "" && words !== stored?.text;

  async function saveDraft() {
    if (!isUnsaved) return true;
    const current = revision();
    const { id } = await library.saveText(project, words, stored?.id);
    // The person may have typed more meanwhile.
    attach(id);
    return current();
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
      if (!await saveDraft()) return;
      replace(text ? { textId: text.id, text: text.text } : NEW_TEXT);
      if (projectId === project.id) return;
      setSelectedIds([]);
      remember(projectId);
    });

  function toggleText(projectId: string, id: string) {
    if (projectId === project.id) {
      setSelectedIds((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]));
    } else {
      void run(async () => {
        if (!await saveDraft()) return;
        replace(NEW_TEXT);
        setSelectedIds([id]);
        remember(projectId);
      });
    }
  }

  const merge = () =>
    run(async () => {
      if (!await saveDraft()) return;
      const current = revision();
      const merged = await library.mergeTexts(project, selected.map(({ id }) => id));
      setSelectedIds([]);
      if (current()) replace({ textId: merged.id, text: merged.text });
    });

  function deleteSelected() {
    if (!window.confirm(t("deleteTextsConfirm", { count: selected.length }))) return;
    void run(async () => {
      for (const { id } of selected) {
        await library.deleteText(project, id);
        if (id === draft.textId) replace(NEW_TEXT);
      }
    });
  }

  function deleteText(owner: Project, text: SavedText) {
    if (!window.confirm(t("deleteTextConfirm", { name: titleOf(text) }))) return;
    void run(async () => {
      await library.deleteText(owner, text.id);
      if (text.id === draft.textId) replace(NEW_TEXT);
    });
  }

  /** The studio shows the errors of this one. */
  async function voice(order: VoiceOrder) {
    if (!await saveDraft()) return;
    const current = revision();
    await library.voiceTexts(project, order);
    setSelectedIds([]);
    if (current()) replace(NEW_TEXT);
  }

  /** The words that were just voiced have become a text of the project. */
  function openOrdered({ textId, text }: Recording) {
    // The person may have opened or typed something else meanwhile.
    attach(textId, text);
  }

  async function renameProject({ id }: Project, name: string) {
    await library.renameProject(id, name);
    announceChange();
  }

  async function createProject(name: string) {
    if (!await saveDraft()) return;
    const current = revision();
    const { id } = await library.createProject(name);
    announceChange();
    if (!current()) return;
    replace(NEW_TEXT);
    setSelectedIds([]);
    remember(id);
  }

  function deleteProject({ id, name }: Project) {
    if (!window.confirm(t("deleteConfirm", { name }))) return;
    void run(async () => {
      await library.deleteProject(id);
      announceChange();
      if (id === project.id) {
        replace(NEW_TEXT);
        setSelectedIds([]);
      }
    });
  }

  return (
    <div className={`grid grid-cols-[minmax(0,1fr)] gap-4 ${isPanelCollapsed ? COLLAPSED : "lg:grid-cols-[17.5rem_minmax(0,1fr)]"}`}>
      <Studio
        text={draft.text}
        isTextWide={isPanelCollapsed}
        onTextChange={change}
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
          error={problem}
          isBusy={isBusy}
          isCollapsed={isPanelCollapsed}
          onCollapse={collapse}
          isExpanded={isExpanded}
          onSearch={setSearch}
          onExpand={toggleExpanded}
          onOpen={open}
          onToggleText={toggleText}
          onRenameText={library.renameText}
          onDeleteText={deleteText}
          selection={{ clear: () => setSelectedIds([]), merge, remove: deleteSelected }}
          onCreateProject={createProject}
          onRenameProject={renameProject}
          onDeleteProject={deleteProject}
        />
      </Studio>
    </div>
  );
}
