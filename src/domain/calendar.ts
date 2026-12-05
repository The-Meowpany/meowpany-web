/** Periods the team already has taken, as [start, end] instants in milliseconds. */
export type Busy = [start: number, end: number][];

/** Whether a call of `minutes` starting at `start` fits without touching a taken period. */
export const isFree = (start: Date, minutes: number, busy: Busy) =>
  !busy.some(([from, to]) => from < start.getTime() + minutes * 60_000 && to > start.getTime());
