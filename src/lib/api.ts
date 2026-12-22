export type Session = {
  isGuest: boolean;
  email: string | null;
  displayName: string | null;
  balance: number;
  maxCharacters: number;
  isAdmin: boolean;
};

export type Voice = { id: string; name: string; language: string; isPreset: boolean };

export type NewVoice = {
  name: string;
  language: string;
  recording: File;
  transcript: string;
  consentConfirmed: boolean;
};

export type Recording = {
  id: string;
  voiceName: string;
  text: string;
  translatedText: string | null;
  language: string;
  status: "queued" | "running" | "completed" | "failed";
  cost: number;
  usedFallback: boolean;
  errorCode: string | null;
  createdAt: string;
};

export type NewRecording = { voiceId: string; text: string; language: string | null; allowExternal: boolean };

export type TokenPackage = { id: string; tokens: number; price: number; currency: string };

type NamedCount = { name: string; count: number };

export type AnalyticsSummary = {
  days: { date: string; visitors: number; pageViews: number }[];
  events: NamedCount[];
  pages: NamedCount[];
  referrers: NamedCount[];
};

export class ApiError extends Error {
  /** The code selects the text in messages/<locale>/ui.json, section "errors". */
  constructor(readonly code: string) {
    super(code);
  }
}

async function request<T>(method: string, path: string, body?: object): Promise<T> {
  const isForm = body instanceof FormData;
  let response: Response;
  try {
    response = await fetch(`/api/${path}`, {
      method,
      headers: body && !isForm ? { "Content-Type": "application/json" } : undefined,
      body: isForm ? body : body && JSON.stringify(body),
    });
  } catch {
    throw new ApiError("network");
  }
  if (response.status === 204) return null as T;
  if (response.ok) return response.json();
  if (response.status === 429) throw new ApiError("rate_limited");
  const problem = await response.json().catch(() => null);
  throw new ApiError(problem?.code ?? "unknown");
}

function toForm(voice: NewVoice): FormData {
  const form = new FormData();
  form.set("name", voice.name);
  form.set("language", voice.language);
  form.set("recording", voice.recording);
  form.set("transcript", voice.transcript);
  form.set("consentConfirmed", String(voice.consentConfirmed));
  return form;
}

export const api = {
  getSession: () => request<Session | null>("GET", "session"),
  startSession: () => request<Session>("POST", "session"),
  signInWithGoogle: (idToken: string) => request<Session>("POST", "session/google", { idToken }),
  signOut: () => request<null>("DELETE", "session"),
  deleteAccount: () => request<null>("DELETE", "session/account"),

  getLanguages: () => request<string[]>("GET", "languages"),
  getVoices: () => request<Voice[]>("GET", "voices"),
  createVoice: (voice: NewVoice) => request<Voice>("POST", "voices", toForm(voice)),
  deleteVoice: (id: string) => request<null>("DELETE", `voices/${id}`),
  sampleUrl: (id: string) => `/api/voices/${id}/sample`,

  getRecordings: (take: number) => request<{ items: Recording[]; total: number }>("GET", `speech?take=${take}`),
  createRecording: (recording: NewRecording) => request<Recording>("POST", "speech", recording),
  deleteRecording: (id: string) => request<null>("DELETE", `speech/${id}`),
  audioUrl: (id: string) => `/api/speech/${id}/audio`,

  getPackages: () => request<TokenPackage[]>("GET", "billing/packages"),
  createOrder: (packageId: string, returnPath: string) =>
    request<{ orderId: string; url: string }>("POST", "billing/orders", { packageId, returnPath }),
  confirmTestPayment: (orderId: string) => request<null>("POST", `billing/orders/${orderId}/test-payment`),

  getAnalytics: (days: number) => request<AnalyticsSummary>("GET", `analytics/summary?days=${days}`),
};
