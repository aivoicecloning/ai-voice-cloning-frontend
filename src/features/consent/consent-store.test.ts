import { expect, test, vi } from "vitest";
import { makeTracker } from "../analytics/event-sink";
import { createConsentStore } from "./consent-store";

test("a refusal survives blocked storage and re-subscription", async () => {
  const blocked = () => { throw Error("blocked"); };
  const dispose = vi.fn();
  const store = createConsentStore({
    now: () => 100, read: () => null, save: blocked, forgetVisitor: blocked,
    privacyControl: () => false, region: async () => ({ country: "US" }), watch: () => dispose,
  });
  const stop = store.subscribe(() => {});
  await Promise.resolve();
  expect(store.isAllowed()).toBe(true);
  expect(() => makeTracker(store.isAllowed, blocked)("package_ordered")).not.toThrow();
  store.saveChoice(false);
  stop();
  const unsubscribe = store.subscribe(() => {});
  const send = vi.fn();
  makeTracker(store.isAllowed, send)("speech_created");
  expect(send).not.toHaveBeenCalled();
  unsubscribe();
  expect(dispose).toHaveBeenCalledTimes(2);
});
