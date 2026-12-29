import { useTranslations } from "next-intl";
import { Icon } from "@/components/icons";
import type { PlanLimits } from "@/lib/models";

/** What comes with a plan besides its tokens. The numbers are those the server checks. */
export function Features({ limits, isFree = false }: { limits: PlanLimits; isFree?: boolean }) {
  const t = useTranslations("pricing.features");
  const features = [
    ...(isFree ? (["cloning", "readyVoices", "languages", "mp3"] as const) : (["allFree"] as const)).map((key) => t(key)),
    ...(["voices", "projects", "activeJobs"] as const).map((key) => t(key, { count: limits[key] })),
    ...(limits.severalTexts ? [t("severalTexts")] : []),
    ...(limits.api ? ["REST API · MCP"] : []),
    ...(limits.trainings ? [t("trainings", { count: limits.trainings })] : []),
  ];

  return (
    <span role="list" className="grid gap-2 text-sm">
      {features.map((feature) => (
        <span key={feature} role="listitem" className="flex gap-2">
          <Icon name="save" className="mt-0.5 size-4 text-accent" />
          <span className="min-w-0 wrap-break-word">{feature}</span>
        </span>
      ))}
    </span>
  );
}
