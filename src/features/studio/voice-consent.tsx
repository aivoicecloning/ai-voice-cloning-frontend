import { useTranslations } from "next-intl";
import { ConsentCheckbox, documentLinks } from "@/features/consent/consent-checkbox";

/** Without it no voice is copied or trained. */
export function VoiceConsent() {
  const t = useTranslations("newVoice");
  const tErrors = useTranslations("errors");
  return (
    <ConsentCheckbox name="consent" error={tErrors("consent_required")}>
      {t.rich("consent", documentLinks)}
    </ConsentCheckbox>
  );
}
