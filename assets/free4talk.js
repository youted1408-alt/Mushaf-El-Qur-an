/**
 * Free4Talk External App SDK Loader & Integration Adapter
 *
 * Deployment note:
 * When packaging this app for Free4Talk, replace this file with the official
 * Free4Talk `free4talk.js` SDK file (or load it before this adapter).
 *
 * If the real `window.Free4Talk` factory is already provided by the Free4Talk
 * host environment, this module NEVER overwrites it.
 *
 * If `window.Free4Talk` is absent (for example when opening the app standalone
 * in a browser outside Free4Talk), a minimal local-only adapter is installed so
 * the Mushaf reader remains fully usable without inventing fake participants
 * or simulated network messages.
 */
(function initFree4TalkFallback(global) {
  if (typeof global.Free4Talk === "function") {
    global.__MUSHAF_F4T_MODE__ = "host-sdk";
    return;
  }

  global.__MUSHAF_F4T_MODE__ = "standalone";

  const standaloneState = {
    initialized: false,
    readySent: false,
    displayMode: "normal",
    me: null,
    participants: [],
  };

  function emit(eventName, detail) {
    try {
      global.dispatchEvent(new CustomEvent(eventName, { detail }));
    } catch (_err) {
      // Ignore environments without CustomEvent
    }
  }

  /**
   * Minimal standalone adapter matching the documented Free4Talk lifecycle.
   * Deliberately does NOT simulate remote users or fake transport traffic.
   */
  global.Free4Talk = function Free4TalkStandaloneAdapter() {
    if (!standaloneState.initialized) {
      standaloneState.initialized = true;
    }

    return {
      __isStandaloneFallback: true,

      sendReady: function sendReady() {
        if (standaloneState.readySent) return;
        standaloneState.readySent = true;
        emit("free4talk:ready", {
          standalone: true,
          timestamp: Date.now(),
        });
        emit("free4talk:me", {
          id: "local-reader",
          name: "Local Reader",
          role: "OWNER",
          isOwner: true,
          standalone: true,
        });
        emit("free4talk:participant-list", []);
        emit("free4talk:display-mode", standaloneState.displayMode);
      },

      // Only logs locally when no Free4Talk host runtime is attached.
      // Inside Free4Talk, the real SDK's TCP/UDP methods handle transport.
      sendMessage: function sendMessage() {
        return false;
      },

      setLocalDisplayModePreview: function setLocalDisplayModePreview(mode) {
        standaloneState.displayMode = mode === "minimized" ? "minimized" : "normal";
        emit("free4talk:display-mode", standaloneState.displayMode);
      },
    };
  };
})(window);
