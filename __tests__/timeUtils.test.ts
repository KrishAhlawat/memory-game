/**
 * Time Utils Tests
 */

import { describe, it, expect } from 'vitest';
import { formatTime, formatTimeHuman, parseTime, formatDate, getRelativeTime } from '@/lib/timeUtils';

describe('formatTime', () => {
  it('should format 0 seconds', () => {
    expect(formatTime(0)).toBe('00:00');
  });

  it('should format seconds only', () => {
    expect(formatTime(45)).toBe('00:45');
  });

  it('should format minutes and seconds', () => {
    expect(formatTime(125)).toBe('02:05');
  });

  it('should format large times', () => {
    expect(formatTime(3661)).toBe('61:01');
  });
});

describe('formatTimeHuman', () => {
  it('should format seconds only', () => {
    expect(formatTimeHuman(45)).toBe('45 seconds');
  });

  it('should handle singular second', () => {
    expect(formatTimeHuman(1)).toBe('1 second');
  });

  it('should format minutes only', () => {
    expect(formatTimeHuman(120)).toBe('2 minutes');
  });

  it('should format minutes and seconds', () => {
    expect(formatTimeHuman(125)).toBe('2 minutes 5 seconds');
  });
});

describe('parseTime', () => {
  it('should parse MM:SS format', () => {
    expect(parseTime('00:45')).toBe(45);
    expect(parseTime('02:05')).toBe(125);
    expect(parseTime('10:00')).toBe(600);
  });
});
