import { API_BASE_URL } from "../app/config/env.js";
import { GLOBAL_MESSAGES, KIND, classify, safeApiMessage } from "./errorMessages.js";
import { reportApiSuccess, reportApiUnreachable } from "./connectionState.js";

const DEFAULT_TIMEOUT_MS = 15000;

function isJsonResponse(res) {
  const ct = res.headers?.get?.("content-type") || "";
  return ct.includes("application/json");
}

// One session-expired event per outage: a dashboard firing five requests into an expired
// session must not log out / toast five times. Re-armed by the next successful response.
let sessionEventFired = false;

export class ApiError extends Error {
  /**
   * `message` is ALWAYS safe to show a person (see errorMessages.safeApiMessage). Technical
   * detail never rides on it; `requestId` lets support find the matching server log line.
   * @param {string} message
   * @param {{ status?: number, code?: string | null, details?: unknown, requestId?: string | null, retryable?: boolean | null }} [opts]
   */
  constructor(message, { status = 0, code = null, details = null, requestId = null, retryable = null } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
    this.requestId = requestId;
    this.retryable = retryable;
    this.kind = classify({ status, code });
  }
}

const inflightGets = new Map();

function abortError() {
  return new ApiError("Request cancelled.", { status: 0, code: "ABORTED" });
}

function sharedGet(key, makeRequest, userSignal) {
  let entry = inflightGets.get(key);
  if (!entry) {
    const controller = new AbortController();
    entry = { controller, promise: null, waiters: new Set() };
    entry.promise = makeRequest(controller.signal);
    entry.promise.then(
      () => {
        if (inflightGets.get(key) === entry) inflightGets.delete(key);
      },
      () => {
        if (inflightGets.get(key) === entry) inflightGets.delete(key);
      },
    );
    inflightGets.set(key, entry);
  }
  return new Promise((resolve, reject) => {
    const waiter = { resolve, reject };
    entry.waiters.add(waiter);
    const settle = (fn, val) => {
      if (!entry.waiters.delete(waiter)) return;
      // Detached long-lived screen signals would leak a listener per shared GET.
      try { userSignal?.removeEventListener?.("abort", detach); } catch { /* noop */ }
      fn(val);
    };
    const detach = () => {
      if (!entry.waiters.delete(waiter)) return;
      reject(abortError());
      if (entry.waiters.size === 0) {
        queueMicrotask(() => {
          if (entry.waiters.size === 0) {
            try {
              entry.controller.abort();
            } catch {
              /* noop */
            }
          }
        });
      }
    };
    if (userSignal) {
      if (userSignal.aborted) detach();
      else userSignal.addEventListener("abort", detach, { once: true });
    }
    entry.promise.then(
      (data) => settle(resolve, data),
      (err) => settle(reject, err),
    );
  });
}

export function cancelInflightRequests() {
  for (const [, entry] of inflightGets) {
    try {
      entry.controller.abort();
    } catch {
      /* noop */
    }
  }
  inflightGets.clear();
}

/**
 * @param {string} path
 * @param {{ timeoutMs?: number, skipAuthRedirect?: boolean, method?: string, signal?: AbortSignal | null, headers?: Record<string,string>, body?: string | FormData | null }} [options]
 */
export async function apiFetch(path, options = {}) {
  const {
    timeoutMs = DEFAULT_TIMEOUT_MS,
    skipAuthRedirect = false,
    ...rest
  } = options;
  const method = String(rest.method || "GET").toUpperCase();
  const userSignal = rest.signal;
  const shareable = method === "GET" && rest.body == null;
  if (shareable) {
    const key = `GET ${path} ${skipAuthRedirect ? "skip401" : "auth401"} ${JSON.stringify(rest.headers || {})} t${timeoutMs}`;
    if (userSignal?.aborted) throw abortError();
    return sharedGet(
      key,
      (signal) =>
        doFetch(path, { timeoutMs, skipAuthRedirect, rest, method }, signal),
      userSignal,
    );
  }

  // Non-shared (writes + GETs with bodies): doFetch owns timeout + abort.
  return doFetch(
    path,
    { timeoutMs, skipAuthRedirect, rest, method },
    userSignal || null,
  );
}

async function doFetch(
  path,
  {
    timeoutMs = DEFAULT_TIMEOUT_MS,
    skipAuthRedirect = false,
    rest = /** @type {any} */ ({}),
    method = "GET",
  },
  outerSignal,
) {
  const controller = new AbortController();
  let timedOut = false;
  const t = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  const onOuterAbort = () => controller.abort();
  if (outerSignal) {
    if (outerSignal.aborted) controller.abort();
    else outerSignal.addEventListener("abort", onOuterAbort, { once: true });
  }

  const isBodyless = !rest.body || method === "GET" || method === "HEAD";
  // FormData must keep its auto browser-set multipart boundary header.
  const isFormData = typeof FormData !== "undefined" && rest.body instanceof FormData;
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      credentials: "include",
      ...rest,
      signal: controller.signal,
      headers: {
        ...(!isBodyless && !isFormData ? { "Content-Type": "application/json" } : {}),
        ...(rest.headers || {}),
      },
    });
    let data = null;
    let parseFailed = false;
    try {
      // Proxy 502s are JSON; static-host HTML stays null (tells 204 apart from wrong host).
      data = isJsonResponse(res) ? await res.json() : null;
    } catch {
      data = null;
      parseFailed = true;
    }
    const requestId = data?.requestId || res.headers?.get?.("x-request-id") || null;
    // A proxy/host answered instead of our API (no request id): that is "server unreachable",
    // not an application error. Our own 5xx (with an id) still prove the server is reachable.
    const fromProxy = !requestId && (res.status === 502 || res.status === 503 || res.status === 504);
    if (fromProxy) reportApiUnreachable();
    else {
      reportApiSuccess();
      if (res.ok) sessionEventFired = false;
    }
    if (res.ok) {
      const ct = res.headers?.get?.("content-type") || "";
      // 200 with HTML (SPA fallback on a wrong host) or a broken JSON body is not a success.
      if (res.status !== 204 && (parseFailed || ct.includes("text/html"))) {
        throw new ApiError(GLOBAL_MESSAGES[KIND.MALFORMED], { status: res.status, code: "MALFORMED_RESPONSE", requestId });
      }
    }
    if (!res.ok) {
      // Only a SESSION-loss 401 ends the session. Wrong password / invalid credentials are
      // ordinary form errors and must not log the user out.
      if (
        res.status === 401 &&
        !skipAuthRedirect &&
        classify({ status: 401, code: data?.code }) === KIND.SESSION &&
        !sessionEventFired &&
        typeof window !== "undefined"
      ) {
        const p = window.location.pathname;
        if (
          ![
            "/",
            "/login",
            "/register",
            "/forgot-password",
            "/onboarding",
            "/reset-password",
            "/verify-email",
            "/check-email",
          ].includes(p)
        ) {
          sessionEventFired = true;
          window.dispatchEvent(new CustomEvent("vitalis:unauthorized"));
        }
      }
      // 502/503/504 = backend/proxy down: code 'UPSTREAM' (kind: unavailable).
      const code =
        data?.code ||
        (res.status === 502 || res.status === 503 || res.status === 504 ? "UPSTREAM" : null);
      throw new ApiError(
        // Safe copy only: server text for 4xx the backend wrote for users, generic otherwise.
        // Never "Request failed: 500" and never raw server/provider text on a 5xx.
        safeApiMessage({ status: res.status, code, text: data?.error || data?.message }),
        {
          status: res.status,
          code,
          details: data?.details || null,
          requestId,
          retryable: typeof data?.retryable === "boolean" ? data.retryable : null,
        },
      );
    }
    return data;
  } catch (err) {
    if (err?.name === "AbortError") {
      if (timedOut) {
        throw new ApiError(GLOBAL_MESSAGES[KIND.TIMEOUT], {
          status: 0,
          code: "TIMEOUT",
        });
      }
      throw abortError();
    }
    // fetch() rejects with a bare TypeError when the network is unreachable.
    // Give users a plain-language reason instead of "Failed to fetch". `navigator.onLine`
    // is only a hint: when it says online we report "server unreachable", not "offline".
    if (err instanceof TypeError && !(err instanceof ApiError)) {
      const offline = typeof navigator !== "undefined" && navigator.onLine === false;
      if (!offline) reportApiUnreachable();
      throw new ApiError(
        GLOBAL_MESSAGES[offline ? KIND.OFFLINE : KIND.NETWORK],
        { status: 0, code: offline ? "OFFLINE" : "NETWORK" },
      );
    }
    throw err;
  } finally {
    clearTimeout(t);
    if (outerSignal) outerSignal.removeEventListener?.("abort", onOuterAbort);
  }
}

export const apiGet = (path, options = {}) =>
  apiFetch(path, { ...options, method: "GET" });
export const apiPost = (path, body, options = {}) =>
  apiFetch(path, {
    ...options,
    method: "POST",
    body: JSON.stringify(body ?? {}),
  });
export const apiPatch = (path, body, options = {}) =>
  apiFetch(path, {
    ...options,
    method: "PATCH",
    body: JSON.stringify(body ?? {}),
  });
export const apiDelete = (path, options = {}) =>
  apiFetch(path, { ...options, method: "DELETE" });
