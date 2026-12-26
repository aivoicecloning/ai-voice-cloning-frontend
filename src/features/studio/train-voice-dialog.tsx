"use client";

import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Dialog } from "@/components/dialog";
import { Icon } from "@/components/icons";
import { Spinner } from "@/components/spinner";
import { primaryButton, secondaryButton } from "@/components/styles";
import { PersonalDataCheckbox } from "@/features/consent/personal-data";
import type { Voice } from "@/lib/models";
import { SAMPLE_TYPES } from "@/lib/audio";
import { useLibrary } from "@/lib/use-library";
import { useDataQueries } from "@/lib/client-services";
import { isTraining } from "@/lib/queries";
import { useErrorText } from "@/lib/use-error-text";

const MAX_FILE_BYTES = 95 * 1024 * 1024;

type Props = { voice: Voice; onClose: () => void };

/** Teaches an own voice from a long recording. The work goes on when the window is closed. */
export function TrainVoiceDialog({ voice, onClose }: Props) {
  const { trainingQuery } = useDataQueries();
  const library = useLibrary();
  const t = useTranslations("training");
  const tVoice = useTranslations("newVoice");
  const tStudio = useTranslations("studio");
  const errorText = useErrorText();
  const { data: training, error: loadError, refetch } = useQuery(trainingQuery(voice.id));
  const [recording, setRecording] = useState<File>();
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<unknown>();

  const status = training?.latest?.status;
  const isTooLarge = recording !== undefined && recording.size > MAX_FILE_BYTES;

  useEffect(() => {
    if (status === "completed") library.markTrained(voice.id);
  }, [status, voice.id, library]);

  function chooseFile({ target }: ChangeEvent<HTMLInputElement>) {
    const file = target.files?.[0];
    if (!file) return;
    setRecording(file);
    setError(undefined);
  }

  async function attempt(action: () => Promise<unknown>) {
    setIsSending(true);
    setError(undefined);
    try {
      await action();
      setRecording(undefined);
    } catch (reason) {
      setError(reason);
    }
    setIsSending(false);
  }

  function start(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const consent = new FormData(event.currentTarget).has("consent");
    if (!recording || !consent || isSending || isTooLarge || !training?.isAllowed || isTraining(training)) return;
    void attempt(() => library.trainVoice(voice.id, recording, consent));
  }

  const failure = error ?? (status === "failed" ? training?.latest?.errorCode : undefined);

  return (
    <Dialog title={t("title")} onClose={onClose} className="w-[min(36rem,calc(100vw-2rem))]">
      <p className="mt-2 flex flex-wrap items-center gap-2 text-muted">
        <span className="min-w-0 truncate">{voice.name}</span>
        <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-sm text-accent">{t("experimental")}</span>
      </p>

      <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-5">
        {status === "completed" && <p role="status">{t("completed")}</p>}

        {!training ? (
          loadError ? (
            <button type="button" onClick={() => void refetch()} className={secondaryButton}>
              {tStudio("retry")}
            </button>
          ) : (
            <Spinner />
          )
        ) : isTraining(training) ? (
          <>
            <p role="status" className="flex items-center gap-3">
              <Spinner />
              {t("active")}
            </p>
            <button
              type="button"
              disabled={isSending}
              onClick={() => void attempt(() => library.stopTraining(voice.id))}
              className={secondaryButton}
            >
              {t("stop")}
            </button>
          </>
        ) : training.isAllowed ? (
          <form onSubmit={start} className="grid grid-cols-[minmax(0,1fr)] gap-5">
            <p className="text-[15px] text-muted">{t("hint")}</p>
            <label className={`${secondaryButton} focus-within:outline-2 focus-within:outline-accent`}>
              <Icon name="upload" />
              <span className="truncate">{recording?.name ?? tVoice("chooseFile")}</span>
              <input
                type="file"
                accept={SAMPLE_TYPES}
                disabled={isSending}
                onChange={chooseFile}
                className="sr-only"
              />
            </label>
            <label className="flex gap-3 text-[15px]">
              <input type="checkbox" name="consent" required className="mt-1 size-4 shrink-0 accent-accent" />
              {tVoice("consent")}
            </label>
            <PersonalDataCheckbox />
            <button type="submit" disabled={!recording || isTooLarge || isSending} className={primaryButton}>
              {isSending ? t("sending") : t("start")}
            </button>
          </form>
        ) : (
          <p>{errorText(training.unavailableCode ?? "training_unavailable")}</p>
        )}

        <p role="alert" className="text-record empty:hidden">
          {isTooLarge ? t("fileTooLarge") : (failure ?? loadError) ? errorText(failure ?? loadError) : ""}
        </p>
      </div>
    </Dialog>
  );
}
