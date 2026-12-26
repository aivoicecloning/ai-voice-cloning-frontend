import type { BillingApi } from "@/lib/contracts";
import { failureCode } from "@/lib/failure";

export type PaymentResult =
  | { kind: "paid"; tokens: number }
  | { kind: "unpaid" | "late" | "test" | "dismiss" };

export function waitForCheck(signal: AbortSignal) {
  return new Promise<void>(resolve => {
    function finish() {
      clearTimeout(timer);
      signal.removeEventListener("abort", finish);
      resolve();
    }
    const timer = setTimeout(finish, 2000);
    signal.addEventListener("abort", finish, { once: true });
    if (signal.aborted) finish();
  });
}

/** A return URL can shorten polling but only the server confirms payment. */
export async function watchOrder(
  id: string, unpaid: boolean, signal: AbortSignal,
  read: BillingApi["getOrder"], wait: (signal: AbortSignal) => Promise<void>,
): Promise<PaymentResult> {
  const checks = unpaid ? 2 : 30;
  for (let n = 0; n < checks; n++) {
    if (n) await wait(signal);
    if (signal.aborted) return { kind: "dismiss" };
    try {
      const order = await read(id, signal);
      if (signal.aborted) return { kind: "dismiss" };
      if (order.state === "paid") return { kind: "paid", tokens: order.tokens };
      if (order.state === "refused") return { kind: "unpaid" };
      if (order.isTest) return { kind: "test" };
    } catch (error) {
      if (signal.aborted || ["not_found", "sign_in_required"].includes(failureCode(error))) return { kind: "dismiss" };
    }
  }
  return { kind: unpaid ? "unpaid" : "late" };
}
