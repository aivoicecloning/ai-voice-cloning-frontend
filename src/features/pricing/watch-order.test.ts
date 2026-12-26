import { expect, test, vi } from "vitest";
import { waitForCheck, watchOrder } from "./watch-order";

test("only the order confirms payment even after a cancelled return", async () => {
  const signal = new AbortController().signal;
  const wait = vi.fn(async () => {});
  const read = vi.fn(async () => ({ state: "pending" as const, tokens: 5, isTest: false }));
  expect(await watchOrder("1", true, signal, read, wait)).toEqual({ kind: "unpaid" });
  expect(read).toHaveBeenCalledTimes(2);
  expect(await watchOrder("2", true, signal, async () => ({ state: "paid", tokens: 5, isTest: false }), wait))
    .toEqual({ kind: "paid", tokens: 5 });
});

test("closing the notice clears the pending wait and prevents a second GET", async () => {
  vi.useFakeTimers();
  try {
    const controller = new AbortController();
    const read = vi.fn(async () => ({ state: "pending" as const, tokens: 5, isTest: false }));
    const result = watchOrder("1", false, controller.signal, read, waitForCheck);
    await vi.advanceTimersByTimeAsync(1);
    controller.abort();
    await result;
    expect(read).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  } finally {
    vi.useRealTimers();
  }
});
