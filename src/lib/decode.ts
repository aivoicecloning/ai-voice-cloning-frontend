import { ApiError } from "./failure";
import type { IssuedKey, Order, RecordingPage, Session, TokenPackage } from "./models";

function check(condition: unknown): asserts condition {
  if (!condition) throw new ApiError("invalid_response");
}

const object = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === "object" && !Array.isArray(value);

export function sessionData(raw: unknown): Session {
  check(object(raw) && typeof raw.isGuest === "boolean" && typeof raw.isAdmin === "boolean" &&
    Number.isFinite(raw.balance) && Number.isFinite(raw.maxCharacters) &&
    (raw.accountId === undefined || typeof raw.accountId === "string") &&
    (raw.trainingIncluded === undefined || typeof raw.trainingIncluded === "boolean") &&
    (raw.allowExternal === undefined || typeof raw.allowExternal === "boolean") &&
    (raw.apiIncluded === undefined || typeof raw.apiIncluded === "boolean") &&
    (raw.activeTrainingVoiceIds === undefined || (Array.isArray(raw.activeTrainingVoiceIds) &&
      raw.activeTrainingVoiceIds.every(id => typeof id === "string"))));
  return raw as Session;
}

export function catalogData(raw: unknown): TokenPackage[] {
  check(Array.isArray(raw) && raw.every(item => object(item) && typeof item.id === "string" &&
    typeof item.currency === "string" && Number.isFinite(item.tokens) && Number.isFinite(item.months) &&
    Number.isFinite(item.price) && object(item.limits) && Number.isFinite(item.limits.voices) &&
    Number.isFinite(item.limits.projects) && Number.isFinite(item.limits.activeJobs) &&
    typeof item.limits.severalTexts === "boolean" && Number.isFinite(item.limits.trainings)));
  return raw;
}

export function recordingPage(raw: unknown): RecordingPage {
  check(object(raw) && Array.isArray(raw.items) && raw.items.every(item => object(item) && typeof item.id === "string") &&
    typeof raw.total === "number" && Number.isInteger(raw.total) && raw.total >= 0);
  return raw as RecordingPage;
}

export function orderData(raw: unknown): Order {
  check(object(raw) && (raw.state === "pending" || raw.state === "paid" || raw.state === "refused") &&
    Number.isFinite(raw.tokens) && typeof raw.isTest === "boolean");
  return raw as Order;
}

export function issuedKey(raw: unknown): IssuedKey {
  check(object(raw) && object(raw.key) && typeof raw.key.id === "string" && typeof raw.secret === "string");
  return raw as IssuedKey;
}
