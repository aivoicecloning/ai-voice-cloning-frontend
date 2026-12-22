"use client";

import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { card, field, primaryButton, secondaryButton } from "@/components/styles";
import { useTrack } from "@/features/analytics/track";
import { useSession } from "@/features/session/session";
import { Link } from "@/i18n/navigation";
import { api, ApiError, type Voice } from "@/lib/api";
import { FREE_LIMITS } from "@/lib/site";
import { useErrorText } from "@/lib/use-error-text";
import { useLanguageNames } from "@/lib/use-language-names";
import { useLoad } from "@/lib/use-load";
import { RecordingItem } from "./recording-item";
import { TextPanel } from "./text-panel";
import { useRecordings } from "./use-recordings";
import { VoicePicker } from "./voice-picker";

const NewVoiceDialog = dynamic(() => import("./new-voice-dialog").then((module) => module.NewVoiceDialog));

export function Studio() {
  const t = useTranslations("studio");
  const tAccount = useTranslations("account");
  const errorText = useErrorText();
  const track = useTrack();
  const { nameOf, sort } = useLanguageNames();
  const { session, ensure, refresh } = useSession();

  const voices = useLoad(api.getVoices);
  const languages = useLoad(api.getLanguages);
  const refreshQuietly = useCallback(() => void refresh().catch(() => {}), [refresh]);
  const { recordings, hasMore, showMore, reload: reloadRecordings } = useRecordings(refreshQuietly);

  const recordingsSection = useRef<HTMLElement>(null);
  const [voiceId, setVoiceId] = useState<string>();
  const [text, setText] = useState("");
  const [language, setLanguage] = useState("");
  const [allowExternal, setAllowExternal] = useState(false);
  const [isAddingVoice, setIsAddingVoice] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<unknown>();

  // Another account has other voices and recordings.
  const account = session?.email;
  const { reload: reloadVoices } = voices;
  useEffect(() => {
    if (account === undefined) return;
    void reloadVoices();
    void reloadRecordings();
  }, [account, reloadVoices, reloadRecordings]);

  const maxLength = session?.maxCharacters ?? FREE_LIMITS.guestCharacters;
  const cost = text.trim().length;
  const canGenerate = voiceId !== undefined && cost > 0 && text.length <= maxLength && !isSending;

  async function attempt(action: () => Promise<unknown>) {
    setError(undefined);
    try {
      await action();
    } catch (reason) {
      setError(reason);
    }
  }

  async function generate() {
    setIsSending(true);
    await attempt(async () => {
      await ensure();
      await api.createRecording({ voiceId: voiceId!, text, language: language || null, allowExternal });
      track("speech_created");
      await Promise.all([reloadRecordings(), refresh()]);
      // The new recording appears below the edge of most screens.
      recordingsSection.current?.scrollIntoView({ block: "nearest" });
    });
    setIsSending(false);
  }

  function addVoice(voice: Voice) {
    setIsAddingVoice(false);
    setVoiceId(voice.id);
    void reloadVoices();
  }

  function deleteVoice(voice: Voice) {
    if (!window.confirm(t("deleteVoiceConfirm", { name: voice.name }))) return;
    void attempt(async () => {
      await api.deleteVoice(voice.id);
      if (voice.id === voiceId) setVoiceId(undefined);
      await reloadVoices();
    });
  }

  function deleteRecording(id: string) {
    if (!window.confirm(t("deleteRecordingConfirm"))) return;
    void attempt(async () => {
      await api.deleteRecording(id);
      await reloadRecordings();
    });
  }

  return (
    <>
      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <VoicePicker
          voices={voices.data}
          hasFailed={voices.error !== undefined}
          selectedId={voiceId}
          onSelect={setVoiceId}
          onAdd={() => setIsAddingVoice(true)}
          onDelete={deleteVoice}
          onRetry={reloadVoices}
        />
        <TextPanel text={text} maxLength={maxLength} onChange={setText} />
      </div>

      <div className={`${card} mt-4 grid gap-4 p-4 sm:p-5 lg:grid-cols-[15rem_1fr_auto] lg:items-center lg:gap-6`}>
        <label className="grid gap-1 text-sm text-muted">
          {t("speakIn")}
          <select
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
            className={`${field} text-base text-ink`}
          >
            <option value="">{t("originalLanguage")}</option>
            {sort(languages.data ?? []).map((code) => (
              <option key={code} value={code}>
                {nameOf(code)}
              </option>
            ))}
          </select>
        </label>
        <div className="grid gap-2 text-[15px]">
          <p className="tabular-nums" aria-live="polite">
            {voiceId ? t("cost", { tokens: cost }) : t("chooseVoice")}
            {session && <span className="text-muted">, {t("balance", { tokens: session.balance })}</span>}
            {language && <span className="block text-muted">{t("translateHint")}</span>}
          </p>
          <label className="flex gap-2 text-muted">
            <input
              type="checkbox"
              checked={allowExternal}
              onChange={(event) => setAllowExternal(event.target.checked)}
              className="mt-1 size-4 shrink-0 accent-accent"
            />
            {t("allowExternal")}
          </label>
        </div>
        <button type="button" onClick={generate} disabled={!canGenerate} className={`${primaryButton} min-h-13 px-8 text-lg`}>
          {isSending ? t("generating") : t("generate")}
        </button>
        {error !== undefined && (
          <p role="alert" className="text-record lg:col-span-3">
            {errorText(error)}{" "}
            {error instanceof ApiError && error.code === "insufficient_tokens" && (
              <Link href="/pricing" className="underline">
                {tAccount("buy")}
              </Link>
            )}
          </p>
        )}
      </div>

      <section ref={recordingsSection} aria-labelledby="recordings-title" className="mt-10">
        <h2 id="recordings-title" className="text-lg font-semibold">
          {t("recordings")}
        </h2>
        {recordings.length === 0 ? (
          <p className="mt-2 text-muted">{t("recordingsEmpty")}</p>
        ) : (
          <ul className="mt-2 divide-y divide-line border-y border-line">
            {recordings.map((recording) => (
              <RecordingItem key={recording.id} recording={recording} onDelete={deleteRecording} />
            ))}
          </ul>
        )}
        {hasMore && (
          <button type="button" onClick={showMore} className={`${secondaryButton} mt-4`}>
            {t("more")}
          </button>
        )}
      </section>

      {isAddingVoice && (
        <NewVoiceDialog
          languages={languages.data ?? []}
          onCreated={addVoice}
          onClose={() => setIsAddingVoice(false)}
        />
      )}
    </>
  );
}
