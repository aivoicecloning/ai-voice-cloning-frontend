import { afterEach, expect, test, vi } from "vitest";
import { subscribeOneTap } from "./google";

afterEach(() => { vi.unstubAllGlobals(); });

test("there is nothing to subscribe to without the script of Google", () => {
  vi.stubGlobal("window", {});
  expect(subscribeOneTap("client", vi.fn())).toBeUndefined();
});

test("Google is configured once, and only the current subscriber gets the credential", () => {
  let give: ((response: { credential: string }) => void) | undefined;
  const id = {
    initialize: vi.fn((options: { callback: typeof give }) => { give = options.callback; }),
    prompt: vi.fn(),
    cancel: vi.fn(),
  };
  vi.stubGlobal("window", { google: { accounts: { id } } });
  const first = vi.fn();
  const second = vi.fn();
  const old = subscribeOneTap("client", first)!;
  const current = subscribeOneTap("client", second)!;
  expect(id.initialize).toHaveBeenCalledOnce();

  // Leaving late must not take the offer from the one who came after.
  old.dispose();
  expect(id.cancel).not.toHaveBeenCalled();
  give!({ credential: "a" });
  expect(first).not.toHaveBeenCalled();
  expect(second).toHaveBeenCalledWith("a");

  current.dispose();
  expect(id.cancel).toHaveBeenCalledOnce();
  give!({ credential: "b" });
  expect(second).toHaveBeenCalledOnce();
});
