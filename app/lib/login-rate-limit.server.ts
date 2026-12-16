const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 8;

type Entry = { failures: number; resetAt: number };

const attempts = new Map<string, Entry>();

export function getClientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip") || "unknown";
}

function prune(now: number) {
  if (attempts.size < 200) return;
  for (const [ip, entry] of attempts) {
    if (now > entry.resetAt) attempts.delete(ip);
  }
}

export function isLoginBlocked(ip: string): { blocked: boolean; retryAfterSec: number } {
  const now = Date.now();
  prune(now);
  const entry = attempts.get(ip);
  if (!entry || now > entry.resetAt) {
    return { blocked: false, retryAfterSec: 0 };
  }
  if (entry.failures >= MAX_FAILURES) {
    return {
      blocked: true,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }
  return { blocked: false, retryAfterSec: 0 };
}

export function recordLoginFailure(ip: string) {
  const now = Date.now();
  const entry = attempts.get(ip);
  if (!entry || now > entry.resetAt) {
    attempts.set(ip, { failures: 1, resetAt: now + WINDOW_MS });
    return;
  }
  entry.failures += 1;
}

export function resetLoginFailures(ip: string) {
  attempts.delete(ip);
}
