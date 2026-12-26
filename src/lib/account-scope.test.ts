import { expect, test } from "vitest";
import { accountOf, createScope } from "./account-scope";
import { validField } from "./unfinished";

test("even namesakes and repeat logins have separate lifetimes", () => {
  const person = { displayName: "A", email: null, isGuest: false, balance: 5, isAdmin: false, subscription: null, maxCharacters: 5 };
  expect(accountOf({ ...person, accountId: "a" })).not.toEqual(accountOf({ ...person, accountId: "b" }));
  const scope = createScope();
  const old = scope.current();
  scope.rotate();
  expect(old.aborted).toBe(true);
  expect(scope.current().aborted).toBe(false);
});

test("a damaged draft cannot supply invalid selections", () => {
  expect(validField("draft", { text: "a", selectedIds: [1] })).toBe(false);
  expect(validField("draft", { text: "a", selectedIds: ["1"] })).toBe(true);
  expect(validField("speech", { voiceId: 2, language: "es" })).toBe(false);
});
