"use client";

import { useTranslations } from "next-intl";
import { useCallback, useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react";
import { Spinner } from "@/components/spinner";
import { card, field, primaryButton } from "@/components/styles";
import { useTrack } from "@/features/analytics/track";
import { usePaywall } from "@/features/pricing/paywall-provider";
import { useSession } from "@/features/session/session";
import { SignInDialog } from "@/features/session/sign-in-dialog";
import { useRouter } from "@/i18n/navigation";
import { api, type NewRecording, type Recording, type SavedText, type Voice, type VoiceOrder } from "@/lib/api";
import { FREE_LIMITS } from "@/lib/site";
import { useLanguageNames } from "@/lib/use-language-names";
import { useLoad } from "@/lib/use-load";
import { useUnfinished } from "@/lib/unfinished";
import { CurrentRecording } from "./current-recording";
import { NewVoiceDialog } from "./new-voice-dialog";
import { RecordingList } from "./recording-list";
import { RecordingSearch } from "./recording-search";
import { handOver, takeOver, type StartedRecording } from "./started-recording";
import { isOutOfTokens, StudioError } from "./studio-error";
import { TextPanel } from "./text-panel";
import { TokenBadge } from "./token-badge";
import { isActive, useRecordings } from "./use-recordings";
import { VoicePicker } from "./voice-picker";

/** The latest order. The identifier is known once the server has accepted it. */
type Order = { number: number; request: NewRecording; recordingId?: string };

const isSame = (a: NewRecording, b: NewRecording) =>
  a.voiceId === b.voiceId && a.text === b.text && a.language === b.language &&
  a.projectId === b.projectId;

const mainButton = `${primaryButton} min-h-13 min-w-48 px-8 text-lg aria-busy:cursor-progress aria-busy:opacity-100`;

/** What the web app adds to the studio. */
export type StudioProject = {
  id: string;
  /** The opened text. Missing for a new one: then recordings of the whole project are shown. */
  textId?: string;
  /** Which recordings every text has. The list below the editor is loaded again when it changes. */
  contents: string;
  /** Texts that are voiced together instead of the opened one. */
  selected: SavedText[];
  /** Missing when there is nothing to save. */
  onSave?: () => void;
  onRecordingDeleted: () => Promise<unknown>;
  onOrdered: (recording: Recording) => Promise<unknown>;
  onVoice: (order: VoiceOrder) => Promise<unknown>;
};

type Props = {
  /** What goes before the studio: the title of the page, in the web app also the panel with the projects. */
  children: ReactNode;
  text: string;
  onTextChange: (text: string) => void;
  /** Recordings go to the default project when it is missing. */
  project?: StudioProject;
  /** Shown next to the title of the recordings. */
  recordingsNote?: ReactNode;
};

/** In the web app its parts are cells of the grid of the page, in the second column. */
export function Studio({ children, text, onTextChange, project, recordingsNote }: Props) {
  const t = useTranslations("studio");
  const tProjects = useTranslations("projects");
  const projectId = project?.id;
  const track = useTrack();
  const { nameOf, sort } = useLanguageNames();
  const { session, isSignedIn, account, setSignInError, refresh } = useSession();

  const voices = useLoad(api.getVoices);
  const languages = useLoad(api.getLanguages);
  const translations = useLoad(api.getTranslationLanguages);
  const refreshQuietly = useCallback(() => void refresh().catch(() => {}), [refresh]);
  const {
    recordings,
    hasMore,
    showMore,
    reload: reloadRecordings,
    clear: clearRecordings,
  } = useRecordings(refreshQuietly, { projectId, textId: project?.textId }, project?.contents);

  const router = useRouter();
  const openPaywall = usePaywall();
  const [voiceId, setVoiceId] = useState<string>();
  /** Empty while the voice speaks its own language. */
  const [language, setLanguage] = useState("");
  const [newVoice, setNewVoice] = useState<{ sample?: File }>();
  const [isSending, setIsSending] = useState(false);
  const [order, setOrder] = useState<Order>();
  const [requestToSignInFor, setRequestToSignInFor] = useState<NewRecording>();
  const [error, setError] = useState<unknown>();

  useUnfinished("speech", { voiceId, language }, (kept) => {
    setVoiceId(kept.voiceId);
    setLanguage(kept.language);
  });

  const continueWith = useEffectEvent(({ recording, request }: StartedRecording) => {
    setVoiceId(request.voiceId);
    onTextChange(request.text);
    setLanguage(request.language ?? "");
    setOrder({ number: (order?.number ?? 0) + 1, request: { ...request, projectId }, recordingId: recording.id });
    void project?.onOrdered(recording);
  });
  useEffect(() => {
    const started = takeOver();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the order comes from another page, once
    if (started) continueWith(started);
  }, []);

  // Another account has other voices and recordings.
  const { reload: reloadVoices } = voices;
  const previousAccount = useRef(account);

  /** The next person at this computer must not see or use what belongs to the account. */
  const forgetAccount = useEffectEvent(() => {
    const isReadyVoice = (id: string | undefined) => voices.data?.some((voice) => voice.id === id && voice.isPreset);
    if (!isReadyVoice(voiceId)) setVoiceId(undefined);
    if (!isReadyVoice(requestToSignInFor?.voiceId)) setRequestToSignInFor(undefined);
    setOrder(undefined);
    setError(undefined);
    voices.clear();
    clearRecordings();
  });

  useEffect(() => {
    const previous = previousAccount.current;
    if (previous === account) return;
    previousAccount.current = account;
    // A guest who signs in keeps everything.
    const isGuestSigningIn = previous === true && account !== undefined;
    if (previous !== undefined && !isGuestSigningIn) forgetAccount();
    void reloadVoices();
    void reloadRecordings();
  }, [account, reloadVoices, reloadRecordings]);

  const chosenVoice = voices.data?.find(({ id }) => id === voiceId);
  const spoken = language || chosenVoice?.language || "";
  const canTranslate = !spoken || (translations.data?.includes(spoken) ?? true);
  // Nobody translates into some languages, but a voice still speaks its own.
  const spokenLanguages = [...new Set([...(translations.data ?? []), chosenVoice?.language ?? "", spoken])].filter(Boolean);

  const maxLength = session?.maxCharacters ?? FREE_LIMITS.characters;
  const selected = project?.selected ?? [];
  const cost = selected.length > 0 ? selected.reduce((sum, { text }) => sum + text.length, 0) : text.trim().length;
  const request = voiceId
    ? { voiceId, text, language: language || null, projectId, textId: project?.textId }
    : undefined;
  const ordered = recordings.find(({ id }) => id === order?.recordingId);
  const translated = recordings.find(
    (recording) => recording.translatedText && recording.text === text.trim() && recording.language === spoken,
  );
  // The same text cannot be ordered twice by impatient clicks, but a changed one can join the queue.
  const isGenerating =
    isSending || (ordered !== undefined && isActive(ordered) && !!request && isSame(request, order!.request));
  const canGenerate = request !== undefined && cost > 0 && text.length <= maxLength && !isGenerating;

  async function attempt(action: () => Promise<unknown>) {
    setError(undefined);
    try {
      await action();
    } catch (reason) {
      setError(reason);
      if (isOutOfTokens(reason)) openPaywall();
    }
  }

  const reloadAfterOrder = () => Promise.all([reloadRecordings(), refresh()]);

  async function generate(request: NewRecording, hasJustSignedIn = false) {
    if (!isSignedIn) {
      setSignInError(undefined);
      setRequestToSignInFor(request);
      return;
    }
    const next = { number: (order?.number ?? 0) + 1, request };
    setIsSending(true);
    setOrder(next);
    await attempt(async () => {
      let recording: Recording;
      try {
        recording = await api.createRecording(request);
        setOrder({ ...next, recordingId: recording.id });
      } catch (reason) {
        setOrder(undefined);
        throw reason;
      }
      track("speech_created");
      if (hasJustSignedIn && !projectId) {
        handOver({ recording, request });
        refreshQuietly();
        router.push("/app");
        return;
      }
      await Promise.all([reloadAfterOrder(), project?.onOrdered(recording)]);
    });
    setIsSending(false);
  }

  async function voiceTexts(texts: SavedText[]) {
    setIsSending(true);
    setOrder(undefined);
    await attempt(async () => {
      try {
        const textIds = texts.map(({ id }) => id);
        await project!.onVoice({ textIds, voiceId: voiceId!, language: language || null });
      } finally {
        // Some of the texts could have been voiced before the failure.
        await reloadAfterOrder();
      }
    });
    setIsSending(false);
  }

  function chooseVoice(voice: Voice) {
    // Another language was chosen for the previous voice, the new one starts with its own.
    if (chosenVoice && chosenVoice.language !== voice.language) setLanguage("");
    setVoiceId(voice.id);
  }

  function addVoice(voice: Voice) {
    setNewVoice(undefined);
    chooseVoice(voice);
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

  /** The field with the name shows the errors of this one. */
  async function renameRecording(id: string, name: string) {
    await api.renameRecording(id, name);
    await reloadRecordings();
  }

  function deleteRecording(id: string) {
    if (!window.confirm(t("deleteRecordingConfirm"))) return;
    void attempt(async () => {
      await api.deleteRecording(id);
      await Promise.all([reloadRecordings(), project?.onRecordingDeleted()]);
    });
  }

  const list = (
    <RecordingList
      recordings={recordings}
      emptyText={t("recordingsEmpty")}
      onShowMore={hasMore ? showMore : undefined}
      onRename={renameRecording}
      onDelete={deleteRecording}
    />
  );

  return (
    <>
      <TokenBadge cost={voiceId ? cost : undefined} />
      {children}
      <div className={project ? "min-w-0 lg:col-start-2" : "mt-8"}>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
          <VoicePicker
            voices={voices.data}
            hasFailed={voices.error !== undefined}
            selectedId={voiceId}
            onSelect={chooseVoice}
            onAdd={(sample) => setNewVoice({ sample })}
            onDelete={deleteVoice}
            onRetry={reloadVoices}
          />
          <TextPanel
            text={text}
            maxLength={maxLength}
            translation={translated?.translatedText ?? undefined}
            onChange={onTextChange}
            onSave={project?.onSave}
          />
        </div>

        <div className={`${card} mt-4 grid gap-4 p-4 sm:p-5 lg:grid-cols-[15rem_1fr_auto] lg:items-center lg:gap-6`}>
          <label className="grid gap-1 text-sm text-muted">
            {t("speakIn")}
            <select
              value={spoken}
              onChange={(event) => setLanguage(event.target.value === chosenVoice?.language ? "" : event.target.value)}
              className={`${field} text-base text-ink`}
            >
              {!spoken && <option value="">{t("filter")}</option>}
              {sort(spokenLanguages).map((code) => (
                <option key={code} value={code}>
                  {nameOf(code)}
                </option>
              ))}
            </select>
          </label>
          <p className="text-[15px] text-muted">{t(canTranslate ? "translateHint" : "noTranslateHint")}</p>
          {selected.length > 0 ? (
            <button
              type="button"
              onClick={() => voiceTexts(selected)}
              disabled={!voiceId || isSending}
              className={mainButton}
            >
              {tProjects("voiceSelected", { count: selected.length })}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => generate(request!)}
              disabled={!canGenerate}
              aria-busy={isGenerating}
              className={mainButton}
            >
              {/* The hidden label keeps the button as wide as it was. */}
              <span className="grid justify-items-center *:[grid-area:1/1]">
                <span className={isGenerating ? "invisible" : ""}>{t("generate")}</span>
                <span className={isGenerating ? "flex items-center gap-2" : "invisible ps-7"}>
                  {isGenerating && <Spinner />}
                  {t("generating")}
                </span>
              </span>
            </button>
          )}
          {order && (isSending || ordered) && (
            <CurrentRecording key={order.number} recording={ordered} />
          )}
          {error !== undefined && <StudioError error={error} className="lg:col-span-3" />}
        </div>
      </div>

      {project ? (
        <RecordingSearch
          // Another text has another list, so the search starts anew.
          key={`${project.id} ${project.textId}`}
          project={project}
          onFinished={refreshQuietly}
          onRename={renameRecording}
          onDelete={deleteRecording}
        >
          {list}
        </RecordingSearch>
      ) : (
        <section aria-labelledby="recordings-title" className="mt-10">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h2 id="recordings-title" className="text-lg font-semibold">
              {t("recordings")}
            </h2>
            {recordingsNote}
          </div>
          {list}
        </section>
      )}

      {requestToSignInFor && (
        <SignInDialog
          cost={requestToSignInFor.text.trim().length}
          onSignedIn={() => {
            setRequestToSignInFor(undefined);
            void generate(requestToSignInFor, true);
          }}
          onClose={() => setRequestToSignInFor(undefined)}
        />
      )}
      {newVoice && (
        <NewVoiceDialog
          sample={newVoice.sample}
          languages={languages.data ?? []}
          onCreated={addVoice}
          onClose={() => setNewVoice(undefined)}
        />
      )}
    </>
  );
}
