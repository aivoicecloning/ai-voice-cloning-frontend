/** Voices and recordings are counted by the server, whichever program orders them. */
type EventName = "page_view" | "signed_in" | "package_ordered";

export function makeTracker(allowed: () => boolean, send: (event: EventName) => void) {
  return (event: EventName) => {
    try {
      if (allowed()) send(event);
    } catch {
      // Telemetry must never interrupt a purchase, sign-in or recording.
    }
  };
}
