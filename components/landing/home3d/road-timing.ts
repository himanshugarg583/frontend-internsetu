export const STATIONS = 6;
const STAGES = STATIONS + 1;

/** Splits overall progress into a stage (one per station, plus the finale) and how far the ride to it has gone. The ball waits at every station. */
export function rideAt(progress: number) {
  const u = Math.max(0, Math.min(0.9999, progress)) * STAGES;
  const stage = Math.floor(u);
  const x = Math.min(1, (u - stage) / 0.72);
  return { stage, ride: x * x * (3 - 2 * x) };
}
export function stationAt(progress: number) {
  const { stage, ride } = rideAt(progress);
  return Math.min(STATIONS - 1, Math.max(0, ride > 0.6 ? stage : stage - 1));
}
/** Progress at which the ball stands at a station. */
export const progressOf = (station: number) => (station + 0.86) / STAGES;
