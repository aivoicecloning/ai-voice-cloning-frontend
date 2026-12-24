"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useConsent } from "./consent";

type Props = { checked?: boolean; onChange?: (isChecked: boolean) => void };

/** The law of Russia wants a separate agreement in every form that takes personal data. Elsewhere there is nothing. */
export function PersonalDataCheckbox({ checked, onChange }: Props) {
  const t = useTranslations("consent");
  const { isRussia } = useConsent();
  if (!isRussia) return null;

  return (
    <label className="flex gap-3 text-start text-[15px]">
      <input
        type="checkbox"
        required
        checked={checked}
        onChange={onChange && ((event) => onChange(event.target.checked))}
        className="mt-1 size-4 shrink-0 accent-accent"
      />
      <span>
        {t.rich("personalData", {
          link: (text) => (
            <Link href="/privacy" target="_blank" prefetch={false} className="text-accent underline underline-offset-2">
              {text}
            </Link>
          ),
        })}
      </span>
    </label>
  );
}
