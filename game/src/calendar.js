// calendar.js — the season calendar: 28 days, 4 seasons, 7 days each.
// Builds the sidebar calendar (chips + day grid) and the season tip line.
import { SEASONS, seasonOfDay, dayInSeason, DAYS_PER_SEASON } from './config.js';

/** The 7 days of the current season, as { day, inSeason, isToday, isPast }. */
export function calendarWeek(state) {
  const seasonStart = Math.floor((state.day - 1) / DAYS_PER_SEASON) * DAYS_PER_SEASON + 1;
  const days = [];
  for (let i = 0; i < DAYS_PER_SEASON; i++) {
    const d = seasonStart + i;
    days.push({
      day: d,
      inSeason: dayInSeason(d),
      isToday: d === state.day,
      isPast: d < state.day,
      season: seasonOfDay(d).id,
    });
  }
  return days;
}

/** Short label for the header, e.g. "🌸 Musim Semi — Hari 3/7". */
export function seasonLabel(state) {
  const s = seasonOfDay(state.day);
  return `${s.icon} ${s.name} — Hari ${dayInSeason(state.day)}/7`;
}

export function renderCalendar(state) {
  const row = document.getElementById('season-row');
  const grid = document.getElementById('calendar-grid');
  const tip = document.getElementById('season-tip');
  const current = seasonOfDay(state.day);
  row.innerHTML = '';
  for (const s of SEASONS) {
    const chip = document.createElement('div');
    chip.className = `season-chip ${s.id}${s.id === current.id ? ' now' : ''}`;
    chip.textContent = `${s.icon} ${s.name.replace('Musim ', '')}`;
    row.appendChild(chip);
  }
  grid.innerHTML = '';
  for (const d of calendarWeek(state)) {
    const cell = document.createElement('div');
    cell.className = `cal-day ${d.season}${d.isToday ? ' today' : ''}${d.isPast ? ' past' : ''}`;
    cell.textContent = d.inSeason;
    cell.title = `Hari ${d.day} — ${seasonOfDay(d.day).name}`;
    grid.appendChild(cell);
  }
  const seasonIdx = Math.floor((state.day - 1) / DAYS_PER_SEASON);
  const year = Math.floor((state.day - 1) / 28) + 1;
  tip.textContent = `${current.tip} Tahun ${year}, musim ke-${seasonIdx + 1} dari 4. ` +
    `Hari ke-${dayInSeason(state.day)} dari 7 di musim ini.`;
}
