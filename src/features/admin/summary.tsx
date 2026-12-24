"use client";

import { useQuery } from "@tanstack/react-query";
import { useFormatter, useTranslations } from "next-intl";
import { card } from "@/components/styles";
import { api, ApiError } from "@/lib/api";
import { OWN } from "@/lib/queries";
import { useErrorText } from "@/lib/use-error-text";

const DAYS = 30;

export function Summary() {
  const t = useTranslations("admin");
  const format = useFormatter();
  const errorText = useErrorText();
  const { data, error } = useQuery({ queryKey: [...OWN, "analytics"], queryFn: () => api.getAnalytics(DAYS) });

  if (error) {
    const isForbidden = error instanceof ApiError && ["unknown", "session_required"].includes(error.code);
    return <p className="mt-6 text-muted">{isForbidden ? t("forbidden") : errorText(error)}</p>;
  }
  if (!data) return null;

  const days = data.days.map(({ date, visitors, pageViews }) => [
    format.dateTime(new Date(date), { day: "numeric", month: "long", timeZone: "UTC" }),
    visitors,
    pageViews,
  ]);
  const counts = (items: { name: string; count: number }[]) => items.map(({ name, count }) => [name, count]);

  return (
    <>
      <p className="mt-2 text-muted">{t("period", { days: DAYS })}</p>
      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <Table head={[t("day"), t("visitors"), t("views")]} rows={days} empty={t("empty")} />
        <Table head={[t("pages"), t("views")]} rows={counts(data.pages)} empty={t("empty")} />
        <Table head={[t("events"), ""]} rows={counts(data.events)} empty={t("empty")} />
        <Table head={[t("referrers"), t("views")]} rows={counts(data.referrers)} empty={t("empty")} />
      </div>
    </>
  );
}

function Table({ head, rows, empty }: { head: string[]; rows: (string | number)[][]; empty: string }) {
  return (
    <div className={`${card} p-5`}>
      <table className="w-full text-start tabular-nums [&_:is(td,th):not(:first-child)]:text-end">
        <thead className="text-muted">
          <tr>
            {head.map((title) => (
              <th key={title} className="pb-2 font-medium">
                {title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]} className="border-t border-line">
              {row.map((value, index) => (
                <td key={index} className="py-2">
                  {value}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && <p className="text-muted">{empty}</p>}
    </div>
  );
}
