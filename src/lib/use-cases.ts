export const USE_CASES = [
  "audiobooks",
  "customer-support",
  "video-and-games",
  "assistants",
  "content-creators",
  "advertising",
] as const;

export type UseCase = (typeof USE_CASES)[number];
