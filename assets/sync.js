/**
 * Free4Talk Real-Time Mushaf Synchronization Protocol
 *
 * Structured message contract:
 * {
 *   type: "MUSHAF_SYNC",
 *   action: "PAGE_CHANGE" | "RIWAYAH_CHANGE" | "SURAH_CHANGE" | "JUZ_CHANGE" | "AYAH_SELECT" | "SYNC_REQUEST" | "SYNC_STATE",
 *   payload: { ... }
 * }
 *
 * Transport rule:
 * Only calls existing methods exposed by the Free4Talk SDK instance.
 * Never invents SDK methods.
 */

import { isValidPage, isValidAyah, TOTAL_SURAHS, TOTAL_JUZS } from "./mushaf-data.js";
import { isValidRiwayahId } from "./riwayat.js";

export const SYNC_MESSAGE_TYPE = "MUSHAF_SYNC";

export const SYNC_ACTIONS = {
  PAGE_CHANGE: "PAGE_CHANGE",
  RIWAYAH_CHANGE: "RIWAYAH_CHANGE",
  SURAH_CHANGE: "SURAH_CHANGE",
  JUZ_CHANGE: "JUZ_CHANGE",
  AYAH_SELECT: "AYAH_SELECT",
  SYNC_REQUEST: "SYNC_REQUEST",
  SYNC_STATE: "SYNC_STATE",
};

const VALID_ACTIONS = new Set(Object.values(SYNC_ACTIONS));

/**
 * Validate an incoming Free4Talk sync message strictly.
 * Returns normalized `{ type, action, payload }` or `null` if invalid.
 */
export function validateSyncMessage(raw) {
  let msg = raw;
  if (typeof raw === "string") {
    try {
      msg = JSON.parse(raw);
    } catch (_err) {
      return null;
    }
  }
  if (!msg || typeof msg !== "object" || Array.isArray(msg)) return null;
  // Unwrap nested SDK envelopes like { data: { type: "MUSHAF_SYNC", ... } }
  if (msg.data && typeof msg.data === "object" && msg.data.type === SYNC_MESSAGE_TYPE) {
    msg = msg.data;
  } else if (typeof msg.data === "string") {
    try {
      const inner = JSON.parse(msg.data);
      if (inner && inner.type === SYNC_MESSAGE_TYPE) msg = inner;
    } catch (_err) {
      // Ignore
    }
  }
  if (msg.message && typeof msg.message === "object" && msg.message.type === SYNC_MESSAGE_TYPE) {
    msg = msg.message;
  }

  if (msg.type !== SYNC_MESSAGE_TYPE) return null;
  if (!VALID_ACTIONS.has(msg.action)) return null;

  const p = msg.payload && typeof msg.payload === "object" ? msg.payload : {};

  switch (msg.action) {
    case SYNC_ACTIONS.PAGE_CHANGE:
      if (!isValidPage(p.page)) return null;
      if (p.riwayah !== undefined && !isValidRiwayahId(p.riwayah)) return null;
      return {
        type: SYNC_MESSAGE_TYPE,
        action: msg.action,
        payload: {
          page: Number(p.page),
          ...(p.riwayah ? { riwayah: p.riwayah } : {}),
        },
        seq: Number.isFinite(msg.seq) ? msg.seq : undefined,
        timestamp: Number.isFinite(msg.timestamp) ? msg.timestamp : undefined,
      };

    case SYNC_ACTIONS.RIWAYAH_CHANGE:
      if (!isValidRiwayahId(p.riwayah)) return null;
      if (p.page !== undefined && !isValidPage(p.page)) return null;
      return {
        type: SYNC_MESSAGE_TYPE,
        action: msg.action,
        payload: {
          riwayah: p.riwayah,
          ...(isValidPage(p.page) ? { page: Number(p.page) } : {}),
        },
        seq: Number.isFinite(msg.seq) ? msg.seq : undefined,
        timestamp: Number.isFinite(msg.timestamp) ? msg.timestamp : undefined,
      };

    case SYNC_ACTIONS.SURAH_CHANGE: {
      const surah = Number(p.surah);
      if (!Number.isInteger(surah) || surah < 1 || surah > TOTAL_SURAHS) return null;
      if (p.page !== undefined && !isValidPage(p.page)) return null;
      if (p.riwayah !== undefined && !isValidRiwayahId(p.riwayah)) return null;
      return {
        type: SYNC_MESSAGE_TYPE,
        action: msg.action,
        payload: {
          surah,
          ...(isValidPage(p.page) ? { page: Number(p.page) } : {}),
          ...(p.riwayah ? { riwayah: p.riwayah } : {}),
        },
        seq: Number.isFinite(msg.seq) ? msg.seq : undefined,
        timestamp: Number.isFinite(msg.timestamp) ? msg.timestamp : undefined,
      };
    }

    case SYNC_ACTIONS.JUZ_CHANGE: {
      const juz = Number(p.juz);
      if (!Number.isInteger(juz) || juz < 1 || juz > TOTAL_JUZS) return null;
      if (p.page !== undefined && !isValidPage(p.page)) return null;
      if (p.riwayah !== undefined && !isValidRiwayahId(p.riwayah)) return null;
      return {
        type: SYNC_MESSAGE_TYPE,
        action: msg.action,
        payload: {
          juz,
          ...(isValidPage(p.page) ? { page: Number(p.page) } : {}),
          ...(p.riwayah ? { riwayah: p.riwayah } : {}),
        },
        seq: Number.isFinite(msg.seq) ? msg.seq : undefined,
        timestamp: Number.isFinite(msg.timestamp) ? msg.timestamp : undefined,
      };
    }

    case SYNC_ACTIONS.AYAH_SELECT: {
      if (p.surah === null && p.ayah === null) {
        return {
          type: SYNC_MESSAGE_TYPE,
          action: msg.action,
          payload: { surah: null, ayah: null, page: isValidPage(p.page) ? Number(p.page) : undefined },
        };
      }
      if (!isValidAyah(p.surah, p.ayah)) return null;
      return {
        type: SYNC_MESSAGE_TYPE,
        action: msg.action,
        payload: {
          surah: Number(p.surah),
          ayah: Number(p.ayah),
          ...(isValidPage(p.page) ? { page: Number(p.page) } : {}),
          ...(isValidRiwayahId(p.riwayah) ? { riwayah: p.riwayah } : {}),
        },
        seq: Number.isFinite(msg.seq) ? msg.seq : undefined,
        timestamp: Number.isFinite(msg.timestamp) ? msg.timestamp : undefined,
      };
    }

    case SYNC_ACTIONS.SYNC_REQUEST:
      return {
        type: SYNC_MESSAGE_TYPE,
        action: msg.action,
        payload: {
          requesterId: typeof p.requesterId === "string" ? p.requesterId.slice(0, 128) : undefined,
        },
      };

    case SYNC_ACTIONS.SYNC_STATE:
      if (!isValidPage(p.page) || !isValidRiwayahId(p.riwayah)) return null;
      return {
        type: SYNC_MESSAGE_TYPE,
        action: msg.action,
        payload: {
          page: Number(p.page),
          riwayah: p.riwayah,
          ownerSyncEnabled: typeof p.ownerSyncEnabled === "boolean" ? p.ownerSyncEnabled : true,
          selectedAyah:
            p.selectedAyah && isValidAyah(p.selectedAyah.surah, p.selectedAyah.ayah)
              ? { surah: Number(p.selectedAyah.surah), ayah: Number(p.selectedAyah.ayah) }
              : null,
        },
        seq: Number.isFinite(msg.seq) ? msg.seq : undefined,
        timestamp: Number.isFinite(msg.timestamp) ? msg.timestamp : undefined,
      };

    default:
      return null;
  }
}

/**
 * Inspect existing transport methods on the Free4Talk SDK instance.
 * Never invents missing methods.
 */
function resolveSdkSendMethod(sdk, reliable = true) {
  if (!sdk || sdk.__isStandaloneFallback) return null;

  const tcpCandidates = ["sendTcpMessage", "sendTCP", "sendTcp", "broadcastTcp", "sendMessage", "send"];
  const udpCandidates = ["sendUdpMessage", "sendUDP", "sendUdp", "broadcastUdp", "sendMessage", "send"];
  const list = reliable ? tcpCandidates : udpCandidates;

  for (const name of list) {
    if (typeof sdk[name] === "function") {
      return { name, fn: sdk[name].bind(sdk) };
    }
  }
  return null;
}

export function createSyncController(sdk, callbacks) {
  let seq = 0;
  let lastBroadcastSignature = "";
  let lastBroadcastAt = 0;
  let lastRemoteSeq = -1;
  let applyingRemote = false;

  const hasHostTransport = Boolean(sdk && !sdk.__isStandaloneFallback);

  function getTransportInfo() {
    const tcp = resolveSdkSendMethod(sdk, true);
    const udp = resolveSdkSendMethod(sdk, false);
    return {
      isHostSdk: hasHostTransport,
      tcpMethod: tcp ? tcp.name : null,
      udpMethod: udp ? udp.name : null,
    };
  }

  function transmit(message, { reliable = true, dedupeKey = "" } = {}) {
    if (!hasHostTransport) return false;

    const now = Date.now();
    // Avoid sending identical state repeatedly inside a tight window
    if (dedupeKey && dedupeKey === lastBroadcastSignature && now - lastBroadcastAt < 600) {
      return false;
    }

    const sender = resolveSdkSendMethod(sdk, reliable);
    if (!sender) return false;

    try {
      const serialized = JSON.stringify(message);
      // Pass structured payload string or object depending on SDK signature
      // Free4Talk messaging accepts string/JSON payloads on standard channels.
      if (sender.fn.length === 1) {
        sender.fn(serialized);
      } else {
        sender.fn(serialized);
      }
      if (dedupeKey) {
        lastBroadcastSignature = dedupeKey;
        lastBroadcastAt = now;
      }
      return true;
    } catch (err) {
      console.warn("Free4Talk sync send failed:", err);
      return false;
    }
  }

  function emitAction(action, payload, options = {}) {
    if (applyingRemote) return false;
    seq += 1;
    const msg = {
      type: SYNC_MESSAGE_TYPE,
      action,
      payload,
      seq,
      timestamp: Date.now(),
    };
    const dedupeKey = options.skipDedupe ? "" : `${action}:${JSON.stringify(payload)}`;
    return transmit(msg, { reliable: options.reliable !== false, dedupeKey });
  }

  function handleIncoming(eventDetail, { myId, isOwner, guestFollowSync, ownerSyncEnabled, participants }) {
    if (!eventDetail) return;

    // Ignore echoes of our own messages when host includes sender id
    const senderId =
      eventDetail.from ?? eventDetail.senderId ?? eventDetail.userId ?? eventDetail.participantId ?? null;
    if (senderId && myId && String(senderId) === String(myId)) {
      return;
    }

    const validated = validateSyncMessage(eventDetail.data ?? eventDetail.payload ?? eventDetail.message ?? eventDetail);
    if (!validated) return;

    // Sequence guard to prevent stale out-of-order replay
    if (typeof validated.seq === "number" && validated.seq <= lastRemoteSeq && validated.action !== SYNC_ACTIONS.SYNC_REQUEST) {
      return;
    }

    // Handle SYNC_REQUEST (Owner replies with authoritative SYNC_STATE)
    if (validated.action === SYNC_ACTIONS.SYNC_REQUEST) {
      if (isOwner && ownerSyncEnabled) {
        const snapshot = callbacks.getAuthoritativeState();
        emitAction(SYNC_ACTIONS.SYNC_STATE, snapshot, { reliable: true, skipDedupe: true });
      }
      return;
    }

    // Guests only follow if they haven't disabled synchronization
    if (isOwner) return;
    if (!guestFollowSync) return;

    // Verify sender is OWNER when participant roles are provided by host SDK
    if (senderId && Array.isArray(participants) && participants.length > 0) {
      const sender = participants.find(p => String(p.id ?? p.userId) === String(senderId));
      if (sender) {
        const senderRole = String(sender.role || "").toUpperCase();
        const senderIsOwner = sender.isOwner === true || senderRole === "OWNER" || senderRole === "HOST";
        if (!senderIsOwner) return;
      }
    }

    if (typeof validated.seq === "number") {
      lastRemoteSeq = validated.seq;
    }

    applyingRemote = true;
    try {
      callbacks.onRemoteSync(validated);
    } finally {
      // Release lock after microtask so synchronous DOM listeners don't echo back
      queueMicrotask(() => {
        applyingRemote = false;
      });
    }
  }

  return {
    emitAction,
    handleIncoming,
    getTransportInfo,
    isApplyingRemote: () => applyingRemote,
    requestSync(requesterId) {
      return emitAction(SYNC_ACTIONS.SYNC_REQUEST, { requesterId }, { reliable: true, skipDedupe: true });
    },
    broadcastState(snapshot) {
      return emitAction(SYNC_ACTIONS.SYNC_STATE, snapshot, { reliable: true });
    },
  };
}
