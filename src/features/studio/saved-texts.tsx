"use client";

import { useTranslations } from "next-intl";
import { useCallback, useState } from "react";
import { Icon } from "@/components/icons";
import { field, iconButton, primaryButton, secondaryButton } from "@/components/styles";
import { api } from "@/lib/api";
import { useLoad, useReloadOnReturn } from "@/lib/use-load";
import { StudioError } from "./studio-error";

type Props = {
  projectId: string;
  /** How to voice the texts. The voice is missing until the person chooses one. */
  settings: { voiceId: string | undefined; language: string | null; allowExternal: boolean };
  onVoiced: () => Promise<unknown>;
};

/** Texts that wait in the project until the person voices them. Takes no space when there are none. */
export function SavedTexts({ projectId, settings: { voiceId, language, allowExternal }, onVoiced }: Props) {
  const t = useTranslations("projects");
  const tStudio = useTranslations("studio");
  const { data: texts = [], reload } = useLoad(useCallback(() => api.getSavedTexts(projectId), [projectId]));
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [edited, setEdited] = useState<{ id: string; text: string }>();
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<unknown>();
  useReloadOnReturn(reload);

  if (texts.length === 0) return null;

  // A selected text may have been deleted or voiced in another tab.
  const selected = texts.filter(({ id }) => selectedIds.includes(id));
  const chosen = selected.length > 0 ? selected : texts;
  const chosenIds = chosen.map(({ id }) => id);
  const cost = chosen.reduce((sum, { text }) => sum + text.length, 0);
  // While a text is being edited, the server still has the old one.
  const isLocked = isBusy || texts.some(({ id }) => id === edited?.id);

  async function run(action: () => Promise<unknown>) {
    setError(undefined);
    setIsBusy(true);
    try {
      await action();
    } catch (reason) {
      setError(reason);
    }
    await reload();
    setIsBusy(false);
  }

  const toggle = (id: string) =>
    setSelectedIds((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]));

  const save = ({ id, text }: { id: string; text: string }) =>
    run(async () => {
      await api.changeSavedText(projectId, id, text);
      setEdited(undefined);
    });

  const merge = () =>
    run(async () => {
      await api.mergeSavedTexts(projectId, chosenIds);
      setSelectedIds([]);
    });

  const voice = (voiceId: string) =>
    run(async () => {
      try {
        await api.voiceSavedTexts(projectId, { textIds: chosenIds, voiceId, language, allowExternal });
        setSelectedIds([]);
      } finally {
        // Some of the texts could have been voiced before the failure.
        await onVoiced();
      }
    });

  return (
    <section aria-labelledby="saved-texts-title" className="mt-10">
      <h2 id="saved-texts-title" className="text-lg font-semibold">
        {t("texts")}
      </h2>
      <ul className="mt-2 divide-y divide-line border-y border-line">
        {texts.map((saved) =>
          saved.id === edited?.id ? (
            <li key={saved.id} className="grid gap-3 py-4">
              <textarea
                dir="auto"
                autoFocus
                aria-label={t("edit")}
                value={edited.text}
                onChange={(event) => setEdited({ id: saved.id, text: event.target.value })}
                className={`${field} field-sizing-content max-h-96 min-h-28 resize-none py-2.5 leading-relaxed`}
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => save(edited)}
                  disabled={isBusy || edited.text.trim() === ""}
                  className={primaryButton}
                >
                  {t("save")}
                </button>
                <button type="button" onClick={() => setEdited(undefined)} className={secondaryButton}>
                  {t("cancel")}
                </button>
              </div>
            </li>
          ) : (
            <li key={saved.id} className="flex items-start gap-2 py-3">
              <label className="flex min-w-0 flex-1 gap-3 py-2">
                {texts.length > 1 && (
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(saved.id)}
                    onChange={() => toggle(saved.id)}
                    className="mt-1 size-4 shrink-0 accent-accent"
                  />
                )}
                <span dir="auto" className="line-clamp-3 min-w-0 flex-1 whitespace-pre-line wrap-anywhere">
                  {saved.text}
                </span>
              </label>
              <div className="flex shrink-0">
                <button
                  type="button"
                  onClick={() => setEdited({ id: saved.id, text: saved.text })}
                  disabled={isLocked}
                  aria-label={t("edit")}
                  title={t("edit")}
                  className={`${iconButton} disabled:opacity-50`}
                >
                  <Icon name="edit" />
                </button>
                <button
                  type="button"
                  onClick={() => run(() => api.deleteSavedText(projectId, saved.id))}
                  disabled={isBusy}
                  aria-label={t("deleteText")}
                  title={t("deleteText")}
                  className={`${iconButton} disabled:opacity-50`}
                >
                  <Icon name="trash" />
                </button>
              </div>
            </li>
          ),
        )}
      </ul>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => voiceId && voice(voiceId)}
          disabled={isLocked || !voiceId}
          className={primaryButton}
        >
          {selected.length > 0
            ? t("voiceSelected", { count: selected.length })
            : texts.length > 1
              ? t("voiceAll")
              : tStudio("generate")}
        </button>
        {selected.length > 1 && (
          <button type="button" onClick={merge} disabled={isLocked} className={secondaryButton}>
            {t("merge")}
          </button>
        )}
        <p className="text-[15px] text-muted tabular-nums" aria-live="polite">
          {voiceId ? tStudio("cost", { tokens: cost }) : tStudio("chooseVoice")}
        </p>
      </div>
      {error !== undefined && <StudioError error={error} className="mt-3" />}
    </section>
  );
}
