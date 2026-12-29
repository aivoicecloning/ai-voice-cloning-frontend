"use client";

import { useQuery } from "@tanstack/react-query";
import { useFormatter, useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { Dialog } from "@/components/dialog";
import { field, primaryButton, secondaryButton } from "@/components/styles";
import { usePaywall } from "@/features/pricing/paywall-provider";
import { useSession } from "@/features/session/session";
import { StudioError } from "@/features/studio/studio-error";
import { useKeysApi } from "@/lib/client-services";
import type { ApiKey, IssuedKey } from "@/lib/models";
import { OWN } from "@/lib/queries";
import { useErrorText } from "@/lib/use-error-text";
import { keyRequest, type KeyDraft } from "./key-request";

const EMPTY_DRAFT: KeyDraft = {
  name: "",
  canCreate: false,
  canReadLibrary: false,
  canManage: false,
  tokenLimit: "",
  webhookUrl: "",
};

const checkbox = "size-4 shrink-0 accent-accent";
const badge = "rounded-full bg-accent-soft px-2.5 py-1 text-xs font-medium";

function CopyButton({
  text,
  copyLabel,
  copiedLabel,
  copied,
  onCopy,
}: {
  text: string;
  copyLabel: string;
  copiedLabel: string;
  copied: boolean;
  onCopy: () => void;
}) {
  const [failed, setFailed] = useState(false);
  const errorText = useErrorText();
  return (
    <>
      <button
        type="button"
        className={secondaryButton}
        onClick={async () => {
          setFailed(false);
          try {
            await navigator.clipboard.writeText(text);
            onCopy();
          } catch {
            setFailed(true);
          }
        }}
      >
        {copied ? copiedLabel : copyLabel}
      </button>
      {failed && <span role="alert">{errorText("unknown")}</span>}
    </>
  );
}

function PlanNeeded() {
  const t = useTranslations("account");
  const errors = useTranslations("errors");
  const openPaywall = usePaywall();
  return (
    <div className="grid max-w-3xl justify-items-start gap-4 rounded-2xl border border-line bg-surface p-5">
      <p>{errors("api_plan_required")}</p>
      <button type="button" onClick={() => openPaywall()} className={primaryButton}>
        {t("buy")}
      </button>
    </div>
  );
}

/** Keys for scripts and MCP clients. They are never a second way into the browser account itself. */
export function ApiKeys() {
  const api = useKeysApi();
  const t = useTranslations("portal");
  const format = useFormatter();
  const { session } = useSession();
  const errorText = useErrorText();
  const keys = useQuery({ queryKey: [...OWN, "api-keys"], queryFn: ({ signal }) => api.listKeys(signal), staleTime: 0, refetchOnWindowFocus: true });
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [isIssuing, setIsIssuing] = useState(false);
  const [error, setError] = useState<unknown>();
  const [issued, setIssued] = useState<IssuedKey>();
  const [copied, setCopied] = useState<string>();

  async function issue(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isIssuing) return;
    setIsIssuing(true);
    setError(undefined);
    try {
      const result = await api.issueKey(keyRequest(draft));
      setCopied(undefined);
      setIssued(result);
      setDraft(EMPTY_DRAFT);
      await keys.refetch();
    } catch (reason) {
      setError(reason);
    } finally {
      setIsIssuing(false);
    }
  }

  function revoke(key: ApiKey) {
    if (!confirm(t("revokeConfirm"))) return;
    void api
      .revokeKey(key.id)
      .then(() => keys.refetch())
      .catch((reason) => setError(reason));
  }

  function scopeBadges(key: ApiKey) {
    const scopes = [
      key.canCreate ? t("createScope") : null,
      key.canReadLibrary ? t("libraryScope") : null,
      key.canManage ? t("manageScope") : null,
    ].filter((scope) => scope !== null);
    return scopes.length > 0 ? scopes : [t("readonly")];
  }

  return (
    <section className="grid content-start gap-6">
      <div>
        <h1 className="text-3xl font-semibold">{t("keys")}</h1>
        <p className="mt-2 max-w-2xl text-muted">{t("developers")}</p>
      </div>

      {session?.apiIncluded === false ? (
        <PlanNeeded />
      ) : (
        <form onSubmit={(event) => void issue(event)} className="grid max-w-3xl gap-5 rounded-2xl border border-line bg-surface p-5">
          <label className="grid gap-2">
            <span className="font-medium">{t("keyName")}</span>
            <input
              value={draft.name}
              onChange={(event) => setDraft({ ...draft, name: event.target.value })}
              required
              maxLength={60}
              className={field}
            />
          </label>

          <fieldset className="grid gap-3">
            <legend className="font-medium">{t("permissions")}</legend>
            <label className="flex items-start gap-3 text-sm">
              <input type="checkbox" checked disabled readOnly className={checkbox} />
              <span>{t("readonly")}</span>
            </label>
            <label className="flex items-start gap-3 text-sm">
              <input
                type="checkbox"
                checked={draft.canCreate}
                onChange={(event) => setDraft({ ...draft, canCreate: event.target.checked })}
                className={checkbox}
              />
              <span>{t("createScope")}</span>
            </label>
            <label className="flex items-start gap-3 text-sm">
              <input
                type="checkbox"
                checked={draft.canReadLibrary || draft.canManage}
                disabled={draft.canManage}
                onChange={(event) => setDraft({ ...draft, canReadLibrary: event.target.checked })}
                className={checkbox}
              />
              <span>{t("libraryScope")}</span>
            </label>
            <label className="flex items-start gap-3 text-sm">
              <input
                type="checkbox"
                checked={draft.canManage}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    canManage: event.target.checked,
                    canReadLibrary: event.target.checked ? true : draft.canReadLibrary,
                  })
                }
                className={checkbox}
              />
              <span>{t("manageScope")}</span>
            </label>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2">
              <span className="font-medium">{t("tokenLimit")}</span>
              <input
                type="number"
                min={1}
                step={1}
                inputMode="numeric"
                value={draft.tokenLimit}
                disabled={!draft.canCreate}
                onChange={(event) => setDraft({ ...draft, tokenLimit: event.target.value })}
                placeholder={t("unlimited")}
                className={field}
              />
            </label>
            <label className="grid gap-2">
              <span className="font-medium">{t("webhookUrl")}</span>
              <input
                type="url"
                value={draft.webhookUrl}
                disabled={!draft.canCreate}
                onChange={(event) => setDraft({ ...draft, webhookUrl: event.target.value })}
                placeholder="https://example.com/hooks/voice"
                dir="ltr"
                className={field}
              />
            </label>
          </div>
          <p className="-mt-3 text-sm text-muted">{t("webhookHelp")}</p>

          {error !== undefined && <StudioError error={error} className="text-sm" />}
          <div>
            <button type="submit" disabled={isIssuing} className={primaryButton}>
              {isIssuing ? t("issuing") : t("issue")}
            </button>
          </div>
        </form>
      )}

      <ul className="grid max-w-4xl gap-3">
        {keys.data?.map((key) => {
          const used = Math.max(0, key.tokensSpent - key.tokensRefunded);
          return (
            <li key={key.id} className="rounded-2xl border border-line bg-surface p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold wrap-anywhere">{key.name}</p>
                  <p className="mt-1 text-sm text-muted">
                    <bdi className="font-mono">{key.prefix}…</bdi> · {format.dateTime(new Date(key.createdAt))}
                  </p>
                </div>
                <button type="button" onClick={() => revoke(key)} className={secondaryButton}>
                  {t("revoke")}
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {scopeBadges(key).map((scope) => (
                  <span key={scope} className={badge}>
                    {scope}
                  </span>
                ))}
              </div>
              <div className="mt-3 grid gap-1 text-sm text-muted">
                <p>
                  {key.tokenLimit === null
                    ? t("usageUnlimited", { used: used, orders: key.orders })
                    : t("usageLimited", { used: used, limit: key.tokenLimit, orders: key.orders })}
                  {key.tokensRefunded > 0 && ` · ${t("refunded", { count: key.tokensRefunded })}`}
                </p>
                <p>
                  {key.lastUsedAt
                    ? t("lastUsed", {
                        date: format.dateTime(new Date(key.lastUsedAt), { dateStyle: "medium", timeStyle: "short" }),
                      })
                    : t("neverUsed")}
                </p>
                {key.webhookUrl && (
                  <p className="break-all">
                    {t("webhook")}: <bdi className="font-mono text-xs">{key.webhookUrl}</bdi>
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {issued && (
        <Dialog title={t("saveKey")} className="w-[min(92vw,36rem)]" onClose={() => setIssued(undefined)}>
          <div className="mt-5 grid gap-4">
            <div>
              <p className="text-sm font-medium text-muted">API key</p>
              <code dir="ltr" className="mt-1 block rounded-xl bg-accent-soft p-3 break-all">
                {issued.secret}
              </code>
              <div className="mt-2">
                <CopyButton
                  text={issued.secret}
                  copyLabel={t("copy")}
                  copiedLabel={t("copied")}
                  copied={copied === "key"}
                  onCopy={() => setCopied("key")}
                />
              </div>
            </div>
            {issued.webhookSecret && (
              <div>
                <p className="text-sm font-medium text-muted">{t("webhookSecret")}</p>
                <code dir="ltr" className="mt-1 block rounded-xl bg-accent-soft p-3 break-all">
                  {issued.webhookSecret}
                </code>
                <div className="mt-2">
                  <CopyButton
                    text={issued.webhookSecret}
                    copyLabel={t("copy")}
                    copiedLabel={t("copied")}
                    copied={copied === "webhook"}
                    onCopy={() => setCopied("webhook")}
                  />
                </div>
              </div>
            )}
            <p className="text-sm text-muted">{t("saveKeyHelp")}</p>
          </div>
        </Dialog>
      )}
    </section>
  );
}
