"use client";

import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icons";
import { field, iconButton, primaryButton } from "@/components/styles";
import { PersonalDataCheckbox } from "@/features/consent/personal-data";
import { useSession } from "@/features/session/session";
import { useSupportSender } from "@/lib/client-services";
import { useErrorText } from "@/lib/use-error-text";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGES = 5;
const MAX_BYTES = 10 * 1024 * 1024;

export function SupportForm() {
  const api = useSupportSender();
  const t = useTranslations("portal");
  const errorText = useErrorText();
  const { session } = useSession();
  const [images, setImages] = useState<File[]>([]);
  const [isDragged, setIsDragged] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sentTo, setSentTo] = useState<string>();
  const [error, setError] = useState<unknown>();

  function add(files: FileList | null) {
    const next = [...images, ...(files ?? [])];
    const isWrong = next.length > MAX_IMAGES || next.some(({ type, size }) => !TYPES.includes(type) || size > MAX_BYTES);
    setError(isWrong ? "image_invalid" : undefined);
    if (!isWrong) setImages(next);
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setIsSending(true);
    setError(undefined);
    try {
      await api.sendSupportMessage({
        subject: String(form.get("subject")), message: String(form.get("message")),
        email: session?.email ? undefined : String(form.get("email")), images,
      });
      setSentTo(session?.email ?? String(form.get("email")));
    } catch (reason) {
      setError(reason);
    }
    setIsSending(false);
  }

  return (
    <>
      <h1 className="text-3xl font-semibold">{t("support")}</h1>
      {sentTo ? (
        <p role="status" className="mt-6 rounded-xl bg-accent-soft p-4 break-words">
          {t("sent", { email: sentTo })}
        </p>
      ) : (
        <form onSubmit={(event) => void send(event)} className="mt-3 grid max-w-2xl gap-5">
          <p className="text-muted">{t("lead")}</p>
          {!session?.email && (
            <label className="grid gap-1.5 text-[15px]">
              {t("email")} *
              <input name="email" type="email" autoComplete="email" required maxLength={254} dir="ltr" className={field} />
            </label>
          )}
          <label className="grid gap-1.5 text-[15px]">
            {t("subject")} *
            <input name="subject" required maxLength={150} dir="auto" className={field} />
          </label>
          <label className="grid gap-1.5 text-[15px]">
            {t("message")} *
            <textarea name="message" required maxLength={5000} rows={6} dir="auto" className={`${field} py-2`} />
          </label>
          <div className="grid gap-1.5 text-[15px]">
            {t("images")}
            <label
              onDragOver={(event) => {
                event.preventDefault();
                setIsDragged(true);
              }}
              onDragLeave={() => setIsDragged(false)}
              onDrop={(event) => {
                event.preventDefault();
                setIsDragged(false);
                add(event.dataTransfer.files);
              }}
              className={`rounded-xl border border-dashed border-muted p-5 text-center transition-colors hover:border-accent has-focus-visible:outline-2 has-focus-visible:outline-accent ${isDragged ? "bg-accent-soft" : ""}`}
            >
              {t("choose")}
              <span className="mt-1 block text-sm text-muted">{t("imagesHint")}</span>
              <input
                type="file"
                multiple
                accept={TYPES.join()}
                onChange={({ target }) => {
                  add(target.files);
                  // The same file can be chosen again after it has been removed.
                  target.value = "";
                }}
                className="sr-only"
              />
            </label>
            {images.length > 0 && (
              <ul>
                {images.map((image, index) => (
                  <li key={index} className="flex items-center justify-between gap-2">
                    <span className="truncate">{image.name}</span>
                    <button
                      type="button"
                      onClick={() => setImages(images.filter((one) => one !== image))}
                      aria-label={`${t("remove")}: ${image.name}`}
                      className={`${iconButton} shrink-0`}
                    >
                      <Icon name="close" className="size-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <PersonalDataCheckbox />
          {error !== undefined && (
            <p role="alert" className="text-record">
              {errorText(error)}
            </p>
          )}
          <button type="submit" disabled={isSending} className={`${primaryButton} justify-self-end`}>
            {t("send")}
          </button>
        </form>
      )}
    </>
  );
}
