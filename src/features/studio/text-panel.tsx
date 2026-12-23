"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { CardMenu, CardMenuAction, CardMenuUpload } from "@/components/card-menu";
import { card } from "@/components/styles";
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

  async function openFile(file: File) {
    const content = await readTextFile(file);
    setIsUnreadable(content === null);
    if (content !== null) onChange(content);
  }

  return (
    <section aria-label={t("text")} className={`${card} relative flex flex-col p-4 sm:p-5`}>
      <CardMenu className="absolute! end-0 top-6">
        <CardMenuUpload label={t("openFile")} accept=".txt,.md,text/plain" onChoose={openFile} />
        {onSave && <CardMenuAction icon="save" label={tProjects("save")} onClick={onSave} />}
      </CardMenu>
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
