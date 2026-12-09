import { describe, expect, it } from 'vitest';
import { createKimiI18n } from '@moonshot-ai/app-i18n';
import type { Translator } from '../src/contracts';
import { cronScheduleText, humanizeCronSchedule } from '../src/lib/cronSchedule';

function translator(locale: 'en'): Translator {
  const i18n = createKimiI18n({ locale });
  return (key, params) => (params === undefined ? i18n.global.t(key) : i18n.global.t(key, params));
}

const en = translator('en');

describe('humanizeCronSchedule', () => {
  it.each([
    ['* * * * *', 'Every minute'],
    ['*/5 * * * *', 'Every 5 minutes'],
    ['*/1 * * * *', 'Every minute'],
    ['7 * * * *', 'Hourly at minute 7'],
    ['30 9 * * *', 'Daily at 09:30'],
    ['0 9 * * 1-5', 'Weekdays at 09:00'],
    ['0 9 * * 1', 'Mondays at 09:00'],
    ['0 9 * * 7', 'Sundays at 09:00'],
    ['0 9 15 * *', 'Monthly on day 15 at 09:00'],
    ['49 18 19 9 *', 'Yearly on Sep 19 at 18:49'],
    ['0 0 1 1 *', 'Yearly on Jan 1 at 00:00'],
  ])('humanizes %s', (cron, enText) => {
    expect(humanizeCronSchedule(en, cron)).toBe(enText);
  });

  it.each(['0 */2 * * *', '0 9 * * 1,3', '0 9 1-5 * *', 'not a cron', '0 9 * *', '61 * * * *', '0 25 * * *', '*/40 * * * *', '*/7 * * * *'])(
    'falls back for %s',
    (cron) => {
      expect(humanizeCronSchedule(en, cron)).toBeUndefined();
    },
  );
});

describe('cronScheduleText', () => {
  it('returns the human schedule when a pattern matches', () => {
    expect(cronScheduleText(en, '*/5 * * * *')).toBe('Every 5 minutes');
  });

  it('falls back to the raw expression when no pattern matches', () => {
    expect(cronScheduleText(en, '0 9 * * 1,3')).toBe('0 9 * * 1,3');
  });
});

describe('humanizeCronSchedule one-shot mode', () => {
  it('humanizes pinned one-shot datetimes', () => {
    expect(humanizeCronSchedule(en, '49 18 19 9 *', false)).toBe('Sep 19 at 18:49');
  });

  it.each(['0 9 * * *', '*/5 * * * *', '0 9 * * 1', '0 9 15 * *'])(
    'returns no periodic copy for one-shot %s',
    (cron) => {
      expect(humanizeCronSchedule(en, cron, false)).toBeUndefined();
    },
  );
});
