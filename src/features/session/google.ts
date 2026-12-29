export const GOOGLE_SCRIPT = "https://accounts.google.com/gsi/client";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize(options: { client_id: string; callback: (response: { credential: string }) => void }): void;
          prompt(): void;
          cancel(): void;
        };
        oauth2: {
          initTokenClient(options: {
            client_id: string;
            scope: string;
            prompt: "select_account" | "";
            callback: (response: { access_token?: string; error?: string }) => void;
            error_callback: (error: { type: string }) => void;
          }): { requestAccessToken(): void };
        };
      };
    };
  }
}

// One configuration per document. Only the current subscriber gets credentials.
let initialized: NonNullable<Window["google"]>["accounts"]["id"] | undefined;
let listener: ((credential: string) => void) | undefined;

export function subscribeOneTap(clientId: string, receive: (credential: string) => void) {
  const sdk = window.google?.accounts.id;
  if (!sdk) return;
  if (sdk !== initialized) {
    sdk.initialize({ client_id: clientId, callback: ({ credential }) => listener?.(credential) });
    initialized = sdk;
  }
  listener = receive;
  return {
    prompt: () => sdk.prompt(),
    cancel: () => sdk.cancel(),
    dispose() {
      if (listener === receive) {
        listener = undefined;
        sdk.cancel();
      }
    },
  };
}
