import { expect, test } from "vitest";
import { ApiError } from "@/lib/failure";
import { isAccessDenied, isCompletePeriod } from "./analytics-policy";

test("statistics are asked for only when the period is complete", () => {
  expect(isCompletePeriod({ days: 30 })).toBe(true);
  expect(isCompletePeriod({ from: "2026-12-01", to: "2026-12-26" })).toBe(true);
  expect(isCompletePeriod({ from: "2026-12-01", to: "" })).toBe(false);
  expect(isCompletePeriod({})).toBe(false);
});

test("a refusal of access is not a failure of the network", () => {
  expect(isAccessDenied(new ApiError("session_required"))).toBe(true);
  expect(isAccessDenied(new ApiError("unknown"))).toBe(true);
  expect(isAccessDenied(new ApiError("network"))).toBe(false);
});
