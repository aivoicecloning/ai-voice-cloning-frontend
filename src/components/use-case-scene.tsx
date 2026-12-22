import { Voiceprint } from "./voiceprint";

/** An illustration made of the interface itself: three spoken lines of the given use case. */
export function UseCaseScene({ lines }: { lines: string[][] }) {
  return (
    <div aria-hidden className="grid gap-3 rounded-3xl bg-accent-soft p-5 sm:p-8">
      {lines.map(([label, text], index) => (
        <div
          key={label}
          className="rounded-2xl bg-surface p-4 shadow-sm"
          style={{ marginInlineStart: `${index * 6}%`, marginInlineEnd: `${(lines.length - 1 - index) * 6}%` }}
        >
          <div className="flex items-center gap-4">
            <span className="w-24 shrink-0 text-sm text-muted">{label}</span>
            <Voiceprint seed={label + text} className="h-6 min-w-0 flex-1 text-accent" />
          </div>
          <p className="mt-2 font-medium">{text}</p>
        </div>
      ))}
    </div>
  );
}
