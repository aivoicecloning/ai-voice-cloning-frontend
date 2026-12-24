import { useLocale } from "next-intl";
import { useCallback } from "react";
import { isCountingAllowed, VISITOR_KEY } from "@/features/consent/consent";
import { usePathname } from "@/i18n/navigation";

type EventName = "page_view" | "voice_created" | "speech_created" | "signed_in" | "package_ordered";

function getVisitorId(): string {
  const saved = localStorage.getItem(VISITOR_KEY);
  if (saved) return saved;
  const created = crypto.randomUUID();
  localStorage.setItem(VISITOR_KEY, created);
  return created;
}

function getExternalReferrer(): string | null {
  return document.referrer && new URL(document.referrer).host !== location.host ? document.referrer : null;
}

export function useTrack() {
  const locale = useLocale();
  const path = usePathname();
  return useCallback(
    (name: EventName) => {
      if (!isCountingAllowed()) return;
      const event = { name, path, locale, referrer: getExternalReferrer(), visitorId: getVisitorId() };
      const body = new Blob([JSON.stringify(event)], { type: "application/json" });
      navigator.sendBeacon("/api/analytics/events", body);
    },
    [locale, path],
  );
}
