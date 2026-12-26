import { useCallback } from "react";
import { useTrack } from "@/features/analytics/track";
import type { SignInMethod, SignInToken } from "@/lib/models";
import { useSession } from "./session";

/** Signs in with what Google or Telegram has given. The reason of a failure is in signInError. */
export function useSignIn() {
  const track = useTrack();
  const { signIn } = useSession();
  return useCallback(
    (method: SignInMethod, token: SignInToken) =>
      void signIn(method, token).then(
        () => track("signed_in"),
        () => {},
      ),
    [signIn, track],
  );
}
