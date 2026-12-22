"use client";

import { useTranslations } from "next-intl";
import { useState, type ChangeEvent } from "react";
import { Icon } from "@/components/icons";
import { card } from "@/components/styles";
import { readTextFile } from "@/lib/read-text-file";

type Props = { text: string; maxLength: number; onChange: (text: string) => void };

export function TextPanel({ text, maxLength, onChange }: Props) {
  const t = useTranslations("studio");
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
    <section aria-labelledby="text-title" className={`${card} flex flex-col p-4 sm:p-5`}>
      <div className="mb-4 flex h-10 items-center justify-between gap-3">
        <h2 id="text-title" className="text-lg font-semibold">
          {t("text")}
        </h2>
        <label className="flex h-10 items-center gap-2 rounded-xl border border-line px-3 text-[15px] transition-colors focus-within:outline-2 focus-within:outline-accent hover:border-accent">
          <Icon name="upload" className="size-4" />
          {t("openFile")}
          <input type="file" accept=".txt,.md,text/plain" onChange={openFile} className="sr-only" />
        </label>
      </div>
      <textarea
        dir={text ? "auto" : undefined}
        aria-labelledby="text-title"
        aria-describedby="text-counter"
        value={text}
        onChange={(event) => onChange(event.target.value)}
        placeholder={t("textPlaceholder")}
        className="min-h-56 flex-1 resize-none bg-transparent text-lg leading-relaxed outline-none placeholder:text-muted"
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
