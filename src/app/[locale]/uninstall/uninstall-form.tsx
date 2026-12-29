"use client";

import { useLocale } from "next-intl";
import { useState, type FormEvent, type ReactNode } from "react";
import { field, primaryButton, secondaryButton } from "@/components/styles";
import { useUninstallFeedbackSender } from "@/lib/client-services";
import { useErrorText } from "@/lib/use-error-text";

type Props = {
  texts: { question: string; placeholder: string; send: string; clear: string };
  /** Shown after the answer has been saved. */
  children: ReactNode;
};

export function UninstallForm({ texts, children }: Props) {
  const api = useUninstallFeedbackSender();
  const locale = useLocale();
  const errorText = useErrorText();
  const [state, setState] = useState<"open" | "sending" | "sent">("open");
  const [error, setError] = useState<unknown>();

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = String(new FormData(event.currentTarget).get("text")).trim();
    if (!text || state !== "open") return;
    setState("sending");
    setError(undefined);
    try {
      await api.sendUninstallFeedback(text, locale);
      setState("sent");
    } catch (reason) {
      setError(reason);
      setState("open");
    }
  }

  if (state === "sent") return <div role="status">{children}</div>;
  return (
    <form onSubmit={(event) => void send(event)} className="grid gap-4">
      <label className="grid gap-2 font-medium">
        <span>
          {texts.question} <span aria-hidden className="text-record">*</span>
        </span>
        <textarea
          name="text"
          required
          rows={5}
          maxLength={2000}
          dir="auto"
          placeholder={texts.placeholder}
          className={`${field} py-2 font-normal`}
        />
      </label>
      {error !== undefined && (
        <p role="alert" className="text-record">
          {errorText(error)}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={state === "sending"} className={primaryButton}>
          {texts.send}
        </button>
        <button type="reset" className={secondaryButton}>
          {texts.clear}
        </button>
      </div>
    </form>
  );
}
