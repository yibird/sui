/**
 * Schedules `callback` after `count` animation frames (default `1`).
 * Returns an idempotent cancel function. Falls back to immediate execution when
 * `requestAnimationFrame` is unavailable or `count <= 0`.
 */
export function nextFrame(callback: () => void, count = 1): () => void {
  const frames = Math.max(0, Math.floor(count));
  if (frames === 0 || typeof requestAnimationFrame !== "function") {
    callback();
    return () => {};
  }

  let rafId: number | undefined;
  let cancelled = false;
  let remaining = frames;

  const tick = () => {
    rafId = undefined;
    if (cancelled) return;
    remaining -= 1;
    if (remaining <= 0) {
      callback();
    } else {
      rafId = requestAnimationFrame(tick);
    }
  };

  rafId = requestAnimationFrame(tick);

  return () => {
    cancelled = true;
    if (rafId !== undefined && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(rafId);
      rafId = undefined;
    }
  };
}
