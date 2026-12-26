export type Session = {
  accountId?: string;
  trainingIncluded?: boolean;
  activeTrainingVoiceIds?: string[];
  isGuest: boolean;
  email: string | null;
  displayName: string | null;
  balance: number;
  maxCharacters: number;
  isAdmin: boolean;
  subscription: Subscription | null;
};

export type Subscription = {
  packageId: string;
  monthlyTokens: number;
  tokensLeft: number;
  /** When the tokens become full again without another payment. */
  refillsAt: string | null;
  paidUntil: string;
  isCanceled: boolean;
};

export type SignInMethod = "google" | "telegram";

/** Google gives an access token to the window opened by our button and an ID token to its own offer. */
export type SignInToken = { idToken: string } | { accessToken: string };

export type Voice = {
  id: string;
  name: string;
  language: string;
  isPreset: boolean;
  /** An answer kept from before an update of the server does not have it. */
  isTrained?: boolean;
};

/** How the voice learns from a long recording. */
export type VoiceTraining = {
  /** The person may start one now. */
  isAllowed: boolean;
  unavailableCode?: string | null;
  latest: {
    status: "queued" | "running" | "completed" | "failed" | "cancelled";
    errorCode: string | null;
    createdAt: string;
  } | null;
};

export type ApiKey = {
  id: string;
  name: string;
  prefix: string;
  canCreate: boolean;
  createdAt: string;
  canReadLibrary: boolean;
  canManage: boolean;
  tokenLimit: number | null;
  tokensSpent: number;
  tokensRefunded: number;
  orders: number;
  lastUsedAt: string | null;
  webhookUrl: string | null;
};

export type NewApiKey = {
  name: string;
  canCreate: boolean;
  canReadLibrary: boolean;
  canManage: boolean;
  tokenLimit: number | null;
  webhookUrl: string | null;
};

export type NewVoice = {
  name: string;
  language: string;
  recording: File;
  transcript: string;
  consentConfirmed: boolean;
};

export type Project = {
  id: string;
  name: string;
  isDefault: boolean;
  /** Another one after every change of the texts or the recordings. Only the list of projects has it. */
  version?: string;
};

export type RecordingStatus = "queued" | "running" | "completed" | "failed";

/** A text of a project. It can be voiced many times. */
export type SavedText = {
  id: string;
  /** Missing until the person names the text. */
  name: string | null;
  text: string;
};

/** How to voice several saved texts at once. Those that already have recordings get one more. */
export type VoiceOrder = { textIds: string[]; voiceId: string; language: string | null };

export type Recording = {
  id: string;
  projectId: string;
  textId: string;
  /** Missing until the person names the recording. */
  name: string | null;
  /** What the text is called now. */
  title: string;
  /** Counts the recordings of the text in this language. */
  number: number;
  voiceName: string;
  text: string;
  translatedText: string | null;
  language: string;
  status: RecordingStatus;
  cost: number;
  usedFallback: boolean;
  errorCode: string | null;
  createdAt: string;
};

export type NewRecording = {
  voiceId: string;
  text: string;
  language: string | null;
  /** The default project when missing. */
  projectId?: string;
  /** The saved text to voice, which gets the new words. When missing, a text with the same words is found or added. */
  textId?: string;
};

/** What a person may do besides spending tokens. */
export type PlanLimits = { voices: number; projects: number; activeJobs: number; severalTexts: boolean; trainings: number };

export type TokenPackage = {
  id: string;
  /** Every month for a subscription. */
  tokens: number;
  /** For how many months one payment pays, 0 for a single purchase. */
  months: number;
  price: number;
  /** The main currency, in which the price is. */
  currency: string;
  /** By currency. An answer kept from before an update of the server does not have it. */
  prices?: Partial<Record<string, number>>;
  acceptsPromo: boolean;
  limits: PlanLimits;
};

export type NewOrder = {
  packageId: string;
  /** The main one when missing. */
  currency?: string;
  promoCode?: string;
  /** Where the person comes back to after the payment. */
  returnPath: string;
  /** Only when the account has no email address or has one that is refused. */
  email?: string;
  locale: string;
};

/** Whether it is paid is decided by the backend. "refused" means that the last attempt has failed. */
export type Order = { state: "pending" | "paid" | "refused"; tokens: number; isTest: boolean };

export type RecordingPage = { items: Recording[]; total: number };

export type RecordingFilter = {
  textId?: string;
  /** Part of the name, of the text, of its name, of its translation or of the name of the voice. */
  search?: string;
};

/** How long a name may be: of a project or a text, and of a recording, which has more to tell. */
export const NAME_LENGTH = 60;
export const RECORDING_NAME_LENGTH = 100;

/** As many as the server gives at once. */
export const RECORDINGS_PAGE = 50;

type NamedCount = { name: string; count: number };

export type AnalyticsPeriod = { days?: number; from?: string; to?: string };

export type AnalyticsSummary = {
  days: { date: string; visitors: number; pageViews: number }[];
  events: NamedCount[];
  pages: NamedCount[];
  referrers: NamedCount[];
};

export type AnalyticsUsersFilter = { user?: string; ip?: string; country?: string; tool?: string };

export type AnalyticsUserRow = {
  actorId: string;
  email: string | null;
  ipAddress: string | null;
  country: string | null;
  pageViews: number;
  events: number;
  tools: NamedCount[];
  firstSeen: string;
  lastSeen: string;
};

export type AnalyticsUsersSummary = {
  rows: AnalyticsUserRow[];
  total: number;
  countries: NamedCount[];
  tools: NamedCount[];
};

export type SupportMessage = {
  id: string;
  email: string;
  subject: string;
  text: string;
  /** How many there are. */
  images: number;
  createdAt: string;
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

/** The website does not ask for permission to use partner services, so nothing is sent to them. */
const OWN_SERVERS = { allowExternal: false };

function analyticsQuery(period: AnalyticsPeriod, filter: AnalyticsUsersFilter = {}): URLSearchParams {
  const query = new URLSearchParams();
  if (period.from && period.to) {
    query.set("from", period.from);
    query.set("to", period.to);
  } else {
    query.set("days", String(period.days ?? 30));
  }

  for (const [name, value] of Object.entries(filter)) {
    if (value) query.set(name, value);
  }
  return query;
}

export const api = {
  getSession: () => request<Session | null>("GET", "session"),
  startSession: () => request<Session>("POST", "session"),
  signIn: (method: SignInMethod, token: SignInToken) => request<Session>("POST", `session/${method}`, token),
  signOut: () => request<null>("DELETE", "session"),
  deleteAccount: () => request<null>("DELETE", "session/account"),

  listKeys: () => request<ApiKey[]>("GET", "keys"),
  issueKey: (key: NewApiKey) => request<{ key: ApiKey; secret: string; webhookSecret?: string | null }>("POST", "keys", key),
  revokeKey: (id: string) => request<null>("DELETE", `keys/${id}`),

  /** What voices speak. */
  getLanguages: () => request<string[]>("GET", "languages"),
  /** What a text can be translated into. */
  getTranslationLanguages: () => request<string[]>("GET", "languages/translation"),
  getVoices: () => request<Voice[]>("GET", "voices"),
  createVoice: (voice: NewVoice) => request<Voice>("POST", "voices", toForm(voice)),
  deleteVoice: (id: string) => request<null>("DELETE", `voices/${id}`),
  getTraining: (voiceId: string) => request<VoiceTraining>("GET", `voices/${voiceId}/training`),
  /** Only with the consent of the speaker. */
  trainVoice: (voiceId: string, recording: File, consentConfirmed: boolean) => {
    const form = new FormData();
    form.set("recording", recording);
    form.set("consentConfirmed", String(consentConfirmed));
    return request<VoiceTraining["latest"]>("POST", `voices/${voiceId}/training`, form);
  },
  stopTraining: (voiceId: string) => request<null>("DELETE", `voices/${voiceId}/training`),
  sampleUrl: (id: string) => `/api/voices/${id}/sample`,

  getProjects: async () => {
    const projects = await request<Project[]>("GET", "projects");
    // The server calls it just "Default".
    return projects.map((project) => (project.isDefault ? { ...project, name: "Default Project" } : project));
  },
  createProject: (name: string) => request<Project>("POST", "projects", { name }),
  renameProject: (id: string, name: string) => request<Project>("PUT", `projects/${id}`, { name }),
  deleteProject: (id: string) => request<null>("DELETE", `projects/${id}`),
  getSavedTexts: (projectId: string) => request<SavedText[]>("GET", `projects/${projectId}/texts?all=true`),
  addText: (projectId: string, text: string) => request<SavedText>("POST", `projects/${projectId}/texts`, { text }),
  changeSavedText: (projectId: string, id: string, text: string) =>
    request<SavedText>("PUT", `projects/${projectId}/texts/${id}`, { text }),
  renameSavedText: (projectId: string, id: string, name: string) =>
    request<SavedText>("PUT", `projects/${projectId}/texts/${id}/name`, { name }),
  deleteSavedText: (projectId: string, id: string) => request<null>("DELETE", `projects/${projectId}/texts/${id}`),
  mergeSavedTexts: (projectId: string, textIds: string[]) =>
    request<SavedText>("POST", `projects/${projectId}/texts/merge`, { textIds }),
  voiceSavedTexts: (projectId: string, order: VoiceOrder) =>
    request<Recording[]>("POST", `projects/${projectId}/texts/voice`, { ...order, again: true, ...OWN_SERVERS }),

  /** Without a text returns the recordings of the whole project, without a project those of the default one. */
  getRecordings: (skip: number, projectId?: string, { textId, search }: RecordingFilter = {}) => {
    const query = new URLSearchParams({ skip: String(skip), take: String(RECORDINGS_PAGE) });
    if (textId) query.set("textId", textId);
    else if (projectId) query.set("projectId", projectId);
    if (search) query.set("search", search);
    return request<RecordingPage>("GET", `speech?${query}`);
  },
  getRecordingsById: (ids: string[]) =>
    request<RecordingPage>("GET", `speech?${new URLSearchParams(ids.map((id) => ["ids", id]))}`),
  createRecording: (recording: NewRecording) => request<Recording>("POST", "speech", { ...recording, ...OWN_SERVERS }),
  renameRecording: (id: string, name: string) => request<Recording>("PUT", `speech/${id}/name`, { name }),
  deleteRecording: (id: string) => request<null>("DELETE", `speech/${id}`),
  audioUrl: (id: string) => `/api/speech/${id}/audio`,

  getPackages: () => request<TokenPackage[]>("GET", "billing/packages"),
  /** The address opens the page where the card is entered. */
  createOrder: (order: NewOrder) => request<{ orderId: string; url: string }>("POST", "billing/orders", order),
  getOrder: (id: string) => request<Order>("GET", `billing/orders/${id}`),
  confirmTestPayment: (orderId: string) => request<null>("POST", `billing/orders/${orderId}/test-payment`),
  /** Stops the payments. The tokens stay until the end of the paid time. */
  cancelSubscription: () => request<null>("DELETE", "billing/subscription"),

  /** With "subject", "message", "images" and, when the account has no address, "email". */
  sendSupportMessage: (form: FormData) => request<null>("POST", "support", form),
  getSupportMessages: () => request<SupportMessage[]>("GET", "support"),
  supportImageUrl: (id: string, index: number) => `/api/support/${id}/images/${index}`,

  /** Two letters, or null when it is not known. */
  getRegion: () => request<{ country: string | null }>("GET", "region"),

  getAnalytics: (period: AnalyticsPeriod) => request<AnalyticsSummary>("GET", `analytics/summary?${analyticsQuery(period)}`),
  getAnalyticsUsers: (period: AnalyticsPeriod, filter: AnalyticsUsersFilter) =>
    request<AnalyticsUsersSummary>("GET", `analytics/users?${analyticsQuery(period, filter)}`),
};
