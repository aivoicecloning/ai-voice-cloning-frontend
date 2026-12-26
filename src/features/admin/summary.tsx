"use client";

import { useQuery } from "@tanstack/react-query";
import { useFormatter, useTranslations } from "next-intl";
import { type KeyboardEvent, useState } from "react";
import { card, field } from "@/components/styles";
import { useAnalyticsReader } from "@/lib/client-services";
import { failureCode } from "@/lib/failure";
import type { AnalyticsPeriod } from "@/lib/models";
import { OWN } from "@/lib/queries";
import { useErrorText } from "@/lib/use-error-text";
import { UsersAnalytics } from "./users";

const DAYS = 30;

type Tab = "site" | "users";
type PeriodMode = "last" | "custom";
type CustomPeriod = { from: string; to: string };

export function Summary() {
  const t = useTranslations("admin");
  const [tab, setTab] = useState<Tab>("site");
  const [mode, setMode] = useState<PeriodMode>("last");
  const [custom, setCustom] = useState<CustomPeriod>({ from: "", to: "" });
  const period: AnalyticsPeriod = mode === "last" ? { days: DAYS } : custom;

  function chooseCustom() {
    setCustom((current) => (current.from && current.to ? current : defaultCustomPeriod()));
    setMode("custom");
  }

  function chooseWithKeyboard(event: KeyboardEvent<HTMLDivElement>) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const next: Tab = event.key === "Home" ? "site" : event.key === "End" ? "users" : tab === "site" ? "users" : "site";
    setTab(next);
    document.getElementById(`${next}-tab`)?.focus();
  }

  return (
    <div className="mt-6">
      <div className="relative z-10 -mb-px flex px-3" role="tablist" aria-label={t("title")} onKeyDown={chooseWithKeyboard}>
        <TabButton id="site-tab" controls="site-panel" isActive={tab === "site"} onClick={() => setTab("site")}>
          {t("title")}
        </TabButton>
        <TabButton id="users-tab" controls="users-panel" isActive={tab === "users"} onClick={() => setTab("users")}>
          {t("usersTab")}
        </TabButton>
      </div>

      <div className={`${card} p-4 sm:p-5`}>
        <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
          <div className="flex flex-wrap gap-2">
            <ChoiceButton isActive={mode === "last"} onClick={() => setMode("last")}>
              {t("period", { days: DAYS })}
            </ChoiceButton>
            <ChoiceButton isActive={mode === "custom"} onClick={chooseCustom}>
              {t("customPeriod")}
            </ChoiceButton>
          </div>
          {mode === "custom" && (
            <>
              <DateField
                label={t("from")}
                value={custom.from}
                max={custom.to || today()}
                onChange={(from) =>
                  setCustom((current) => ({ from, to: current.to && current.to >= from ? current.to : from }))
                }
              />
              <DateField
                label={t("to")}
                value={custom.to}
                max={today()}
                onChange={(to) =>
                  setCustom((current) => ({ from: current.from && current.from <= to ? current.from : to, to }))
                }
              />
            </>
          )}
        </div>

        <div role="tabpanel" id={tab === "site" ? "site-panel" : "users-panel"} aria-labelledby={`${tab}-tab`}>
          {tab === "site" ? <SiteStatistics period={period} /> : <UsersAnalytics period={period} />}
        </div>
      </div>
    </div>
  );
}

function SiteStatistics({ period }: { period: AnalyticsPeriod }) {
  const api = useAnalyticsReader();
  const t = useTranslations("admin");
  const format = useFormatter();
  const errorText = useErrorText();
  const { data, error } = useQuery({
    queryKey: [...OWN, "analytics", "site", period],
    queryFn: ({ signal }) => api.getAnalytics(period, signal),
    enabled: isCompletePeriod(period),
  });

  if (error) {
    const isForbidden = ["unknown", "session_required"].includes(failureCode(error));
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
    <div className="mt-4 grid gap-4 lg:grid-cols-2">
      <Table head={[t("day"), t("visitors"), t("views")]} rows={days} empty={t("empty")} />
      <Table head={[t("pages"), t("views")]} rows={counts(data.pages)} empty={t("empty")} />
      <Table head={[t("events"), ""]} rows={counts(data.events)} empty={t("empty")} />
      <Table head={[t("referrers"), t("views")]} rows={counts(data.referrers)} empty={t("empty")} />
    </div>
  );
}

function TabButton({
  id,
  controls,
  isActive,
  onClick,
  children,
}: {
  id: string;
  controls: string;
  isActive: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      role="tab"
      id={id}
      aria-controls={controls}
      aria-selected={isActive}
      onClick={onClick}
      className={`relative rounded-t-xl border px-5 py-2 font-medium transition-colors ${
        isActive
          ? "z-10 border-line border-b-surface bg-surface text-ink"
          : "border-line bg-bg text-muted hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

function ChoiceButton({
  isActive,
  onClick,
  children,
}: {
  isActive: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={isActive}
      onClick={onClick}
      className={`rounded-md border px-2.5 py-1 text-sm font-medium transition-colors ${
        isActive ? "border-accent bg-accent-soft text-ink" : "border-line bg-surface text-muted hover:border-accent hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

function DateField({
  label,
  value,
  max,
  onChange,
}: {
  label: string;
  value: string;
  max: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid w-40 gap-1 text-sm text-muted">
      {label}
      <input type="date" value={value} max={max} onChange={(event) => onChange(event.target.value)} className={field} />
    </label>
  );
}

function isCompletePeriod(period: AnalyticsPeriod): boolean {
  return period.days !== undefined || Boolean(period.from && period.to);
}

function defaultCustomPeriod(): CustomPeriod {
  const end = new Date();
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - (DAYS - 1));
  return { from: isoDay(start), to: isoDay(end) };
}

function today(): string {
  return isoDay(new Date());
}

function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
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
