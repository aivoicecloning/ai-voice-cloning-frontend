import type { NewRecording, Recording } from "@/lib/models";

export type StartedRecording = { recording: Recording; request: NewRecording };

type Owner = string | boolean | undefined;
let started: { value: StartedRecording; owner: Owner; until: number } | undefined;

/** Lets the web app continue with the recording that was ordered on the home page. */
export function handOver(recording: StartedRecording, owner: Owner) {
  started = { value: recording, owner, until: Date.now() + 60_000 };
}

export function takeOver(owner: Owner): StartedRecording | undefined {
  const taken = started;
  started = undefined;
  return taken && taken.owner === owner && taken.until >= Date.now() ? taken.value : undefined;
}
