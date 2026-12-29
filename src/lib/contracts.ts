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
  SupportRequest,
} from "./models";

export interface SessionApi {
  getSession: (signal?: AbortSignal) => Promise<Session | null>;
  signIn: (method: SignInMethod, token: SignInToken) => Promise<Session>;
  signOut: () => Promise<null>;
  deleteAccount: () => Promise<null>;
  allowExternal: (isAllowed: boolean) => Promise<Session>;
}

export interface KeysApi {
  listKeys: (signal?: AbortSignal) => Promise<ApiKey[]>;
  issueKey: (key: NewApiKey) => Promise<IssuedKey>;
  revokeKey: (id: string) => Promise<null>;
}

export interface LanguagesApi {
  getLanguages: (signal?: AbortSignal) => Promise<string[]>;
  getTranslationLanguages: (signal?: AbortSignal) => Promise<string[]>;
}

export interface VoicesApi {
  getVoices: (signal?: AbortSignal) => Promise<Voice[]>;
  createVoice: (voice: NewVoice) => Promise<Voice>;
  deleteVoice: (id: string) => Promise<null>;
}

export interface TrainingApi {
  getTraining: (voiceId: string, signal?: AbortSignal) => Promise<VoiceTraining>;
  trainVoice: (voiceId: string, recording: File, consentConfirmed: boolean) => Promise<VoiceTraining["latest"]>;
  stopTraining: (voiceId: string) => Promise<null>;
}

export interface Samples {
  sampleUrl: (id: string) => string;
}

export interface ProjectsApi {
  getProjects: (signal?: AbortSignal) => Promise<Project[]>;
  createProject: (name: string) => Promise<Project>;
  renameProject: (id: string, name: string) => Promise<Project>;
  deleteProject: (id: string) => Promise<null>;
}

export interface TextsApi {
  getSavedTexts: (projectId: string, signal?: AbortSignal) => Promise<SavedText[]>;
  addText: (projectId: string, text: string) => Promise<SavedText>;
  changeSavedText: (projectId: string, id: string, text: string) => Promise<SavedText>;
  renameSavedText: (projectId: string, id: string, name: string) => Promise<SavedText>;
  deleteSavedText: (projectId: string, id: string) => Promise<null>;
  mergeSavedTexts: (projectId: string, textIds: string[]) => Promise<SavedText>;
  voiceSavedTexts: (projectId: string, order: VoiceOrder) => Promise<Recording[]>;
}

export interface RecordingsReader {
  getRecordings: (skip: number, projectId?: string, filter?: RecordingFilter, signal?: AbortSignal) => Promise<RecordingPage>;
  getRecordingsById: (ids: string[], signal?: AbortSignal) => Promise<RecordingPage>;
}

export interface RecordingWriter {
  createRecording: (recording: NewRecording) => Promise<Recording>;
  renameRecording: (id: string, name: string) => Promise<Recording>;
  deleteRecording: (id: string) => Promise<null>;
}

export interface AudioUrls {
  audioUrl: (id: string) => string;
}

export interface BillingApi {
  getPackages: (signal?: AbortSignal) => Promise<TokenPackage[]>;
  createOrder: (order: NewOrder) => Promise<{ orderId: string; url: string; }>;
  getOrder: (id: string, signal?: AbortSignal) => Promise<Order>;
  confirmTestPayment: (orderId: string) => Promise<null>;
  cancelSubscription: () => Promise<null>;
  getPurchases: (signal?: AbortSignal) => Promise<Purchase[]>;
  withdraw: (orderId: string, name: string, email: string) => Promise<null>;
}

export interface SupportSender {
  sendSupportMessage: (input: SupportRequest) => Promise<null>;
}

export interface SupportReader {
  getSupportMessages: (signal?: AbortSignal) => Promise<SupportMessage[]>;
  supportImageUrl: (id: string, index: number) => string;
}

export interface UninstallFeedbackSender {
  sendUninstallFeedback: (text: string, locale: string) => Promise<null>;
}

export interface UninstallFeedbackReader {
  getUninstallFeedback: (signal?: AbortSignal) => Promise<UninstallFeedback[]>;
}

export interface RegionApi {
  getRegion: (signal?: AbortSignal) => Promise<{ country: string | null; }>;
}

export interface AnalyticsReader {
  getAnalytics: (period: AnalyticsPeriod, signal?: AbortSignal) => Promise<AnalyticsSummary>;
  getAnalyticsUsers: (period: AnalyticsPeriod, filter: AnalyticsUsersFilter, signal?: AbortSignal) => Promise<AnalyticsUsersSummary>;
}

export type LibraryApi = Omit<VoicesApi, "getVoices"> & Omit<TrainingApi, "getTraining"> &
  Omit<ProjectsApi, "getProjects"> & Omit<TextsApi, "getSavedTexts"> & RecordingWriter &
  Pick<RecordingsReader, "getRecordingsById">;

export type ReadApi = LanguagesApi & Pick<VoicesApi, "getVoices"> & Pick<TrainingApi, "getTraining"> &
  Pick<ProjectsApi, "getProjects"> & Pick<TextsApi, "getSavedTexts"> & Pick<RecordingsReader, "getRecordings"> &
  Pick<BillingApi, "getPackages">;

export type ClientApi = SessionApi & ReadApi & LibraryApi & KeysApi & Samples & AudioUrls &
  BillingApi & SupportSender & SupportReader &
  UninstallFeedbackSender & UninstallFeedbackReader & RegionApi & AnalyticsReader;
