"use client";

import { useTranslations } from "next-intl";
import { useState, type ChangeEvent } from "react";
import { Icon } from "@/components/icons";
import { card, secondaryButton } from "@/components/styles";
import { readTextFile } from "@/lib/read-text-file";

type Props = {
  text: string;
  maxLength: number;
  onChange: (text: string) => void;
  /** Missing when there is nothing to save. */
  onSave?: () => void;
};

export function TextPanel({ text, maxLength, onChange, onSave }: Props) {
  const t = useTranslations("studio");
  const tProjects = useTranslations("projects");
  const [isUnreadable, setIsUnreadable] = useState(false);

  async function openFile({ target }: ChangeEvent<HTMLInputElement>) {
    const file = target.files?.[0];
    if (!file) return;
    const content = await readTextFile(file);
    setIsUnreadable(content === null);
    if (content !== null) onChange(content);
    target.value = "";
  }

  return (
    <section aria-label={t("text")} className={`${card} flex flex-col p-4 sm:p-5`}>
      <div className="mb-4 flex justify-end gap-2">
        {onSave && (
          <button type="button" onClick={onSave} className={`${secondaryButton} min-h-10 px-4`}>
            {tProjects("save")}
          </button>
        )}
        <label
          title={t("openFile")}
          className="flex size-10 items-center justify-center rounded-xl border border-line transition-colors focus-within:outline-2 focus-within:outline-accent hover:border-accent hover:text-accent"
        >
          <Icon name="upload" />
          <input
            type="file"
            accept=".txt,.md,text/plain"
            aria-label={t("openFile")}
            onChange={openFile}
            className="sr-only"
          />
        </label>
      </div>
      <textarea
        dir={text ? "auto" : undefined}
        aria-label={t("text")}
        aria-describedby="text-counter"
        value={text}
        onChange={(event) => onChange(event.target.value)}
        placeholder={t("textPlaceholder")}
        className="min-h-56 flex-1 resize-none rounded-2xl border border-line bg-transparent p-4 text-lg leading-relaxed outline-none transition-colors placeholder:text-muted hover:border-muted focus:border-accent"
      />
      <p
        id="text-counter"
        className={`mt-3 text-end text-sm tabular-nums ${text.length > maxLength ? "text-record" : "text-muted"}`}
      >
        {isUnreadable ? t("fileUnreadable") : t("counter", { count: text.length, max: maxLength })}
      </p>
    </section>
  );
}
