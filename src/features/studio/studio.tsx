"use client";

import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useLayoutEffect, useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react";
import { Spinner } from "@/components/spinner";
import { card, field, primaryButton } from "@/components/styles";
import { useTrack } from "@/features/analytics/track";
import { usePaywall } from "@/features/pricing/paywall-provider";
import { useSession } from "@/features/session/session";
import { SignInDialog } from "@/features/session/sign-in-dialog";
import { useRouter } from "@/i18n/navigation";
import type { NewRecording, Project, Recording, SavedText, Voice, VoiceOrder } from "@/lib/models";
import { useLibrary } from "@/lib/use-library";
import { useDataQueries } from "@/lib/client-services";
import { FREE_LIMITS } from "@/lib/site";
import { useLanguageNames } from "@/lib/use-language-names";
import { useUnfinished } from "@/lib/unfinished";
import { CurrentRecording } from "./current-recording";
import { NewVoiceDialog } from "./new-voice-dialog";
import { prepareSpeech, sameOrder, speechOptions } from "./recording-policy";
import { RecordingList } from "./recording-list";
import { RecordingSearch } from "./recording-search";
import { handOver, takeOver, type StartedRecording } from "./started-recording";
import { isOutOfTokens, StudioError } from "./studio-error";
import { TextPanel } from "./text-panel";
import { TokenBadge } from "./token-badge";
import { isActive, useProgress, useRecordings } from "./use-recordings";
import { TrainVoiceDialog } from "./train-voice-dialog";
import { canOpenTraining } from "./training-access";
import { VoicePicker } from "./voice-picker";
import { VoiceTabs, type VoiceTab } from "./voice-tabs";

/** The latest order. The identifier is known once the server has accepted it. */
type Order = { number: number; request: NewRecording; recordingId?: string };

const mainButton = `${primaryButton} min-h-13 min-w-48 px-8 text-lg aria-busy:cursor-progress aria-busy:opacity-100`;

/** What the web app adds to the studio. */
type StudioProject = Pick<Project, "id" | "isDefault"> & {
  /** The opened text. Missing for a new one: then recordings of the whole project are shown. */
  textId?: string;
  /** Texts that are voiced together instead of the opened one. */
  selected: SavedText[];
  /** Missing when there is nothing to save. */
  onSave?: () => void;
  onOrdered: (recording: Recording) => void;
  onVoice: (order: VoiceOrder) => Promise<unknown>;
};

type Props = {
  /** What goes before the studio: the title of the page, in the web app also the panel with the projects. */
  children: ReactNode;
  text: string;
  onTextChange: (text: string) => void;
  /** The place of the collapsed panel with the projects goes to the text. */
  isTextWide?: boolean;
  /** Recordings go to the default project when it is missing. */
  project?: StudioProject;
  /** Shown next to the title of the recordings. */
  recordingsNote?: ReactNode;
};

/** In the web app its parts are cells of the grid of the page, in the second column. */
export function Studio({ children, text, onTextChange, isTextWide = false, project, recordingsNote }: Props) {
  const { translationLanguagesQuery, voicesQuery } = useDataQueries();
  const library = useLibrary();
  const t = useTranslations("studio");
  const tSignIn = useTranslations("signIn");
  const tProjects = useTranslations("projects");
  const projectId = project?.id;
  const track = useTrack();
  const { nameOf, sort } = useLanguageNames();
  const { session, isSignedIn, account, isLoaded, setSignInError, refresh } = useSession();

  const { data: voices, isError: haveVoicesFailed, refetch: retryVoices } = useQuery(voicesQuery);
  const { data: translations } = useQuery(translationLanguagesQuery);
  const { recordings, hasMore, showMore, getById, loadError } = useRecordings(
    project,
    project?.textId ? { textId: project.textId } : undefined,
  );
  useProgress(project);

  const router = useRouter();
  const openPaywall = usePaywall();
  const [voiceId, setVoiceId] = useState<string>();
  /** Missing until the person opens one of them. */
  const [openedTab, setOpenedTab] = useState<VoiceTab>();
  /** Empty while the voice speaks its own language. */
  const [language, setLanguage] = useState("");
  const [isSeedKept, setIsSeedKept] = useState(false);
  /** Missing until there is a recording to take it from. */
  const [keptSeed, setKeptSeed] = useState<number>();
  const [newVoice, setNewVoice] = useState<{ sample?: File }>();
  const [voiceToTrain, setVoiceToTrain] = useState<Voice>();
  const [isSending, setIsSending] = useState(false);
  const [order, setOrder] = useState<Order>();
  const [requestToSignInFor, setRequestToSignInFor] = useState<NewRecording>();
  const [error, setError] = useState<unknown>();

  useUnfinished("speech", { voiceId, language }, (kept) => {
    setVoiceId(kept.voiceId);
    setLanguage(kept.language);
  }, { account, isLoaded }, projectId);

  const continueWith = useEffectEvent(({ recording, request }: StartedRecording) => {
    setVoiceId(request.voiceId);
    onTextChange(request.text);
    setLanguage(request.language ?? "");
    setOrder({ number: (order?.number ?? 0) + 1, request: { ...request, projectId }, recordingId: recording.id });
    project?.onOrdered(recording);
  });
  useEffect(() => {
    if (!isLoaded || !projectId) return;
    const started = takeOver(account);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the order comes from another page, once
    if (started) continueWith(started);
  }, [account, isLoaded, projectId]);

  /** The next person at this computer must not see or use what belongs to the account. */
  const forgetAccount = useEffectEvent(() => {
    const isReadyVoice = (id: string | undefined) => voices?.some((voice) => voice.id === id && voice.isPreset);
    if (!isReadyVoice(voiceId)) setVoiceId(undefined);
    if (!isReadyVoice(requestToSignInFor?.voiceId)) setRequestToSignInFor(undefined);
    setVoiceToTrain(undefined);
    setNewVoice(undefined);
    onTextChange("");
    keepSeed(false);
    setOrder(undefined);
    setError(undefined);
  });

  const previousAccount = useRef(account);
  useEffect(() => {
    const previous = previousAccount.current;
    if (previous === account) return;
    previousAccount.current = account;
    // A guest who signs in keeps everything.
    const isGuestSigningIn = previous === true && account !== undefined;
    if (previous !== undefined && !isGuestSigningIn) forgetAccount();
  }, [account]);

  const chosenVoice = voices?.find(({ id }) => id === voiceId);
  // Until then it is the one with the chosen voice.
  const tab = openedTab ?? (chosenVoice?.isPreset ? "ready" : "own");
  const { spoken, canTranslate, spokenLanguages } = speechOptions(chosenVoice, language, translations);
  const maxLength = session?.maxCharacters ?? FREE_LIMITS.characters;
  const selected = project?.selected ?? [];
  const { cost, intent } = prepareSpeech(text, voiceId, language, project);
  const request = intent?.kind === "single" ? intent.input : undefined;
  const ordered = getById(order?.recordingId);
  const translated = recordings?.find(
    (recording) => recording.translatedText && recording.text === text.trim() && recording.language === spoken,
  );
  // The same text cannot be ordered twice by impatient clicks, but a changed one can join the queue.
  const isGenerating =
    isSending || (!!order && !!ordered && isActive(ordered) && !!request && sameOrder(request, order.request));
  const canGenerate = request !== undefined && cost > 0 && text.length <= maxLength && !isGenerating;

  function keepSeed(isKept: boolean) {
    setIsSeedKept(isKept);
    // The one of the latest recording, which has just been heard.
    setKeptSeed(isKept ? ((ordered ?? recordings?.[0])?.seed ?? undefined) : undefined);
  }

  const generation = useRef(0);
  useLayoutEffect(() => () => { generation.current++; }, [account, projectId]);

  async function attempt(action: () => Promise<unknown>) {
    setError(undefined);
    try {
      await action();
    } catch (reason) {
      setError(reason);
      if (isOutOfTokens(reason)) openPaywall();
    }
  }

  /** An order costs tokens. */
  const refreshBalance = () => void refresh().catch(() => {});

  async function generate(request: NewRecording, hasJustSignedIn = false) {
    if (!isSignedIn) {
      setSignInError(undefined);
      setRequestToSignInFor(request);
      return;
    }
    const ticket = generation.current;
    const next = { number: (order?.number ?? 0) + 1, request };
    setIsSending(true);
    setOrder(next);
    await attempt(async () => {
      let recording: Recording;
      try {
        recording = await library.createRecording(project, keptSeed === undefined ? request : { ...request, seed: keptSeed });
        if (generation.current !== ticket) return;
        if (isSeedKept) setKeptSeed(recording.seed ?? undefined);
        const accepted = projectId ? { ...request, textId: recording.textId } : request;
        setOrder({ ...next, request: accepted, recordingId: recording.id });
      } catch (reason) {
        if (generation.current !== ticket) return;
        setOrder(undefined);
        throw reason;
      }
      track("speech_created");
      refreshBalance();
      project?.onOrdered(recording);
      if (hasJustSignedIn && !projectId) {
        handOver({ recording, request }, account);
        router.push("/app");
      }
    });
    setIsSending(false);
  }

  async function voiceTexts() {
    if (!project || intent?.kind !== "batch") return;
    setIsSending(true);
    setOrder(undefined);
    await attempt(() => project.onVoice({ ...intent.input, seed: keptSeed }));
    refreshBalance();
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
  }

  function deleteVoice(voice: Voice) {
    if (!window.confirm(t("deleteVoiceConfirm", { name: voice.name }))) return;
    // The tab stays open even without its last voice.
    setOpenedTab("own");
    void attempt(async () => {
      await library.deleteVoice(voice.id);
      if (voice.id === voiceId) setVoiceId(undefined);
    });
  }

  /** The field with the name shows the errors of this one. */
  const renameRecording = (id: string, name: string) => library.renameRecording(project, id, name);

  function deleteRecording(id: string) {
    if (window.confirm(t("deleteRecordingConfirm"))) void attempt(() => library.deleteRecording(project, id));
  }

  const list = (
    <RecordingList
      // On the home page it is not known yet whether there is an account.
      recordings={project ? recordings : (recordings ?? [])}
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
      <div className={project ? "min-w-0 lg:col-start-2" : "mt-6"}>
        <div className={`text-center ${project ? "mb-3" : "mb-6"}`}>
          <VoiceTabs value={tab} onChange={setOpenedTab} />
        </div>
        <div
          // The panel gives 14rem, and the card with the voices stays as wide as it was: half of the rest without the gap.
          className={`grid grid-cols-[minmax(0,1fr)] gap-4 ${isTextWide ? "lg:grid-cols-[calc((100%-15rem)/2)_minmax(0,1fr)]" : "lg:grid-cols-2"}`}
        >
          <VoicePicker
            // Its own for each tab: the sample of a voice stops together with the button that stops it.
            key={tab}
            tab={tab}
            voices={voices}
            hasFailed={haveVoicesFailed}
            selectedId={voiceId}
            onSelect={chooseVoice}
            onAdd={(sample) => setNewVoice({ sample })}
            onDelete={deleteVoice}
            onTrain={(voice) => (canOpenTraining(session, voice) ? setVoiceToTrain(voice) : openPaywall())}
            onRetry={() => void retryVoices()}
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
          <div className="grid gap-2 text-[15px] text-muted">
            <p>{t(canTranslate ? "translateHint" : "noTranslateHint")}</p>
            <label className="flex gap-2">
              <input
                type="checkbox"
                checked={isSeedKept}
                onChange={(event) => keepSeed(event.target.checked)}
                className="mt-1 size-4 shrink-0 accent-accent"
              />
              {t("keepSeed")}
            </label>
          </div>
          {selected.length > 0 ? (
            <button
              type="button"
              onClick={voiceTexts}
              disabled={!voiceId || isSending}
              className={mainButton}
            >
              {tProjects("voiceSelected", { count: selected.length })}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => request && generate(request)}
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
          {(error !== undefined || loadError) && <StudioError error={error ?? loadError} className="lg:col-span-3" />}
        </div>
      </div>

      {project ? (
        <RecordingSearch
          // Another text has another list, so the search starts anew.
          key={`${project.id} ${project.textId}`}
          project={project}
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
          title={tSignIn("title")}
          onSignedIn={() => {
            setRequestToSignInFor(undefined);
            void generate(requestToSignInFor, true);
          }}
          onClose={() => setRequestToSignInFor(undefined)}
        >
          <p className="mt-4">{tSignIn("lead")}</p>
          <p className="mt-2 text-muted">
            {tSignIn("tokens", { free: FREE_LIMITS.signUpTokens, cost: requestToSignInFor.text.trim().length })}
          </p>
        </SignInDialog>
      )}
      {newVoice && (
        <NewVoiceDialog
          sample={newVoice.sample}
          onCreated={addVoice}
          onClose={() => setNewVoice(undefined)}
        />
      )}
      {voiceToTrain && canOpenTraining(session, voiceToTrain) && <TrainVoiceDialog voice={voiceToTrain} onClose={() => setVoiceToTrain(undefined)} />}
    </>
  );
}
