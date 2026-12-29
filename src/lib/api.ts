import type {
  Session,
  SignInMethod,
  SignInToken,
  Voice,
  VoiceTraining,
  ApiKey,
  NewApiKey,
  NewVoice,
  Project,
  SavedText,
  VoiceOrder,
  Recording,
  NewRecording,
  TokenPackage,
  NewOrder,
  Order,
  Purchase,
  RecordingPage,
  RecordingFilter,
  AnalyticsPeriod,
  AnalyticsSummary,
  AnalyticsUsersFilter,
  AnalyticsUsersSummary,
  SupportMessage,
  UninstallFeedback,
  IssuedKey,
} from "./models";
import { RECORDINGS_PAGE } from "./models";
import { createRequest, type Fetch } from "./http";
import { catalogData, issuedKey, orderData, recordingPage, sessionData } from "./decode";
import type { ClientApi } from "./contracts";

function toForm(voice: NewVoice): FormData {
  const form = new FormData();
  form.set("name", voice.name);
  form.set("language", voice.language);
  form.set("recording", voice.recording);
  form.set("consentConfirmed", String(voice.consentConfirmed));
  return form;
}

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

export function createApi(fetcher: Fetch): ClientApi {
  const request = createRequest(fetcher);
  const empty = (method: string, path: string, body?: object) =>
    request<null>(method, path, body, undefined, undefined, () => null);
  return {
    getSession: (signal) => request<Session | null>("GET", "session", undefined, signal, sessionData, () => null),
    signIn: (method: SignInMethod, token: SignInToken) => request<Session>("POST", `session/${method}`, token, undefined, sessionData),
    signOut: () => empty("DELETE", "session"),
    deleteAccount: () => empty("DELETE", "session/account"),
    /** Whether samples and texts may go to a partner service when our own servers fail. */
    allowExternal: (isAllowed: boolean) =>
      request<Session>("PUT", "session/external-consent", { isAllowed }, undefined, sessionData),

    listKeys: (signal) => request<ApiKey[]>("GET", "keys", undefined, signal),
    issueKey: (key: NewApiKey) => request<IssuedKey>("POST", "keys", key, undefined, issuedKey),
    revokeKey: (id: string) => empty("DELETE", `keys/${id}`),

    /** What voices speak. */
    getLanguages: (signal) => request<string[]>("GET", "languages", undefined, signal),
    /** What a text can be translated into. */
    getTranslationLanguages: (signal) => request<string[]>("GET", "languages/translation", undefined, signal),
    getVoices: (signal) => request<Voice[]>("GET", "voices", undefined, signal),
    createVoice: (voice: NewVoice) => request<Voice>("POST", "voices", toForm(voice)),
    deleteVoice: (id: string) => empty("DELETE", `voices/${id}`),
    getTraining: (voiceId: string, signal) => request<VoiceTraining>("GET", `voices/${voiceId}/training`, undefined, signal),
    /** Only with the consent of the speaker. */
    trainVoice: (voiceId: string, recording: File, consentConfirmed: boolean) => {
      const form = new FormData();
      form.set("recording", recording);
      form.set("consentConfirmed", String(consentConfirmed));
      return request<VoiceTraining["latest"]>("POST", `voices/${voiceId}/training`, form);
    },
    stopTraining: (voiceId: string) => empty("DELETE", `voices/${voiceId}/training`),
    sampleUrl: (id: string) => `/api/voices/${id}/sample`,

    getProjects: (signal) => request<Project[]>("GET", "projects", undefined, signal),
    createProject: (name: string) => request<Project>("POST", "projects", { name }),
    renameProject: (id: string, name: string) => request<Project>("PUT", `projects/${id}`, { name }),
    deleteProject: (id: string) => empty("DELETE", `projects/${id}`),
    getSavedTexts: (projectId: string, signal) => request<SavedText[]>("GET", `projects/${projectId}/texts?all=true`, undefined, signal),
    addText: (projectId: string, text: string) => request<SavedText>("POST", `projects/${projectId}/texts`, { text }),
    changeSavedText: (projectId: string, id: string, text: string) =>
      request<SavedText>("PUT", `projects/${projectId}/texts/${id}`, { text }),
    renameSavedText: (projectId: string, id: string, name: string) =>
      request<SavedText>("PUT", `projects/${projectId}/texts/${id}/name`, { name }),
    deleteSavedText: (projectId: string, id: string) => empty("DELETE", `projects/${projectId}/texts/${id}`),
    mergeSavedTexts: (projectId: string, textIds: string[]) =>
      request<SavedText>("POST", `projects/${projectId}/texts/merge`, { textIds }),
    voiceSavedTexts: (projectId: string, order: VoiceOrder) =>
      request<Recording[]>("POST", `projects/${projectId}/texts/voice`, { ...order, again: true }),

    /** Without a text returns the recordings of the whole project, without a project those of the default one. */
    getRecordings: (skip: number, projectId?: string, { textId, search }: RecordingFilter = {}, signal?: AbortSignal) => {
      const query = new URLSearchParams({ skip: String(skip), take: String(RECORDINGS_PAGE) });
      if (textId) query.set("textId", textId);
      else if (projectId) query.set("projectId", projectId);
      if (search) query.set("search", search);
      return request<RecordingPage>("GET", `speech?${query}`, undefined, signal, recordingPage);
    },
    getRecordingsById: (ids: string[], signal) =>
      request<RecordingPage>("GET", `speech?${new URLSearchParams(ids.map((id) => ["ids", id]))}`, undefined, signal, recordingPage),
    createRecording: (recording: NewRecording) => request<Recording>("POST", "speech", recording),
    renameRecording: (id: string, name: string) => request<Recording>("PUT", `speech/${id}/name`, { name }),
    deleteRecording: (id: string) => empty("DELETE", `speech/${id}`),
    audioUrl: (id: string) => `/api/speech/${id}/audio`,

    getPackages: (signal) => request<TokenPackage[]>("GET", "billing/packages", undefined, signal, catalogData),
    /** The address opens the page where the card is entered. */
    createOrder: (order: NewOrder) => request<{ orderId: string; url: string }>("POST", "billing/orders", order),
    getOrder: (id: string, signal) => request<Order>("GET", `billing/orders/${id}`, undefined, signal, orderData),
    confirmTestPayment: (orderId: string) => empty("POST", `billing/orders/${orderId}/test-payment`),
    /** Stops the payments. The tokens stay until the end of the paid time. */
    cancelSubscription: () => empty("DELETE", "billing/subscription"),
    getPurchases: (signal) => request<Purchase[]>("GET", "billing/orders", undefined, signal),
    /** Withdraws from the contract. The money is returned by a person. */
    withdraw: (orderId: string, name: string, email: string) => empty("POST", `billing/orders/${orderId}/withdrawal`, { name, email }),

    /** With "subject", "message", "images" and, when the account has no address, "email". */
    sendSupportMessage: ({ subject, message, email, images }) => {
      const form = new FormData();
      form.set("subject", subject);
      form.set("message", message);
      if (email) form.set("email", email);
      for (const image of images) form.append("images", image);
      return empty("POST", "support", form);
    },
    getSupportMessages: (signal) => request<SupportMessage[]>("GET", "support", undefined, signal),
    supportImageUrl: (id: string, index: number) => `/api/support/${id}/images/${index}`,

    sendUninstallFeedback: (text: string, locale: string) => empty("POST", "uninstall-feedback", { text, locale }),
    getUninstallFeedback: (signal) => request<UninstallFeedback[]>("GET", "uninstall-feedback", undefined, signal),

    /** Two letters, or null when it is not known. */
    getRegion: (signal) => request<{ country: string | null }>("GET", "region", undefined, signal),

    getAnalytics: (period: AnalyticsPeriod, signal) => request<AnalyticsSummary>("GET", `analytics/summary?${analyticsQuery(period)}`, undefined, signal),
    getAnalyticsUsers: (period: AnalyticsPeriod, filter: AnalyticsUsersFilter, signal) =>
      request<AnalyticsUsersSummary>("GET", `analytics/users?${analyticsQuery(period, filter)}`, undefined, signal),
  };
}
