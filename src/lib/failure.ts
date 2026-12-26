export class ApiError extends Error {
  /** The code selects the text in messages/<locale>/ui.json, section "errors". */
  constructor(readonly code: string) {
    super(code);
  }
}

export function failureCode(reason: unknown): string {
  if (typeof reason === "string") return reason;
  return reason && typeof reason === "object" && "code" in reason && typeof reason.code === "string"
    ? reason.code : "unknown";
}
