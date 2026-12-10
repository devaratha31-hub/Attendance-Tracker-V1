// Number of periods in a college day.
// 1. Preferred: count the "Period N" columns in the student's timetable
//    (same data the /timetable endpoint returns and TimeTable.jsx caches
//    in localStorage under "timetable").
// 2. Fallback (no timetable / fetch failed / unexpected format):
//    8 for registration numbers starting with 26L31 (any case), else 7.
const DEFAULT_PERIODS = 7
const SPECIAL_PERIODS = 8
const SPECIAL_PREFIX = '26L31'
const MIN_VALID = 1
const MAX_VALID = 12

// Fallback based only on the registration number.
export function getDefaultPeriodsPerDay(redgNo = localStorage.getItem('redgNo')) {
  const id = String(redgNo || '').trim().toUpperCase()
  return id.startsWith(SPECIAL_PREFIX) ? SPECIAL_PERIODS : DEFAULT_PERIODS
}

// Count periods from a timetable array (first row = headers like
// "Day of week", "Period 1 (09:00 AM-09:50 AM)", "Break", ...).
// Returns null when the timetable can't be used.
export function getPeriodsFromTimetable(timetable) {
  try {
    const data = typeof timetable === 'string' ? JSON.parse(timetable) : timetable
    if (!Array.isArray(data) || !Array.isArray(data[0])) return null
    const count = data[0]
      .slice(1)
      .filter((h) => /period\s*\d+/i.test(String(h || '')))
      .length
    return count >= MIN_VALID && count <= MAX_VALID ? count : null
  } catch {
    return null
  }
}

// Timetable first, registration-number fallback second.
// A cached timetable tagged with another student's number is ignored.
export function getPeriodsPerDay(
  redgNo = localStorage.getItem('redgNo'),
  timetable = localStorage.getItem('timetable'),
  owner = localStorage.getItem('timetableOwner'),
) {
  const id = String(redgNo || '').trim().toUpperCase()
  const ownerId = String(owner || '').trim().toUpperCase()
  const usable = !ownerId || ownerId === id
  return (usable ? getPeriodsFromTimetable(timetable) : null) ?? getDefaultPeriodsPerDay(redgNo)
}

export default getPeriodsPerDay
