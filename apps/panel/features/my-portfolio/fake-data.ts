/**
 * PLACEHOLDER DATA — the backend has no API for these yet.
 * Every UI region that renders something from this file MUST show a
 * <FakeDataBadge />. Delete the entry (and the badge) once a real source exists.
 */

/** Decorative sparkline shapes for KPI cards (no historical series per metric). */
export const FAKE_SPARKLINES = {
  up: [22, 24, 23, 28, 30, 29, 33, 36, 35, 40],
  down: [40, 36, 37, 31, 30, 32, 27, 24, 25, 21],
  flat: [30, 31, 29, 31, 30, 32, 30, 31, 30, 31],
} as const

export type FakeSparklineKind = keyof typeof FAKE_SPARKLINES

export function fakeSparkline(value: number | null | undefined): readonly number[] {
  if (value === null || value === undefined || value === 0) {
    return FAKE_SPARKLINES.flat
  }
  return value > 0 ? FAKE_SPARKLINES.up : FAKE_SPARKLINES.down
}
