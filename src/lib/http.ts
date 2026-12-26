import { ApiError, failureCode } from "./failure";

export type Fetch = (url: string, options: RequestInit) => Promise<Response>;

export function createRequest(fetcher: Fetch, base = "/api/") {
  return async function request<T>(
    method: string, path: string, body?: object, signal?: AbortSignal,
    decode?: (raw: unknown) => T, empty?: () => T,
  ): Promise<T> {
    const form = body instanceof FormData;
    const data = form ? body : body && JSON.stringify(body);
    let response: Response;
    try {
      response = await fetcher(base + path, {
        method, signal, body: data,
        headers: body && !form ? { "Content-Type": "application/json" } : undefined,
      });
    } catch {
      signal?.throwIfAborted();
      throw new ApiError("network");
    }
    signal?.throwIfAborted();
    if (response.status === 204) {
      if (empty) return empty();
      throw new ApiError("invalid_response");
    }
    if (response.status === 429) throw new ApiError("rate_limited");
    let raw: unknown;
    try {
      raw = await response.json();
    } catch {
      signal?.throwIfAborted();
      throw new ApiError(response.ok ? "invalid_response" : "unknown");
    }
    signal?.throwIfAborted();
    if (!response.ok) throw new ApiError(failureCode(raw));
    if (decode) return decode(raw);
    if (raw == null && !empty) throw new ApiError("invalid_response");
    // Remaining low-risk endpoints still use their declared DTO at this boundary.
    return raw as T;
  };
}
