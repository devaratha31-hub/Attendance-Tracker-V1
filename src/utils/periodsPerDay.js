// Number of periods in a college day.
// Students whose registration number starts with 26L31 have 8 periods;
// everyone else keeps the default of 7.
const DEFAULT_PERIODS = 7
const SPECIAL_PERIODS = 8
const SPECIAL_PREFIX = '26L31'

export function getPeriodsPerDay(redgNo = localStorage.getItem('redgNo')) {
  const id = String(redgNo || '').trim().toUpperCase()
  return id.startsWith(SPECIAL_PREFIX) ? SPECIAL_PERIODS : DEFAULT_PERIODS
}

export default getPeriodsPerDay
