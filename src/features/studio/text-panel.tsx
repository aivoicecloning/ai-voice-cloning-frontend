"use client";

import { useTranslations } from "next-intl";
import { useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import { CardMenu, CardMenuUpload } from "@/components/card-menu";
import { card, primaryButton } from "@/components/styles";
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
  const isTooLong = text.length > maxLength;

  /** The field works before the scripts are loaded. What was typed by then would be replaced by the empty text. */
  const textarea = useRef<HTMLTextAreaElement>(null);
  const takeTyped = useEffectEvent(() => {
    const typed = textarea.current!.value;
    if (typed && !text) onChange(typed);
  });
  useLayoutEffect(() => takeTyped(), []);

  async function openFile(file: File) {
    const content = await readTextFile(file);
    setIsUnreadable(content === null);
    if (content !== null) onChange(content);
  }

  return (
    <section aria-label={t("text")} className={`${card} relative flex flex-col p-4 sm:p-5`}>
      <CardMenu className="absolute! end-0 top-6">
        <CardMenuUpload label={t("openFile")} accept=".txt,.md,text/plain" onChoose={openFile} />
      </CardMenu>
      <textarea
        ref={textarea}
        dir={text ? "auto" : undefined}
        aria-label={t("text")}
        aria-describedby="text-counter"
        value={text}
        onChange={(event) => onChange(event.target.value)}
        placeholder={t("textPlaceholder")}
        className="min-h-56 flex-1 resize-none rounded-2xl border border-line bg-transparent p-4 text-lg leading-relaxed outline-none transition-colors placeholder:text-muted hover:border-muted focus:border-accent"
      />
      {/* As tall as the button and as two lines of the counter, so that nothing moves when it appears. */}
      <div className="mt-2 flex min-h-8 items-center justify-end gap-4">
        <p id="text-counter" className={`text-end text-sm/4 tabular-nums ${isTooLong ? "text-record" : "text-muted"}`}>
          {isUnreadable ? t("fileUnreadable") : t("counter", { count: text.length, max: maxLength })}
        </p>
        {onSave && (
          <button
            type="button"
            onClick={onSave}
            disabled={isTooLong}
            className={`${primaryButton} min-h-8! shrink-0 rounded-full! px-4! text-sm`}
          >
            {tProjects("save")}
          </button>
        )}
      </div>
    </section>
  );
}
