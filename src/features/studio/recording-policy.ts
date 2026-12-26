import type { NewRecording, RecordingStatus, SavedText, Voice, VoiceOrder } from "@/lib/models";

export const isFinished = (status: RecordingStatus | "sending") => status === "completed" || status === "failed";

export const sameOrder = (a: NewRecording, b: NewRecording) =>
  a.voiceId === b.voiceId && a.text === b.text && a.language === b.language &&
  a.projectId === b.projectId && a.textId === b.textId;

export function speechOptions(voice: Voice | undefined, language: string, translations?: string[]) {
  const spoken = language || voice?.language || "";
  return {
    spoken,
    canTranslate: !spoken || (translations?.includes(spoken) ?? true),
    spokenLanguages: [...new Set([...(translations ?? []), voice?.language ?? "", spoken])].filter(Boolean),
  };
}

type Intent =
  | { kind: "single"; input: NewRecording }
  | { kind: "batch"; input: VoiceOrder };

export function prepareSpeech(
  text: string, voiceId: string | undefined, language: string,
  project?: { id: string; textId?: string; selected: readonly SavedText[] },
): { cost: number; intent?: Intent } {
  const selected = project?.selected ?? [];
  const cost = selected.length ? selected.reduce((sum, row) => sum + row.text.length, 0) : text.trim().length;
  if (!voiceId) return { cost };
  const base = { voiceId, language: language || null };
  const intent: Intent = selected.length
    ? { kind: "batch", input: { ...base, textIds: selected.map(row => row.id) } }
    : { kind: "single", input: { ...base, text, projectId: project?.id, textId: project?.textId } };
  return { cost, intent };
}
