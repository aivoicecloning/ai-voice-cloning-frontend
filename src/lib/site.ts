/** Set at build time, see .env.example. */
export const site = {
  name: process.env.NEXT_PUBLIC_SITE_NAME || "Voice Cloning",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  sourceUrl: process.env.NEXT_PUBLIC_SOURCE_URL || "",
  googleClientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "",
  telegramClientId: process.env.NEXT_PUBLIC_TELEGRAM_CLIENT_ID || "",
};

/** Mirrors the Billing and Speech settings of the backend. */
export const FREE_LIMITS = { signUpTokens: 3000, characters: 5000 };
