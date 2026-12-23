import type { NewRecording, Recording } from "@/lib/api";

export type StartedRecording = { recording: Recording; request: NewRecording };

let started: StartedRecording | undefined;

/** Lets the web app continue with the recording that was ordered on the home page. */
export function handOver(recording: StartedRecording) {
  started = recording;
}

export function takeOver(): StartedRecording | undefined {
  const taken = started;
  started = undefined;
  return taken;
}
