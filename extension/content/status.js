/*
 * Shared solver status. Loaded before each solver content script, it keeps the
 * frame's current state in memory and reports it only when the toolbar popup
 * asks. Nothing is stored or sent anywhere else.
 */
(() => {
  if (globalThis.hellProxyStatus) return;

  let provider = null;
  let state = null;

  globalThis.hellProxyStatus = {
    // States: detected, opening (checkbox clicked), solving, checking,
    // retrying, solved, failed.
    set(nextProvider, nextState) {
      provider = nextProvider;
      state = nextState;
    },
    get state() {
      return state;
    },
  };

  chrome.runtime.onMessage.addListener((message) => {
    if (message?.type !== "hellproxy:statusRequest" || !state) return;
    chrome.runtime.sendMessage({ type: "hellproxy:status", provider, state }).catch(() => undefined);
  });
})();
