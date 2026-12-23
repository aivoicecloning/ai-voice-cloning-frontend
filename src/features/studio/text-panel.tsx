"use client";

import { useTranslations } from "next-intl";
import { useState, type ChangeEvent } from "react";
import { Dropdown } from "@/components/dropdown";
import { Icon } from "@/components/icons";
import { card } from "@/components/styles";
import { readTextFile } from "@/lib/read-text-file";

type Props = {
  text: string;
  maxLength: number;
  /** Puts the actions into a menu next to the text instead of a button above it. */
  hasMenu: boolean;
  onChange: (text: string) => void;
  /** Missing when there is nothing to save. */
  onSave?: () => void;
};

export function TextPanel({ text, maxLength, hasMenu, onChange, onSave }: Props) {
  const t = useTranslations("studio");
  const tProjects = useTranslations("projects");
  const tNav = useTranslations("nav");
  const [isUnreadable, setIsUnreadable] = useState(false);

  async function openFile({ target }: ChangeEvent<HTMLInputElement>) {
    const file = target.files?.[0];
    if (!file) return;
    const content = await readTextFile(file);
    setIsUnreadable(content === null);
    if (content !== null) onChange(content);
    target.value = "";
  }

  const fileInput = (
    <input
      type="file"
      accept=".txt,.md,text/plain"
      aria-label={t("openFile")}
      onChange={openFile}
      className="sr-only"
    />
  );
  const menuItem =
    "flex min-h-10 w-full items-center gap-2 rounded-lg px-3 text-[15px] transition-colors hover:bg-accent-soft focus-within:outline-2 focus-within:outline-accent";

  return (
    <section aria-label={t("text")} className={`${card} relative flex flex-col p-4 sm:p-5`}>
      {hasMenu ? (
        <Dropdown
          label={tNav("menu")}
          className="absolute! end-0 top-6"
          triggerClassName="flex h-10 w-4 items-center justify-center text-muted transition-colors hover:text-ink sm:w-5"
          panelClassName="end-2 top-10 z-10 mt-0! w-max max-w-[70vw] p-1.5"
          trigger={<Icon name="more" className="size-6 stroke-[3.5]" />}
        >
          <label data-closes className={menuItem}>
            <Icon name="upload" className="size-4" />
            {t("openFile")}
            {fileInput}
          </label>
          {onSave && (
            <button type="button" data-closes onClick={onSave} className={menuItem}>
              <Icon name="save" className="size-4" />
              {tProjects("save")}
            </button>
          )}
        </Dropdown>
      ) : (
        <label
          title={t("openFile")}
          className="ms-auto mb-4 flex size-10 items-center justify-center rounded-xl border border-line transition-colors focus-within:outline-2 focus-within:outline-accent hover:border-accent hover:text-accent"
        >
          <Icon name="upload" />
          {fileInput}
        </label>
      )}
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
