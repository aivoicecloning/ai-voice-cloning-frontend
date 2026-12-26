export type EventName = "page_view" | "voice_created" | "speech_created" | "signed_in" | "package_ordered";

export function makeTracker(allowed: () => boolean, send: (event: EventName) => void) {
  return (event: EventName) => {
    try {
      if (allowed()) send(event);
    } catch {
      // Telemetry must never interrupt a purchase, sign-in or recording.
    }
  };
}
