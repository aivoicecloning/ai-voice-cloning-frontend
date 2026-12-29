"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { iconButton } from "@/components/styles";
import { ExternalConsent } from "@/features/session/external-consent";
import { useAudioUrls } from "@/lib/client-services";
import type { Recording } from "@/lib/models";
import { useErrorText } from "@/lib/use-error-text";
import { formatTime } from "@/lib/audio";
import { isFinished as finished } from "./recording-policy";
import { Player } from "./player";
import { fileNameOf } from "./recording-name";

type Props = {
  /** Missing while the request is on its way to the server. */
  recording: Recording | undefined;
};

/** Follows the recording that was just ordered, next to the button that ordered it. */
export function CurrentRecording({ recording }: Props) {
  const api = useAudioUrls();
  const t = useTranslations("studio");
  const errorText = useErrorText();
  const panel = useRef<HTMLDivElement>(null);
  const status = recording?.status ?? "sending";
  const isFinished = finished(status);

  useEffect(() => {
    panel.current?.scrollIntoView({ block: "nearest" });
  }, []);

  return (
    <div ref={panel} className="scroll-mb-4 rounded-xl bg-accent-soft p-4 lg:col-span-3">
      <div className={`flex justify-between gap-3 text-lg ${status === "failed" ? "text-record" : "text-accent"}`}>
        <p role="status" className="font-semibold">
          {t(`progress.${status}`)}
        </p>
        {!isFinished && <Elapsed />}
      </div>
      {/* The result takes the place of the bar and the hint, which keep their height, so nothing below moves. */}
      <div className="mt-3 grid min-h-11 *:[grid-area:1/1]">
        <div className={`grid content-between gap-3 ${isFinished ? "invisible" : ""}`}>
          <div aria-hidden className="h-1.5 overflow-hidden rounded-full bg-accent/20 rtl:-scale-x-100">
            {!isFinished && <div className="h-full w-2/5 animate-progress rounded-full bg-accent" />}
          </div>
          <p className="text-[15px] text-muted">{t("progressHint")}</p>
        </div>
        {recording?.errorCode && <p className="text-[15px] text-muted">{errorText(recording.errorCode)}</p>}
        {recording?.status === "completed" && (
          <div className="flex items-center gap-1">
            <Player src={api.audioUrl(recording.id)} />
            <a
              href={api.audioUrl(recording.id)}
              download={fileNameOf(recording)}
              aria-label={t("download")}
              className={iconButton}
            >
              <Icon name="download" />
            </a>
          </div>
        )}
      </div>
      {recording?.errorCode === "external_required" && (
        <div className="mt-3">
          <ExternalConsent />
        </div>
      )}
    </div>
  );
}

function Elapsed() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const startedAt = Date.now();
    const timer = setInterval(() => setSeconds((Date.now() - startedAt) / 1000), 1000);
    return () => clearInterval(timer);
  }, []);

  // Hidden from screen readers, which would read out every second.
  return (
    <span aria-hidden className="tabular-nums">
      {formatTime(seconds)}
    </span>
  );
}
