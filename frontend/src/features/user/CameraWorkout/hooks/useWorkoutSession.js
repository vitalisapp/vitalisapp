import { useCallback, useRef, useState } from 'react';
import { apiPost, apiPatch } from '../../../../lib/apiClient.js';
import { userMessage } from '../../../../lib/errorMessages.js';

export function useWorkoutSession() {
  const [sessionId,     setSessionId]     = useState(null);
  const [isActive,      setIsActive]      = useState(false);
  const [sessionResult, setSessionResult] = useState(null);
  const [sessionError,  setSessionError]  = useState(null);

  const sessionIdRef = useRef(null);
  const startPromiseRef = useRef(null);

  const startSession = useCallback((workoutType) => {
    setSessionError(null);
    setSessionResult(null);

    let request;
    request = apiPost('/api/workout-logs/start', { workout_type: workoutType })
      .then((data) => {
        sessionIdRef.current = data.session_id;
        setSessionId(data.session_id);
        setIsActive(true);
        if (import.meta.env.DEV) console.info('[useWorkoutSession] started → id:', data.session_id);
        return data.session_id;
      })
      .catch((err) => {
        if (import.meta.env.DEV) console.error('[useWorkoutSession] startSession failed:', err.message);
        setSessionError(userMessage(err));
        return null;
      })
      .finally(() => {
        if (startPromiseRef.current === request) startPromiseRef.current = null;
      });
    startPromiseRef.current = request;
    return request;
  }, []);

  // ── Module 5: pause/resume sync ─────────────────────────────────────────────
  // Local camera timers keep working as before; these calls just keep the
  // server row in step so wall-clock duration excludes paused time. Both are
  // fire-and-forget — a network hiccup must never interrupt the session UI.
  const pauseSession = useCallback(async () => {
    const id = sessionIdRef.current;
    if (!id) return;
    try {
      await apiPost(`/api/workout-logs/${id}/pause`, {});
    } catch (err) {
      if (import.meta.env.DEV) console.error('[useWorkoutSession] pauseSession failed:', err.message);
    }
  }, []);

  const resumeSession = useCallback(async () => {
    const id = sessionIdRef.current;
    if (!id) return;
    try {
      await apiPost(`/api/workout-logs/${id}/resume`, {});
    } catch (err) {
      if (import.meta.env.DEV) console.error('[useWorkoutSession] resumeSession failed:', err.message);
    }
  }, []);

  // Resolves to the ended log (or null) so callers can chain follow-ups such as
  // challenge verification. `extra` carries optional fields like form_score.
  const endSession = useCallback(async (status = 'completed', repCount = 0, sets = undefined, extra = undefined) => {
    const id = sessionIdRef.current || (startPromiseRef.current ? await startPromiseRef.current : null);
    if (!id) {
      if (import.meta.env.DEV) console.warn('[useWorkoutSession] endSession called with no active session');
      return null;
    }

    setSessionError(null);

    try {
      const body = { ...(extra || {}), status, rep_count: repCount };
      // Only include sets when the caller supplies them — legacy shape stays
      // identical on the wire otherwise.
      if (sets !== undefined) body.sets = sets;
      const data = await apiPatch(`/api/workout-logs/${id}/end`, body);
      setSessionResult(data);
      if (import.meta.env.DEV) console.info('[useWorkoutSession] ended → duration:', data.duration_seconds, 's');
      return data;
    } catch (err) {
      if (import.meta.env.DEV) console.error('[useWorkoutSession] endSession failed:', err.message);
      setSessionError(userMessage(err));
      // Don't rethrow — caller is fire-and-forget
      return null;
    } finally {
      sessionIdRef.current = null;
      startPromiseRef.current = null;
      setSessionId(null);
      setIsActive(false);
    }
  }, []);

  return { sessionId, isActive, startSession, pauseSession, resumeSession, endSession, sessionResult, sessionError };
}
