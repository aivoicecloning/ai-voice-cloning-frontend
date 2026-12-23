/** Tells the browser extension, if there is one, that the account or its projects have changed. */
export function announceChange() {
  document.dispatchEvent(new Event("voice-cloning:changed"));
}
