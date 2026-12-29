import { site } from "./site";

/** What the documents say about the seller. Read at build time, see .env.example. What is not set stays visible as [NAME]. */
export const LEGAL_DETAILS = {
  seller: process.env.LEGAL_SELLER || "[LEGAL_SELLER]",
  address: process.env.LEGAL_ADDRESS || "[LEGAL_ADDRESS]",
  /** The country whose law applies. */
  law: process.env.LEGAL_LAW || "[LEGAL_LAW]",
  subprocessors: process.env.LEGAL_SUBPROCESSORS || "[LEGAL_SUBPROCESSORS]",
  logDays: process.env.LEGAL_LOG_DAYS || "[LEGAL_LOG_DAYS]",
  voiceCheckDays: process.env.LEGAL_VOICE_CHECK_DAYS || "[LEGAL_VOICE_CHECK_DAYS]",
  supportEmail: site.email || "[NEXT_PUBLIC_CONTACT_EMAIL]",
  abuseEmail: process.env.LEGAL_ABUSE_EMAIL || site.email || "[LEGAL_ABUSE_EMAIL]",
};

export const fillLegalDetails = (text: string) =>
  text.replace(/\{(\w+)\}/g, (whole, name: string) => (name in LEGAL_DETAILS ? LEGAL_DETAILS[name as keyof typeof LEGAL_DETAILS] : whole));
