"use client";

import { useQuery } from "@tanstack/react-query";
import { useFormatter, useTranslations } from "next-intl";
import { card } from "@/components/styles";
import { useSupportReader } from "@/lib/client-services";
import { OWN } from "@/lib/queries";

/** What people have written to the support. The answer is sent by email. Says nothing to those who may not see it. */
export function SupportMessages() {
  const api = useSupportReader();
  const t = useTranslations("admin");
  const format = useFormatter();
  const { data: messages } = useQuery({ queryKey: [...OWN, "support"], queryFn: ({ signal }) => api.getSupportMessages(signal) });
  if (!messages) return null;

  return (
    <section className="mt-12">
      <h2 className="text-2xl font-semibold">{t("messages")}</h2>
      {messages.length === 0 && <p className="mt-4 text-muted">{t("empty")}</p>}
      <ul className="mt-4 grid gap-4">
        {messages.map(({ id, email, subject, text, images, createdAt }) => (
          <li key={id} className={`${card} p-5 break-words`}>
            <p className="text-sm text-muted">
              {format.dateTime(new Date(createdAt), { dateStyle: "medium", timeStyle: "short" })}
              {" · "}
              <a href={`mailto:${email}?subject=${encodeURIComponent(`Re: ${subject}`)}`} className="text-accent underline underline-offset-2">
                {email}
              </a>
            </p>
            <p dir="auto" className="mt-1 text-lg font-medium">
              {subject}
            </p>
            <p dir="auto" className="mt-1 whitespace-pre-wrap">
              {text}
            </p>
            {images > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {Array.from({ length: images }, (_, index) => (
                  <a key={index} href={api.supportImageUrl(id, index)} target="_blank" rel="noreferrer">
                    {/* eslint-disable-next-line @next/next/no-img-element -- only the administrator may load it */}
                    <img src={api.supportImageUrl(id, index)} alt="" loading="lazy" className="h-28 rounded-lg border border-line" />
                  </a>
                ))}
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
