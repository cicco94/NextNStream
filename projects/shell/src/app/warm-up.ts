/** Backend of NextNStream (same URL as SCORE_API_BASE_URL in the score-manager micro-frontend). */
export const BACKEND_URL = 'https://score-manager-791045478622.europe-west1.run.app';

const LAST_CALL_KEY = '__nnsLastWarmUp';
const MIN_INTERVAL_MS = 5_000;

/**
 * HACK: wakes up the backend and its database before the user needs them.
 * Cloud Run and the database "fall asleep" when nobody uses them, so the first real request is slow:
 * calling GET /status as soon as possible hides that delay.
 *
 * Fire-and-forget: errors are ignored and nothing waits for the answer.
 * The shell and score-manager both call it; the timestamp is stored on `globalThis` (shared by every
 * micro-frontend in the page), so two calls within 5 s become one (the endpoint is rate limited).
 */
export async function warmUpBackend(baseUrl: string, now: number = Date.now()): Promise<void> {
  const store = globalThis as unknown as Record<string, number | undefined>;
  const last = store[LAST_CALL_KEY];
  if (last !== undefined && now - last < MIN_INTERVAL_MS) {
    return undefined;
  }
  store[LAST_CALL_KEY] = now;
  try {
    const response = await fetch(`${baseUrl}/status`);
    console.debug(`[warm-up] ${baseUrl}/status → ${response.status}`);
  } catch {
    // Backend down or unreachable: the warm-up is only an optimisation, it must never break the app
  }
}
