import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  formatLocalDate,
  getTodayCompletedFocusCount,
  calculateActualStreak,
  syncStreakWithActivity,
  mergeUserStats,
} from '../../src/utils/stats';
import type { SessionHistoryItem, UserStats } from '../../src/types';

function makeLocalDateKey(year: number, month: number, day: number): string {
  return formatLocalDate(new Date(year, month - 1, day));
}

describe('formatLocalDate', () => {
  it('pads single-digit months and days with leading zeros', () => {
    expect(formatLocalDate(new Date(2026, 0, 5, 9, 30))).toBe('2026-01-05');
  });

  it('preserves local calendar date right before midnight', () => {
    expect(formatLocalDate(new Date(2026, 11, 31, 23, 59, 59))).toBe('2026-12-31');
  });
});

describe('getTodayCompletedFocusCount', () => {
  it('returns 0 for empty or invalid history', () => {
    expect(getTodayCompletedFocusCount([], '2026-12-12')).toBe(0);
    expect(getTodayCompletedFocusCount(undefined, '2026-12-12')).toBe(0);
  });

  it('counts only valid focus sessions on the given local date', () => {
    const today = '2026-12-12';
    const history: SessionHistoryItem[] = [
      { id: 's1', date: new Date(2026, 11, 12, 8, 0).toISOString(), mode: 'focus', durationMinutes: 40 },
      { id: 's2', date: new Date(2026, 11, 12, 10, 0).toISOString(), mode: 'focus', durationMinutes: 25 },
      { id: 'b1', date: new Date(2026, 11, 12, 10, 45).toISOString(), mode: 'shortBreak', durationMinutes: 10 },
      { id: 'b2', date: new Date(2026, 11, 12, 11, 0).toISOString(), mode: 'longBreak', durationMinutes: 20 },
      { id: 'init_1', date: new Date(2026, 11, 12, 11, 30).toISOString(), mode: 'focus', durationMinutes: 40 },
      { id: 'init_2', date: new Date(2026, 11, 12, 12, 0).toISOString(), mode: 'focus', durationMinutes: 40 },
      { id: 'zero', date: new Date(2026, 11, 12, 13, 0).toISOString(), mode: 'focus', durationMinutes: 0 },
      { id: 'bad-date', date: 'not-a-date', mode: 'focus', durationMinutes: 40 },
      { id: 'yesterday', date: new Date(2026, 11, 11, 23, 59, 59).toISOString(), mode: 'focus', durationMinutes: 40 },
    ];

    expect(getTodayCompletedFocusCount(history, today)).toBe(2);
  });
});

describe('calculateActualStreak', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 12, 14, 0, 0));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns 0 streak when dailyActivity and history are both empty', () => {
    const res = calculateActualStreak({}, []);
    expect(res).toEqual({
      streak: 0,
      lastActiveDate: '2026-12-12',
      isTodayCompleted: false,
    });
  });

  it('counts consecutive active days ending today', () => {
    const dailyActivity = {
      '2026-12-10': 40,
      '2026-12-11': 80,
      '2026-12-12': 25,
    };
    const res = calculateActualStreak(dailyActivity, []);
    expect(res).toEqual({
      streak: 3,
      lastActiveDate: '2026-12-12',
      isTodayCompleted: true,
    });
  });

  it('keeps yesterday streak alive when today has no activity yet', () => {
    const dailyActivity = {
      '2026-12-10': 40,
      '2026-12-11': 40,
    };
    const res = calculateActualStreak(dailyActivity, []);
    expect(res).toEqual({
      streak: 2,
      lastActiveDate: '2026-12-11',
      isTodayCompleted: false,
    });
  });

  it('resets streak to 0 when both today and yesterday have no activity', () => {
    const dailyActivity = {
      '2026-12-09': 60,
      '2026-12-10': 40,
    };
    const res = calculateActualStreak(dailyActivity, []);
    expect(res).toEqual({
      streak: 0,
      lastActiveDate: '2026-12-10',
      isTodayCompleted: false,
    });
  });

  it('handles year and month day-boundary rollovers seamlessly', () => {
    vi.setSystemTime(new Date(2026, 0, 1, 0, 5, 0)); // Jan 1, 2026 00:05 local
    const dailyActivity = {
      [makeLocalDateKey(2025, 12, 30)]: 40,
      [makeLocalDateKey(2025, 12, 31)]: 40,
      [makeLocalDateKey(2026, 1, 1)]: 20,
    };
    const res = calculateActualStreak(dailyActivity, []);
    expect(res).toEqual({
      streak: 3,
      lastActiveDate: '2026-01-01',
      isTodayCompleted: true,
    });
  });

  it('counts valid focus history items even if dailyActivity is empty, ignoring placeholders', () => {
    const history: SessionHistoryItem[] = [
      { id: 'init_1', date: new Date(2026, 11, 12, 9, 0).toISOString(), mode: 'focus', durationMinutes: 40 },
      { id: 'b1', date: new Date(2026, 11, 12, 9, 45).toISOString(), mode: 'shortBreak', durationMinutes: 10 },
      { id: 'real_1', date: new Date(2026, 11, 11, 18, 0).toISOString(), mode: 'focus', durationMinutes: 40 },
      { id: 'real_2', date: new Date(2026, 11, 12, 10, 0).toISOString(), mode: 'focus', durationMinutes: 40 },
    ];
    const res = calculateActualStreak({}, history);
    expect(res).toEqual({
      streak: 2,
      lastActiveDate: '2026-12-12',
      isTodayCompleted: true,
    });
  });
});

describe('syncStreakWithActivity', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 12, 14, 0, 0));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const baseStats: UserStats = {
    totalFocusMinutes: 120,
    completedFocusSessions: 3,
    completedShortBreaks: 2,
    completedLongBreaks: 0,
    completedTasksCount: 1,
    streakDays: 0,
    lastActiveDate: '2026-12-12',
    dailyActivity: {},
    history: [],
  };

  it('preserves a manually higher streak when lastActiveDate is yesterday (still alive)', () => {
    const synced = syncStreakWithActivity({
      ...baseStats,
      streakDays: 7,
      lastActiveDate: '2026-12-11',
      dailyActivity: { '2026-12-11': 40 },
    });
    expect(synced.streakDays).toBe(7);
  });

  it('resets a stale manually higher streak when lastActiveDate is older than yesterday', () => {
    const synced = syncStreakWithActivity({
      ...baseStats,
      streakDays: 7,
      lastActiveDate: '2026-12-09',
      dailyActivity: { '2026-12-09': 40 },
    });
    expect(synced.streakDays).toBe(0);
  });
});

describe('mergeUserStats', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 12, 14, 0, 0));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns empty default stats when both inputs are null/undefined', () => {
    const merged = mergeUserStats(null, undefined);
    expect(merged.totalFocusMinutes).toBe(0);
    expect(merged.history).toEqual([]);
    expect(merged.streakDays).toBe(0);
  });

  it('merges dailyActivity by max minutes and deduplicates session history sorted newest-first', () => {
    const a: UserStats = {
      totalFocusMinutes: 80,
      completedFocusSessions: 2,
      completedShortBreaks: 1,
      completedLongBreaks: 0,
      completedTasksCount: 2,
      streakDays: 2,
      lastActiveDate: '2026-12-12',
      dailyActivity: { '2026-12-11': 40, '2026-12-12': 40 },
      history: [
        { id: 's1', date: '2026-12-11T10:00:00.000Z', mode: 'focus', durationMinutes: 40 },
        { id: 's2', date: '2026-12-12T10:00:00.000Z', mode: 'focus', durationMinutes: 40 },
      ],
    };

    const b: UserStats = {
      totalFocusMinutes: 120,
      completedFocusSessions: 3,
      completedShortBreaks: 2,
      completedLongBreaks: 1,
      completedTasksCount: 4,
      streakDays: 3,
      lastActiveDate: '2026-12-12',
      dailyActivity: { '2026-12-12': 80 },
      history: [
        { id: 's2', date: '2026-12-12T10:00:00.000Z', mode: 'focus', durationMinutes: 40 }, // duplicate id
        { id: 's3', date: '2026-12-12T12:00:00.000Z', mode: 'focus', durationMinutes: 40 },
      ],
    };

    const merged = mergeUserStats(a, b);
    expect(merged.dailyActivity['2026-12-11']).toBe(40);
    expect(merged.dailyActivity['2026-12-12']).toBe(80);
    expect(merged.totalFocusMinutes).toBe(120);
    expect(merged.completedFocusSessions).toBe(3);
    expect(merged.completedTasksCount).toBe(4);
    expect(merged.history.map(h => h.id)).toEqual(['s3', 's2', 's1']);
  });
});
