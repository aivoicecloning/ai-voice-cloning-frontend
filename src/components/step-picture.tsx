import { Fragment, type ReactNode } from "react";
import { Icon } from "./icons";
import { Voiceprint } from "./voiceprint";

/** The same picture of the voice goes in and comes out. */
const VOICE = "voice";

const badge = "flex size-11 shrink-0 items-center justify-center rounded-full";

const PICTURES: ReactNode[] = [
  <Fragment key="sample">
    <span className={`${badge} bg-record text-on-record`}>
      <Icon name="microphone" />
    </span>
    <Voiceprint seed={VOICE} className="h-10 min-w-0 flex-1 text-accent" />
  </Fragment>,
  <span key="text" className="grid flex-1 gap-2.5">
    <span className="h-2 rounded-full bg-accent/40" />
    <span className="h-2 w-5/6 rounded-full bg-accent/40" />
    <span className="flex items-center gap-1.5">
      <span className="h-2 w-1/2 rounded-full bg-accent/40" />
      <span className="h-5 w-0.5 bg-accent" />
    </span>
  </span>,
  <Fragment key="recording">
    <span className={`${badge} bg-accent text-on-accent`}>
      <Icon name="play" />
    </span>
    <Voiceprint seed={VOICE} className="h-10 min-w-0 flex-1 text-accent" />
  </Fragment>,
];

/** One part of the scheme "sample, text, recording". It has no words, the text of the step explains it. */
export function StepPicture({ step }: { step: number }) {
  return (
    <div aria-hidden className="relative rounded-3xl bg-accent-soft p-5">
      <div className="flex h-20 items-center gap-4 rounded-2xl bg-surface px-4 shadow-sm">{PICTURES[step]}</div>
      {step < PICTURES.length - 1 && (
        <span className="absolute start-full top-0 hidden h-full w-10 items-center justify-center text-accent md:flex">
          <Icon name="arrow" className="size-6 rtl:-scale-x-100" />
        </span>
      )}
    </div>
  );
}
