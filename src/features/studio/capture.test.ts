import { expect, test, vi } from "vitest";
import { makeCapture, MAX_SECONDS } from "./capture";

function rig() {
  const stop = vi.fn();
  const close = vi.fn(async () => {});
  const callbacks = { started: vi.fn(), denied: vi.fn(), ready: vi.fn(), progress: vi.fn() };
  const media = {
    state: "recording", start: vi.fn(), onstop: () => {},
    stop() { this.state = "inactive"; this.onstop(); },
  };
  const start = makeCapture({
    open: async () => ({ getTracks: () => [{ stop }] }) as unknown as MediaStream,
    context: () => ({
      createAnalyser: () => ({ fftSize: 8, getFloatTimeDomainData() {} }),
      createMediaStreamSource: () => ({ connect() {} }), close,
    }) as unknown as AudioContext,
    recorder: () => media as unknown as MediaRecorder,
    now: Date.now,
  });
  return { media, start, stop, close, callbacks };
}

test("grant after disposal releases input without starting", async () => {
  const r = rig();
  r.start(r.callbacks).dispose();
  await Promise.resolve();
  expect(r.stop).toHaveBeenCalledOnce();
  expect(r.media.start).not.toHaveBeenCalled();
});

test("start failure releases all acquired resources", async () => {
  const r = rig();
  r.media.state = "inactive";
  r.media.start.mockImplementation(() => { throw Error("unsupported"); });
  r.start(r.callbacks);
  await vi.waitFor(() => expect(r.callbacks.denied).toHaveBeenCalledOnce());
  expect(r.stop).toHaveBeenCalledOnce();
  expect(r.close).toHaveBeenCalledOnce();
});

test("time limit finishes once, even when disposed again", async () => {
  vi.useFakeTimers();
  try {
    const r = rig();
    const handle = r.start(r.callbacks);
    await vi.advanceTimersByTimeAsync(MAX_SECONDS * 1000 + 200);
    handle.dispose();
    expect(r.callbacks.ready).toHaveBeenCalledOnce();
    expect(r.stop).toHaveBeenCalledOnce();
    expect(r.close).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  } finally {
    vi.useRealTimers();
  }
});
