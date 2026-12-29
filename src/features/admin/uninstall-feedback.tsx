"use client";

import { useQuery } from "@tanstack/react-query";
import { useFormatter, useTranslations } from "next-intl";
import { card } from "@/components/styles";
import { useUninstallFeedbackReader } from "@/lib/client-services";
import { OWN } from "@/lib/queries";

/** Why people remove the extension. Says nothing to those who may not see it. */
export function UninstallFeedback() {
  const api = useUninstallFeedbackReader();
  const t = useTranslations("admin");
  const format = useFormatter();
  const { data: answers } = useQuery({
    queryKey: [...OWN, "uninstall-feedback"],
    queryFn: ({ signal }) => api.getUninstallFeedback(signal),
  });
  if (!answers) return null;

  return (
    <section className="mt-12">
      <h2 className="text-2xl font-semibold">{t("uninstalls")}</h2>
      {answers.length === 0 && <p className="mt-4 text-muted">{t("empty")}</p>}
      <ul className="mt-4 grid gap-4">
        {answers.map(({ id, text, locale, createdAt }) => (
          <li key={id} className={`${card} p-5 break-words`}>
            <p className="text-sm text-muted">
              {format.dateTime(new Date(createdAt), { dateStyle: "medium", timeStyle: "short" })}
              {locale && ` · ${locale}`}
            </p>
            <p dir="auto" className="mt-1 whitespace-pre-wrap">
              {text}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
