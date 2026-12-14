import { describe, it, expect } from 'vitest';

function calculateSuccessScore(budget, tasks, attendance) {
  return (budget * 0.4) + (tasks * 0.35) + (attendance * 0.25);
}

describe('Post-Event Success Score', () => {
  it('calculates a perfect score', () => {
    expect(calculateSuccessScore(100, 100, 100)).toBe(100);
  });
  it('applies the correct weights', () => {
    expect(calculateSuccessScore(80, 90, 70)).toBe(81);
  });
  it('handles zero values', () => {
    expect(calculateSuccessScore(0, 0, 0)).toBe(0);
  });
});