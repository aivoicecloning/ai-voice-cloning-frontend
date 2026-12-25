"use client";

import { useQuery } from "@tanstack/react-query";
import { useFormatter, useTranslations } from "next-intl";
import { useRef, useState, type FormEvent } from "react";
import { Dialog } from "@/components/dialog";
import { card, field, primaryButton, secondaryButton } from "@/components/styles";
import { Link } from "@/i18n/navigation";
import { api, type ApiKey } from "@/lib/api";
import { OWN } from "@/lib/queries";
import { useErrorText } from "@/lib/use-error-text";

function Secret({ value, onClose }: { value: string; onClose: () => void }) {
  const t = useTranslations("portal");
  const [copied, setCopied] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);

  async function copy() {
    input.current?.select();
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      // The selected key can still be copied manually when clipboard permission is denied.
      input.current?.focus();
    }
  }

  return (
    <Dialog title={t("keys")} className="w-[min(30rem,94vw)]" onClose={onClose}>
      <label className="my-5 grid gap-3">
        {t("saveKey")}
        <textarea
          readOnly dir="ltr" autoComplete="off" spellCheck={false} ref={input} value={value}
          className={`${field} min-h-28 resize-none break-all py-3 font-mono text-sm`}
          onFocus={(event) => event.currentTarget.select()}
        />
      </label>
      <button type="button" className={primaryButton} onClick={() => void copy()}>
        {t(copied ? "copied" : "copy")}
      </button>
    </Dialog>
  );
}

export function ApiKeys() {
  const t = useTranslations("portal");
  const studio = useTranslations("studio");
  const format = useFormatter();
  const errorText = useErrorText();
  const keys = useQuery({ queryKey: [...OWN, "api-keys"], queryFn: api.listKeys, staleTime: 0, refetchOnWindowFocus: true });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>();
  const [secret, setSecret] = useState("");
  const [name, setName] = useState("");
  const [canCreate, setCanCreate] = useState(false);

  async function change(action: () => Promise<unknown>) {
    setError(undefined);
    setBusy(true);
    try {
      await action();
      await keys.refetch();
    } catch (reason) {
      setError(reason);
    } finally {
      setBusy(false);
    }
  }

  function issue(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || busy) return;
    void change(async () => {
      // Keep the full key out of the query and mutation caches.
      const result = await api.issueKey(name.trim(), canCreate);
      setSecret(result.secret);
      setName("");
      setCanCreate(false);
    });
  }

  function revoke(key: ApiKey) {
    if (window.confirm(`${t("revokeConfirm")}\n${key.name} · ${key.prefix}…`)) {
      void change(() => api.revokeKey(key.id));
    }
  }

  return (
    <div className="grid min-w-0 gap-6">
      <header>
        <h1 className="text-3xl font-semibold">{t("keys")} · MCP</h1>
        <p className="mt-3 text-muted">{t("developers")}</p>
        <Link href="/developers" className="mt-2 inline-block text-accent underline underline-offset-4">
          {t("connect")}
        </Link>
      </header>

      <form className={`${card} grid gap-4 p-5`} onSubmit={issue}>
        <label className="grid gap-2 font-medium">
          {t("keyName")}
          <input
            className={field} value={name} onChange={(event) => setName(event.target.value)}
            maxLength={60} required autoComplete="off" placeholder="MCP"
          />
        </label>
        <label className="flex items-start gap-2.5 text-[15px]">
          <input
            type="checkbox" className="mt-1 size-4 shrink-0 accent-accent"
            checked={canCreate} onChange={(event) => setCanCreate(event.target.checked)}
          />
          {t("allowCreate")}
        </label>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button type="submit" className={primaryButton}
            disabled={!name.trim() || busy || !keys.data || keys.data.length >= 10}>
            {t("issue")}
          </button>
          {keys.data && <span className="text-sm text-muted">{t("keys")} · {keys.data.length} / 10</span>}
        </div>
      </form>

      {!!(error || keys.error) && (
        <div role="alert" className="text-danger">
          {errorText(error || keys.error)}{" "}
          {keys.error && <button type="button" onClick={() => void keys.refetch()}>{studio("retry")}</button>}
        </div>
      )}
      {!!keys.data?.length && (
        <ul className={`${card} divide-y divide-line`}>
          {keys.data.map((key) => (
            <li key={key.id} className="flex flex-wrap items-center justify-between gap-4 p-5">
              <div className="min-w-0 flex-1 basis-52">
                <p className="font-semibold wrap-anywhere">{key.name}</p>
                <p className="mt-1 text-sm text-muted">
                  <bdi className="font-mono">{key.prefix}…</bdi> · {format.dateTime(new Date(key.createdAt))}
                </p>
                <p className="mt-1 text-sm">{t(key.canCreate ? "allowCreate" : "readonly")}</p>
              </div>
              <button type="button" className={`${secondaryButton} text-danger`} disabled={busy} onClick={() => revoke(key)}>
                {t("revoke")}
              </button>
            </li>
          ))}
        </ul>
      )}
      {secret && <Secret value={secret} onClose={() => setSecret("")} />}
    </div>
  );
}
