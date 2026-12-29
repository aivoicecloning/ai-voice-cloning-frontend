/** Set at build time, see .env.example. */
export const site = {
  name: process.env.NEXT_PUBLIC_SITE_NAME || "Voice Cloning",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  sourceUrl: process.env.NEXT_PUBLIC_SOURCE_URL || "",
  googleClientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "",
  telegramClientId: process.env.NEXT_PUBLIC_TELEGRAM_CLIENT_ID || "",
};

/** The browser extension. The store gives the identifier. */
export const extension = {
  name: "AI Voice Cloning",
  storeUrl: "https://chromewebstore.google.com/detail/hgokaclcmmgklkhoojpniamomgbmmgfb",
};

/** The person behind the service: shown on the About page and described to search engines. */
export const author = {
  name: "Vladimir Chernetsov",
  links: [
    { name: "LinkedIn", url: "https://www.linkedin.com/in/vladimirchernetsov/" },
    { name: "Substack", url: "https://vladcher.substack.com" },
  ],
};

/** Mirrors the Billing and Speech settings of the backend. */
export const FREE_LIMITS = {
  signUpTokens: 300,
  characters: 5000,
  voices: 2,
  projects: 3,
  activeJobs: 1,
  severalTexts: false,
  api: false,
  trainings: 0,
};
