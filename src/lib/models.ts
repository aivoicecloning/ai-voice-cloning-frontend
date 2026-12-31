export type Session = {
  accountId?: string;
  trainingIncluded?: boolean;
  activeTrainingVoiceIds?: string[];
  /** Samples and texts may go to a partner service when our own servers fail. */
  allowExternal?: boolean;
  /** The REST API and MCP come with paid plans. */
  apiIncluded?: boolean;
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
export type VoiceOrder = { textIds: string[]; voiceId: string; language: string | null; seed?: number };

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
  /** Ordering with it again repeats the way of speaking. Old recordings do not have it. */
  seed?: number | null;
};

export type NewRecording = {
  voiceId: string;
  text: string;
  language: string | null;
  /** The default project when missing. */
  projectId?: string;
  /** The saved text to voice, which gets the new words. When missing, a text with the same words is found or added. */
  textId?: string;
  /** A new one when missing. */
  seed?: number;
};

/** What a person may do besides spending tokens. */
export type PlanLimits = { voices: number; projects: number; activeJobs: number; severalTexts: boolean; api?: boolean; trainings: number };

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
  /** The date of the terms the buyer has agreed to. */
  termsVersion: string;
  /** The words next to the ticked box, for the confirmation by email. */
  agreement: string;
};

/** A paid order the buyer can withdraw from, or has withdrawn from. */
export type Purchase = {
  id: string;
  packageId: string;
  tokens: number;
  /** Zero for a single purchase. */
  months: number;
  paidAt: string;
  withdrawnAt: string | null;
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

/** Why the extension was removed. */
export type UninstallFeedback = { id: string; text: string; locale: string | null; createdAt: string };

export type IssuedKey = { key: ApiKey; secret: string; webhookSecret?: string | null };
export type SupportRequest = { subject: string; message: string; email?: string; images: readonly File[] };
