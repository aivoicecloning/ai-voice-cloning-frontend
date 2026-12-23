import { useEffect } from "react";
import { useTrack } from "@/features/analytics/track";
import { site } from "@/lib/site";
import { useScript } from "@/lib/use-script";
import { useSession } from "./session";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize(options: { client_id: string; callback: (response: { credential: string }) => void }): void;
          renderButton(parent: HTMLElement, options: Record<string, string | number>): void;
          prompt(): void;
          cancel(): void;
        };
      };
    };
  }
}

type OnCredential = (credential: string) => void;

let isInitialized = false;
let onCredential: OnCredential = () => {};

function setOnCredential(next: OnCredential) {
  onCredential = next;
}

/** Google accepts one configuration for all buttons and One Tap of the page. */
function getGoogle() {
  const { id } = window.google!.accounts;
  if (!isInitialized) {
    isInitialized = true;
    id.initialize({ client_id: site.googleClientId, callback: ({ credential }) => onCredential(credential) });
  }
  return id;
}

/** Google sign-in once it is ready to use. */
export function useGoogle() {
  const track = useTrack();
  const { signIn } = useSession();
  const isLoaded = useScript("https://accounts.google.com/gsi/client");

  useEffect(() => {
    setOnCredential(
      (credential) =>
        void signIn("google", credential).then(
          () => track("signed_in"),
          () => {}, // The reason is in signInError.
        ),
    );
  }, [signIn, track]);

  return isLoaded ? getGoogle() : undefined;
}
