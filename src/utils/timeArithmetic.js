const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
                'July', 'August', 'September', 'October', 'November', 'December'];

export function toMinutes(hhmmStr) {
  const m = hhmmStr.match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return 0;
  return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
}

export function formatHHMM(totalMinutes) {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${h}:${String(m).padStart(2, '0')}`;
}

export function addTimes(hhmmStrings) {
  return formatHHMM(hhmmStrings.reduce((sum, s) => sum + toMinutes(s), 0));
}

// Parse "YYYY-MM-DD" as a local date (avoids UTC-vs-local day-shift bugs)
function localDate(dateStr) {
  const [y, mo, d] = dateStr.split('-').map(Number);
  return new Date(y, mo - 1, d);
}

export function getDayOfWeek(dateStr) {
  return DAYS[localDate(dateStr).getDay()];
}

// Returns the Sunday that ends the workweek containing dateStr
export function getWeekEndingSunday(dateStr) {
  const d = localDate(dateStr);
  const dayOfWeek = d.getDay(); // 0 = Sun
  d.setDate(d.getDate() + (dayOfWeek === 0 ? 0 : 7 - dayOfWeek));
  return d;
}

export function formatWeekEndingDisplay(date) {
  return `${MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

export function formatDateMMDDYY(dateStr) {
  const [y, mo, d] = dateStr.split('-');
  return `${mo}/${d}/${y.slice(2)}`;
}

// Groups entries by ISO workweek (ending Sunday), sorted chronologically.
// Returns array of [weekKey, { weekEnding, lac: [], ups: [] }]
export function groupEntriesByWeek(entries) {
  const weeks = new Map();

  for (const entry of entries) {
    const weekEnding = getWeekEndingSunday(entry.date);
    const key = weekEnding.toISOString().split('T')[0];

    if (!weeks.has(key)) {
      weeks.set(key, { weekEnding, lac: [], ups: [] });
    }

    const week = weeks.get(key);
    if (entry.jobType === 'LAC') week.lac.push(entry);
    else week.ups.push(entry);
  }

  const sorted = [...weeks.entries()].sort(([a], [b]) => a.localeCompare(b));

  for (const [, week] of sorted) {
    week.lac.sort((a, b) => a.date.localeCompare(b.date));
    week.ups.sort((a, b) => a.date.localeCompare(b.date));
  }

  return sorted;
}
