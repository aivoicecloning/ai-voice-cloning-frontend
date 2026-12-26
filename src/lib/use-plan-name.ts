import { useTranslations } from "next-intl";

export function usePlanName() {
  const t = useTranslations("pricing.packages");
  type Key = Parameters<typeof t>[0];
  return (name: string) => t.has(name as Key) ? t(name as Key) : name;
}
