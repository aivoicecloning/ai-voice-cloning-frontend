"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useFormatter, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { card, field } from "@/components/styles";
import { useAnalyticsReader } from "@/lib/client-services";
import { failureCode } from "@/lib/failure";
import type { AnalyticsPeriod, AnalyticsUserRow } from "@/lib/models";
import { OWN } from "@/lib/queries";
import { useErrorText } from "@/lib/use-error-text";

const PAUSE_MS = 300;

export function UsersAnalytics({ period }: { period: AnalyticsPeriod }) {
  const api = useAnalyticsReader();
  const t = useTranslations("admin");
  const format = useFormatter();
  const errorText = useErrorText();
  const [typedUser, setTypedUser] = useState("");
  const [typedIp, setTypedIp] = useState("");
  const [country, setCountry] = useState("");
  const [tool, setTool] = useState("");
  const user = useDebounced(typedUser);
  const ip = useDebounced(typedIp);
  const filter = { user: user || undefined, ip: ip || undefined, country: country || undefined, tool: tool || undefined };
  const { data, error, isFetching } = useQuery({
    queryKey: [...OWN, "analytics", "users", period, filter],
    queryFn: ({ signal }) => api.getAnalyticsUsers(period, filter, signal),
    enabled: isCompletePeriod(period),
    placeholderData: keepPreviousData,
  });
  const tools = data?.tools ?? [];
  const toolOptions = tool && !tools.some(({ name }) => name === tool) ? [{ name: tool, count: 0 }, ...tools] : tools;
  const countries = data?.countries ?? [];
  const countryOptions =
    country && !countries.some(({ name }) => name === country) ? [{ name: country, count: 0 }, ...countries] : countries;

  return (
    <>
      <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <label className="grid gap-1 text-sm text-muted">
          {t("user")}
          <input
            type="search"
            value={typedUser}
            onChange={(event) => setTypedUser(event.target.value)}
            placeholder={t("userFilter")}
            className={field}
          />
        </label>
        <label className="grid gap-1 text-sm text-muted">
          {t("ip")}
          <input
            type="search"
            value={typedIp}
            onChange={(event) => setTypedIp(event.target.value)}
            placeholder={t("ipFilter")}
            className={field}
          />
        </label>
        <label className="grid gap-1 text-sm text-muted">
          {t("country")}
          <select value={country} onChange={(event) => setCountry(event.target.value)} className={field}>
            <option value="">{t("allCountries")}</option>
            {countryOptions.map(({ name, count }) => (
              <option key={name} value={name}>
                {name} · {count}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-sm text-muted">
          {t("tool")}
          <select value={tool} onChange={(event) => setTool(event.target.value)} className={field}>
            <option value="">{t("allTools")}</option>
            {toolOptions.map(({ name, count }) => (
              <option key={name} value={name}>
                {toolName(t, name)} · {count}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error ? (
        <p className="mt-6 text-muted">{errorMessage(error, t, errorText)}</p>
      ) : !data ? null : (
        <>
          <div className={`${card} mt-4 overflow-x-auto p-5`} aria-busy={isFetching}>
            <table className="w-full min-w-[72rem] text-start tabular-nums">
              <thead className="text-muted">
                <tr>
                  <th className="pb-2 font-medium">{t("user")}</th>
                  <th className="pb-2 font-medium">{t("ip")}</th>
                  <th className="pb-2 font-medium">{t("country")}</th>
                  {toolOptions.map(({ name }) => (
                    <th key={name} className="pb-2 text-end font-medium">
                      {toolName(t, name)}
                    </th>
                  ))}
                  <th className="pb-2 text-end font-medium">{t("views")}</th>
                  <th className="pb-2 text-end font-medium">{t("events")}</th>
                  <th className="pb-2 text-end font-medium">{t("lastSeen")}</th>
                </tr>
              </thead>
              <tbody>
                {data.rows.map((row) => (
                  <tr key={`${row.actorId}:${row.ipAddress}:${row.country}`} className="border-t border-line">
                    <td className="max-w-72 py-2 pe-4">
                      <span className="block truncate font-medium" title={row.email ?? row.actorId}>
                        {row.email ?? `${t("guest")} ${row.actorId.slice(0, 8)}`}
                      </span>
                      {row.email && (
                        <span className="block truncate text-xs text-muted" title={row.actorId}>
                          {row.actorId}
                        </span>
                      )}
                    </td>
                    <td className="py-2 pe-4">{row.ipAddress ?? "—"}</td>
                    <td className="py-2 pe-4">{row.country ?? "—"}</td>
                    {toolOptions.map(({ name }) => (
                      <td key={name} className="py-2 text-end">
                        {countOf(row, name)}
                      </td>
                    ))}
                    <td className="py-2 text-end">{row.pageViews}</td>
                    <td className="py-2 text-end">{row.events}</td>
                    <td className="py-2 text-end whitespace-nowrap">
                      {format.dateTime(new Date(row.lastSeen), { dateStyle: "medium", timeStyle: "short" })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {data.rows.length === 0 && <p className="text-muted">{t("empty")}</p>}
          </div>
          {data.rows.length < data.total && (
            <p className="mt-2 text-sm text-muted">{t("limited", { shown: data.rows.length, total: data.total })}</p>
          )}
        </>
      )}
    </>
  );
}

function isCompletePeriod(period: AnalyticsPeriod): boolean {
  return period.days !== undefined || Boolean(period.from && period.to);
}

function useDebounced(typed: string): string {
  const [value, setValue] = useState(typed.trim());
  useEffect(() => {
    const timer = setTimeout(() => setValue(typed.trim()), PAUSE_MS);
    return () => clearTimeout(timer);
  }, [typed]);
  return value;
}

function countOf(row: AnalyticsUserRow, tool: string): number {
  return row.tools.find(({ name }) => name === tool)?.count ?? 0;
}

function toolName(t: ReturnType<typeof useTranslations>, name: string): string {
  if (name === "voice_created") return t("voiceCreated");
  if (name === "speech_created") return t("speechCreated");
  return name;
}

function errorMessage(error: unknown, t: ReturnType<typeof useTranslations>, errorText: (error: unknown) => string) {
  const isForbidden = ["unknown", "session_required"].includes(failureCode(error));
  return isForbidden ? t("forbidden") : errorText(error);
}
