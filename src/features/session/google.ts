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
            prompt: "select_account";
            callback: (response: { access_token?: string; error?: string }) => void;
            error_callback: (error: { type: string }) => void;
          }): { requestAccessToken(): void };
        };
      };
    };
  }
}
