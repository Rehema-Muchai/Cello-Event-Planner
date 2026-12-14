import { describe, it, expect } from 'vitest';

function calculateBurnRate(spent, total) { return (spent / total) * 100; }
function getBurnRateAlert(rate) {
  if (rate >= 90) return 'CRITICAL';
  if (rate >= 75) return 'WARNING';
  return 'OK';
}

describe('Budget Burn-Rate Calculator', () => {
  it('calculates correct burn rate', () => {
    expect(calculateBurnRate(750, 1000)).toBe(75);
  });
  it('returns WARNING at 75% threshold', () => {
    expect(getBurnRateAlert(75)).toBe('WARNING');
  });
  it('returns CRITICAL at 90% threshold', () => {
    expect(getBurnRateAlert(90)).toBe('CRITICAL');
  });
  it('returns OK below 75%', () => {
    expect(getBurnRateAlert(50)).toBe('OK');
  });
});