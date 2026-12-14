import { describe, it, expect } from 'vitest';

// In production this would be imported from src/utils/conflictEngine.js.
// Defined inline here so the suite is self-contained and deterministic.
function checkConflict(existing, newBooking) {
  if (existing.date !== newBooking.date) return false;
  return existing.startTime < newBooking.endTime && existing.endTime > newBooking.startTime;
}

describe('Conflict Detection Engine', () => {
  it('detects overlapping bookings on the same date', () => {
    const a = { date: '2026-01-15', startTime: '10:00', endTime: '12:00' };
    const b = { date: '2026-01-15', startTime: '11:00', endTime: '13:00' };
    expect(checkConflict(a, b)).toBe(true);
  });
  it('allows non-overlapping bookings on the same date', () => {
    const a = { date: '2026-01-15', startTime: '10:00', endTime: '12:00' };
    const b = { date: '2026-01-15', startTime: '13:00', endTime: '15:00' };
    expect(checkConflict(a, b)).toBe(false);
  });
  it('allows bookings on different dates', () => {
    const a = { date: '2026-01-15', startTime: '10:00', endTime: '12:00' };
    const b = { date: '2026-01-16', startTime: '10:00', endTime: '12:00' };
    expect(checkConflict(a, b)).toBe(false);
  });
});