// Roadmap scoring logic. Reach is limited to 0 to 1,000,000 people a quarter
// in this planner, anything outside is limited to that range and explained
// in the form, so one huge typo cannot flatten every other score.
export const MAX_REACH = 1000000;
export function clamp(n, lo, hi) {
  n = Number(n);
  if (!Number.isFinite(n)) n = lo;
  return Math.min(hi, Math.max(lo, n));
}
export function clampNumber(value, min = 0, max = MAX_REACH) { return clamp(value, min, max); }
export function riceScore(item = {}) {
  const reach = clamp(item.reach, 0, MAX_REACH);
  const impact = clamp(item.impact, 0, 3);
  const confidence = clamp(item.confidence, 0, 100) / 100;
  const effort = clamp(item.effort, 0.1, MAX_REACH);
  return reach * impact * confidence / effort;
}
export function iceScore(item = {}) {
  return (clamp(item.iceImpact, 1, 10) + clamp(item.iceConfidence, 1, 10) + clamp(item.iceEase, 1, 10)) / 3;
}
