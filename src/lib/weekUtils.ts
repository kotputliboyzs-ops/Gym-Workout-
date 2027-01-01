import { DAY_ORDER, DayKey, WeekInfo } from '../types/gym';

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function getMondayOfWeek(date: Date): Date {
  const local = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const jsDay = local.getDay(); // 0 = Sun, 1 = Mon, ...
  const diffToMonday = jsDay === 0 ? -6 : 1 - jsDay;
  local.setDate(local.getDate() + diffToMonday);
  return local;
}

export function getDayKeyFromDate(date: Date): DayKey {
  const jsDay = date.getDay();
  return jsDay === 0 ? 'sun' : DAY_ORDER[jsDay - 1];
}

/**
 * Returns ISO week key matching ^\d{4}-W\d{2}$ (e.g., 2026-W53).
 * Uses Monday as the first day of the week so every new Monday automatically starts fresh.
 */
export function getIsoWeekKey(date: Date): string {
  const target = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const dayNum = (target.getDay() + 6) % 7; // Mon=0 ... Sun=6
  target.setDate(target.getDate() - dayNum + 3); // Nearest Thursday determines ISO year
  const isoYear = target.getFullYear();
  const firstThursday = new Date(isoYear, 0, 4);
  const firstDayNum = (firstThursday.getDay() + 6) % 7;
  firstThursday.setDate(firstThursday.getDate() - firstDayNum + 3);
  const weekNumber =
    1 + Math.round((target.getTime() - firstThursday.getTime()) / (7 * 24 * 60 * 60 * 1000));
  return `${isoYear}-W${pad2(weekNumber)}`;
}

export function formatWeekRangeLabel(weekStartIso: string, weekEndIso: string): string {
  const [sy, sm, sd] = weekStartIso.split('-').map(Number);
  const [ey, em, ed] = weekEndIso.split('-').map(Number);
  const start = new Date(sy, sm - 1, sd);
  const end = new Date(ey, em - 1, ed);
  const monthFmt = new Intl.DateTimeFormat('en-US', { month: 'short' });
  const startMonth = monthFmt.format(start);
  const endMonth = monthFmt.format(end);
  if (sy === ey && sm === em) {
    return `${startMonth} ${sd} – ${ed}, ${ey}`;
  }
  if (sy === ey) {
    return `${startMonth} ${sd} – ${endMonth} ${ed}`;
  }
  return `${startMonth} ${sd}, ${sy} – ${endMonth} ${ed}, ${ey}`;
}

export function getCurrentWeekInfo(now: Date = new Date()): WeekInfo {
  const monday = getMondayOfWeek(now);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  const weekStart = formatIsoDate(monday);
  const weekEnd = formatIsoDate(sunday);
  const todayDayKey = getDayKeyFromDate(now);
  const todayIdx = DAY_ORDER.indexOf(todayDayKey); // Mon=0 ... Sun=6
  const daysUntilReset = 7 - todayIdx; // Sun=1 day left, Mon=7 days left

  const monthFmt = new Intl.DateTimeFormat('en-US', { month: 'short' });
  const datesByDay = {} as WeekInfo['datesByDay'];

  DAY_ORDER.forEach((key, idx) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + idx);
    datesByDay[key] = {
      dayNum: d.getDate(),
      monthShort: monthFmt.format(d),
      iso: formatIsoDate(d),
    };
  });

  return {
    weekKey: getIsoWeekKey(now),
    weekStart,
    weekEnd,
    rangeLabel: formatWeekRangeLabel(weekStart, weekEnd),
    todayDayKey,
    daysUntilReset,
    datesByDay,
  };
}
