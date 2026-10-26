// JavaScript port of the bunkerfastapi scraper (app.py). Same logic, same response shapes.
import { createCipheriv } from 'node:crypto'
import * as cheerio from 'cheerio'

export const PORTALS = {
  viit: 'vignanit',
  view: 'vignanvskp',
  vpharma: 'vignanpharma',
}

const AES_KEY = '8701661282118308'
const AES_IV = '8701661282118308'

class HttpError extends Error {
  constructor(status, body) {
    super(JSON.stringify(body))
    this.status = status
    this.body = body
  }
}

// ---------- helpers mirroring Python / BeautifulSoup behaviour ----------

const load = (html) => cheerio.load(html, { _useHtmlParser2: true })

const collectStrings = (node, out) => {
  for (const c of node.children || []) {
    if (c.type === 'text') out.push(c.data)
    else if (c.type === 'tag') collectStrings(c, out)
  }
  return out
}

// BeautifulSoup get_text(separator, strip=True)
const getText = (el, sep = '') =>
  collectStrings(el, [])
    .map((s) => s.trim())
    .filter(Boolean)
    .join(sep)

const NBSP = / /g
const cellText = (el) => getText(el).replace(NBSP, '')

const rowCells = ($, row) => $(row).find('td, th').toArray().map((c) => cellText(c))

// Python float -> str ("75.0", "86.67")
const pyFloat = (x) => (Number.isInteger(x) ? x.toFixed(1) : String(x))
const round2 = (x) => Number(x.toFixed(2))
const FLOAT_RE = /^\s*[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?\s*$/
const INT_RE = /^\s*[+-]?\d+\s*$/
const at = (arr, n) => arr[arr.length - n]

// ---------- crypto + session ----------

const encryptPassword = (plaintext, key = AES_KEY, iv = AES_IV) => {
  const cipher = createCipheriv('aes-128-cbc', Buffer.from(key), Buffer.from(iv))
  return Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]).toString('base64')
}

class Session {
  constructor(headers = {}) {
    this.cookies = new Map()
    this.headers = {
      'User-Agent': 'python-requests/2.31.0',
      Accept: '*/*',
      ...headers,
    }
  }

  cookieHeader() {
    return [...this.cookies].map(([k, v]) => `${k}=${v}`).join('; ')
  }

  storeCookies(res) {
    for (const line of res.headers.getSetCookie()) {
      const [pair] = line.split(';')
      const i = pair.indexOf('=')
      if (i > 0) this.cookies.set(pair.slice(0, i).trim(), pair.slice(i + 1).trim())
    }
  }

  async request(method, url, { params, headers = {}, body } = {}) {
    let u = new URL(url)
    if (params) for (const [k, v] of Object.entries(params)) u.searchParams.set(k, String(v))
    let m = method
    let b = body

    for (let hops = 0; hops < 10; hops++) {
      const h = { ...this.headers, ...headers }
      const hasCookie = Object.keys(h).some((k) => k.toLowerCase() === 'cookie')
      const ck = this.cookieHeader()
      if (!hasCookie && ck) h.Cookie = ck
      if (m === 'GET') for (const k of Object.keys(h)) if (k.toLowerCase() === 'content-type') delete h[k]

      const res = await fetch(u, {
        method: m,
        headers: h,
        body: m === 'GET' ? undefined : b,
        redirect: 'manual',
        signal: AbortSignal.timeout(40000),
      })
      this.storeCookies(res)

      const loc = res.headers.get('location')
      if ([301, 302, 303, 307, 308].includes(res.status) && loc) {
        await res.arrayBuffer()
        u = new URL(loc, u)
        if (res.status !== 307 && res.status !== 308) {
          m = 'GET'
          b = undefined
        }
        continue
      }
      return { status: res.status, text: await res.text() }
    }
    throw new Error('Too many redirects')
  }

  get(url, opts) {
    return this.request('GET', url, opts)
  }

  post(url, opts) {
    return this.request('POST', url, opts)
  }
}

const webBase = (slug) => `https://webprosindia.com/${slug}`

const resolveCredentials = (studentId, password, code) => {
  if (!studentId || !password || !code) {
    throw new HttpError(400, { detail: { error: 'Missing student_id, password, or code' } })
  }
  const codeKey = code.trim().toLowerCase()
  const portal = PORTALS[codeKey]
  if (!portal) {
    throw new HttpError(400, {
      detail: { error: 'Invalid code', valid_codes: Object.keys(PORTALS) },
    })
  }
  return { portal, codeKey }
}

const inputValue = ($, name) => {
  const v = $(`input[name="${name}"]`).first().attr('value')
  if (v === undefined) throw new Error(`Login form field ${name} not found`)
  return v
}

const loginForm = ($, studentId, password) => ({
  __VIEWSTATE: inputValue($, '__VIEWSTATE'),
  __VIEWSTATEGENERATOR: inputValue($, '__VIEWSTATEGENERATOR'),
  __EVENTVALIDATION: inputValue($, '__EVENTVALIDATION'),
  txtId2: studentId,
  txtPwd2: password,
  hdnpwd2: encryptPassword(password),
  'imgBtn2.x': '0',
  'imgBtn2.y': '0',
})

const form = (obj) => new URLSearchParams(obj).toString()
const FORM_CT = { 'Content-Type': 'application/x-www-form-urlencoded' }

// ---------- attendance ----------

export async function fetchAttendance(studentId, password, portalSlug, code) {
  const target = code === 'vpharma' ? 0.8 : 0.75
  const gap = 1 - target

  const session = new Session()
  const base = webBase(portalSlug)
  const loginUrl = `${base}/default.aspx`

  const $login = load((await session.get(loginUrl)).text)
  await session.post(loginUrl, { headers: FORM_CT, body: form(loginForm($login, studentId, password)) })

  const resp = await session.get(`${base}/Academics/studentacadamicregister.aspx`, { params: { scrid: 2 } })
  const $ = load(resp.text)
  const table = $('#tblReport table').first()
  if (!table.length) return { error: 'Attendance table not found' }

  const parsedRows = []
  table.find('tr').each((_, row) => {
    const cells = rowCells($, row)
    if (cells.length) parsedRows.push(cells)
  })

  const rollNumber = parsedRows.length > 3 ? parsedRows[3][1] : studentId
  if (!parsedRows[6]) throw new Error('Attendance table has unexpected layout')
  const headers = parsedRows[6]
  const dataRows = parsedRows.slice(7)

  const subjectwiseSummary = []
  let totalAttended = 0
  let totalHeld = 0

  for (const row of dataRows) {
    if (row.length < 4) continue
    const subjectName = row[1].trim()
    if (subjectName.toLowerCase() === 'subject') continue

    const attedHeld = row[row.length - 2]
    const percentageRaw = row[row.length - 1]
    if (!attedHeld.includes('/')) continue

    const parts = attedHeld.split('/')
    if (parts.length !== 2 || !parts.every((p) => INT_RE.test(p))) continue
    const [attended, held] = parts.map((p) => parseInt(p, 10))
    if (held === 0) continue

    const percentage = FLOAT_RE.test(percentageRaw)
      ? parseFloat(percentageRaw)
      : round2((attended / held) * 100)

    totalAttended += attended
    totalHeld += held

    let hoursCanSkip
    let hoursNeeded
    if (percentage >= target * 100) {
      hoursCanSkip = Math.trunc((attended - target * held) / target)
      hoursNeeded = 0
    } else {
      hoursCanSkip = 0
      hoursNeeded = Math.trunc((target * held - attended) / gap)
    }

    subjectwiseSummary.push({
      subject_name: subjectName,
      attended,
      held,
      percentage: `${pyFloat(percentage)}%`,
      hours_can_skip: hoursCanSkip,
      hours_needed: hoursNeeded,
    })
  }

  const totalPercentage = totalHeld ? round2((totalAttended / totalHeld) * 100) : 0.0

  let hoursCanSkip
  let additionalHoursNeeded
  if (totalPercentage >= target * 100) {
    hoursCanSkip = Math.trunc((totalAttended - target * totalHeld) / target)
    additionalHoursNeeded = 0
  } else {
    hoursCanSkip = 0
    additionalHoursNeeded = Math.trunc((target * totalHeld - totalAttended) / gap)
  }

  return {
    roll_number: rollNumber,
    total_info: {
      total_attended: totalAttended,
      total_held: totalHeld,
      total_percentage: `${pyFloat(totalPercentage)}%`,
      hours_can_skip: hoursCanSkip,
      additional_hours_needed: additionalHoursNeeded,
    },
    subjectwise_summary: subjectwiseSummary,
    attendance_table: { headers, rows: dataRows },
  }
}

// ---------- timetable ----------

const collectTables = ($, html, dayWords, allocWords) => {
  const timetable = []
  const allocation = []
  $('table').each((_, table) => {
    const rows = $(table).find('tr').toArray()
    if (!rows.length) return
    const allText = rows
      .flatMap((row) => $(row).find('td, th').toArray().map((c) => getText(c)))
      .join(' ')
      .toLowerCase()

    const dest = dayWords.some((w) => allText.includes(w))
      ? timetable
      : allocWords.some((w) => allText.includes(w))
        ? allocation
        : null
    if (!dest) return
    for (const row of rows) {
      const cells = rowCells($, row)
      if (cells.length && cells.some(Boolean)) dest.push(cells)
    }
  })
  return { timetable, allocation }
}

export async function fetchTimetable(studentId, password, portalSlug) {
  const session = new Session({
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
  })
  const base = webBase(portalSlug)
  const loginUrl = `${base}/default.aspx`

  const $login = load((await session.get(loginUrl)).text)
  await session.post(loginUrl, { headers: FORM_CT, body: form(loginForm($login, studentId, password)) })

  const timetableUrl = `${base}/Academics/TimeTableReport.aspx`
  const resp = await session.get(timetableUrl, { params: { scrid: 18 } })

  const match = new RegExp(`src="(/${portalSlug}/ajax/Academics_TimeTableReport[^"]+\\.ashx)"`).exec(resp.text)
  if (!match) return { error: 'Could not find AJAX endpoint URL' }

  const ajaxUrl = `https://webprosindia.com${match[1]}`
  const ajax = await session.post(ajaxUrl, {
    params: { _method: 'getTimeTableReport', _session: 'r' },
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
      'X-Requested-With': 'XMLHttpRequest',
      Referer: `${timetableUrl}?scrid=18`,
    },
    body: '',
  })

  if (ajax.status !== 200) return { error: `Failed to fetch timetable data: ${ajax.status}` }

  let result
  let isJson = true
  try {
    result = JSON.parse(ajax.text)
  } catch {
    isJson = false
  }

  if (isJson) {
    try {
      if (result && typeof result === 'object' && !Array.isArray(result) && result.error) {
        return { error: result.error }
      }
      const htmlContent =
        result && typeof result === 'object' && !Array.isArray(result) ? result.value || result.d : result
      if (!htmlContent) return { error: 'No timetable data returned', response: result }

      const $ = load(String(htmlContent))
      if (!$('table').length) {
        return { error: 'No tables found in response', html_preview: String(htmlContent).slice(0, 500) }
      }
      const { timetable, allocation } = collectTables(
        $, htmlContent,
        ['day', 'monday', 'tuesday', 'wednesday'],
        ['subject code', 'subject name', 'faculty'],
      )
      return { timetable, subject_allocation: allocation }
    } catch (e) {
      return { error: `Error parsing timetable: ${e.message}` }
    }
  }

  const $ = load(ajax.text)
  if ($('table').length) {
    const { timetable, allocation } = collectTables(
      $, ajax.text,
      ['day', 'monday', 'tuesday'],
      ['subject code', 'subject'],
    )
    return { timetable, subject_allocation: allocation }
  }
  return { error: 'Invalid response format', response_preview: ajax.text.slice(0, 500) }
}

// ---------- register ----------

export async function fetchRegister(studentId, password, portalSlug) {
  const session = new Session()
  const base = webBase(portalSlug)
  const loginUrl = `${base}/default.aspx`

  const $login = load((await session.get(loginUrl)).text)
  await session.post(loginUrl, {
    headers: {
      ...FORM_CT,
      Origin: 'https://webprosindia.com',
      Referer: loginUrl,
      'User-Agent': 'Mozilla/5.0',
    },
    body: form(loginForm($login, studentId, password)),
  })

  const frmAuth = session.cookies.get('frmAuth')
  const sessionId = session.cookies.get('ASP.NET_SessionId')
  if (!(frmAuth && sessionId)) return { error: 'Failed to retrieve login cookies' }

  const resp = await session.get(`${base}/Academics/studentacadamicregister.aspx`, {
    headers: {
      cookie: `ASP.NET_SessionId=${sessionId}; frmAuth=${frmAuth}`,
      referer: `${base}/StudentMaster.aspx`,
      'user-agent': 'Mozilla/5.0',
    },
    params: { scrid: 2 },
  })
  if (resp.status !== 200) return { error: 'Failed to fetch attendance data' }

  const $ = load(resp.text)
  const table = $('#tblReport table').first()
  if (!table.length) return { error: 'Attendance table not found' }

  const parsedRows = []
  table.find('tr').each((_, row) => {
    const cells = rowCells($, row)
    if (cells.length) parsedRows.push(cells)
  })
  if (parsedRows.length < 7) return { error: 'Failed to parse attendance data' }

  return {
    roll_number: parsedRows.length > 3 ? parsedRows[3][1] : studentId,
    attendance_table: { headers: parsedRows[6], rows: parsedRows.slice(7) },
  }
}

// ---------- profile / details ----------

const KEY_MAP = {
  'Admission.No': 'admission_no',
  RollNo: 'roll_no',
  Name: 'name',
  Course: 'course',
  Branch: 'branch',
  Semester: 'semester',
  Gender: 'gender',
  DOB: 'dob',
  Nationality: 'nationality',
  Religion: 'religion',
  'Entrance Type': 'entrance_type',
  'EAMCET/ECET Rank': 'eamcet_rank',
  'Seat Type': 'seat_type',
  'Category & Caste': 'category_caste',
  'Joining Date': 'joining_date',
  'Phone.No': 'phone',
  'Mobile.No': 'mobile',
  Email: 'email',
  'Aadhar.No': 'aadhar_no',
  Scholarship: 'scholarship',
  'Father Name': 'father_name',
  'Mother Name': 'mother_name',
  'Father Mobile.No': 'father_mobile',
  'Mother Mobile.No': 'mother_mobile',
  'Annual Income': 'annual_income',
  'Correspondence Address': 'correspondence_address',
  'Permanent Address': 'permanent_address',
}

const totalsRow = (cells) => ({
  fee_amount: cells.length >= 9 ? at(cells, 9) : '',
  concession: cells.length >= 8 ? at(cells, 8) : '',
  payable: cells.length >= 7 ? at(cells, 7) : '',
  paid: cells.length >= 6 ? at(cells, 6) : '',
  due: cells.length >= 3 ? at(cells, 3) : '',
  excess_paid: cells.length >= 2 ? at(cells, 2) : '0',
  refund: cells.length >= 1 ? at(cells, 1) : '0',
})

export async function fetchProfile(studentId, password, portalSlug) {
  const session = new Session()
  const base = webBase(portalSlug)
  const loginUrl = `${base}/default.aspx`

  const $login = load((await session.get(loginUrl)).text)
  await session.post(loginUrl, {
    headers: {
      ...FORM_CT,
      Origin: 'https://webprosindia.com',
      Referer: loginUrl,
      'User-Agent': 'Mozilla/5.0',
    },
    body: form(loginForm($login, studentId, password)),
  })

  const frmAuth = session.cookies.get('frmAuth')
  const sessionId = session.cookies.get('ASP.NET_SessionId')
  if (!(frmAuth && sessionId)) return { error: 'Failed to retrieve login cookies' }

  const profileUrl = `${base}/ajax/StudentProfile,App_Web_studentprofile.aspx.a2a1b31c.ashx`
  const resp = await session.post(profileUrl, {
    params: { _method: 'ShowStudentProfileNew', _session: 'rw' },
    headers: {
      Cookie: `ASP.NET_SessionId=${sessionId}; frmAuth=${frmAuth}`,
      Referer: `${base}/Academics/StudentProfile.aspx?scrid=17`,
      Accept: '*/*',
      'Content-Type': 'text/plain;charset=UTF-8',
      Origin: 'https://webprosindia.com',
      'X-Requested-With': 'XMLHttpRequest',
      'User-Agent': 'Mozilla/5.0',
    },
    body: `RollNo=${studentId}\nisImageDisplay=false`,
  })
  if (resp.status >= 400) throw new Error(`Profile request failed: ${resp.status}`)

  const $ = load(resp.text.replaceAll("\\'", "'"))

  // --- bio ---
  let bio = {}
  const bioDiv = $('div#divProfile_BioData').first()
  if (bioDiv.length) {
    const raw = {}
    bioDiv.find('tr').each((_, row) => {
      const tds = $(row).find('td').toArray()
      let i = 0
      while (i < tds.length) {
        const label = cellText(tds[i])
        if (i + 1 < tds.length && getText(tds[i + 1]) === ':' && i + 2 < tds.length) {
          const value = getText(tds[i + 2]).replace(NBSP, '').replace(/\r\n/g, ', ').trim()
          if (label && value) raw[label] = value
          i += 3
        } else {
          i += 1
        }
      }
    })
    bio = {}
    for (const [k, v] of Object.entries(raw)) if (v) bio[KEY_MAP[k] ?? k] = v
  }

  // --- fees ---
  const feeResult = {}
  const yearFees = {}
  let currentYear = null
  let lastFee = null

  const feeDiv = $('div#divProfile_Fees').first()
  if (feeDiv.length) {
    feeDiv.find('tr').each((_, row) => {
      const cells = $(row)
        .find('td')
        .toArray()
        .map((td) => getText(td).replace(NBSP, '').replace(/,/g, ''))
      const $row = $(row)
      if (!cells.length) return

      if ($row.hasClass('reportHeading2WithBackground')) {
        const text = cells[0]
        const up = text.toUpperCase()
        if (up.includes('YEAR') && !up.includes('TOTAL') && !up.includes('GRAND')) {
          currentYear = text
          yearFees[currentYear] = []
        } else if (up.includes('TOTAL') && !up.includes('GRAND')) {
          if (currentYear && cells.length >= 6) {
            feeResult.year_totals = feeResult.year_totals || {}
            feeResult.year_totals[currentYear] = totalsRow(cells)
          }
        } else if (up.includes('GRAND')) {
          if (cells.length >= 6) feeResult.grand_total = totalsRow(cells)
        }
      } else if ($row.hasClass('reportHeading1') && cells.length) {
        feeResult.balance_in_words = cells.length > 1 ? at(cells, 1) : cells[0]
      } else if (currentYear) {
        if (cells.length >= 5 && /^\d+$/.test(cells[0])) {
          const feeItem = {
            sl_no: cells[0],
            fee_name: cells[1],
            fee_amount: cells[2],
            concession: cells[3],
            payable: cells[4],
            payments: [],
          }
          if (cells.length > 5) {
            feeItem.payments.push({
              paid: cells[5] ?? '',
              rec_no: cells[6] ?? '',
              rec_date: cells[7] ?? '',
            })
          }
          yearFees[currentYear].push(feeItem)
          lastFee = feeItem
        } else if (cells.length >= 3 && lastFee) {
          lastFee.payments.push({ paid: cells[0] ?? '', rec_no: cells[1] ?? '', rec_date: cells[2] ?? '' })
        }
      }
    })
    feeResult.fee_items = yearFees
  }

  // --- past performance ---
  const performancePast = { cgpa: 'NA', credits: 'NA', percentage: 'NA', semesters: [] }
  const pastDiv = $('div#divProfile_Past').first()
  if (pastDiv.length) {
    for (const span of pastDiv.find('span').toArray()) {
      const text = getText(span, ' ').replace(NBSP, ' ')
      if (text.includes('CGPA') && text.includes('Credits')) {
        const parts = text.split(/\s+/).filter(Boolean)
        parts.forEach((p, i) => {
          if (p === 'CGPA:' && i + 1 < parts.length) performancePast.cgpa = parts[i + 1]
          else if (p === 'Credits:' && i + 1 < parts.length) performancePast.credits = parts[i + 1]
          else if (p === '%' && i - 1 >= 0) performancePast.percentage = parts[i - 1]
        })
        break
      }
    }

    for (const span of pastDiv.find('span.reportHeading2').toArray()) {
      const semName = getText(span)
      if (semName.toUpperCase().includes('EXTERNAL')) continue

      const table = $(span).nextAll('table').first()
      if (!table.length) continue
      const rows = table.find('tr').toArray()
      if (rows.length < 2) continue

      const subjects = $(rows[0]).find('td').toArray().map(cellText).slice(1)
      const semData = { semester: semName, subjects: {}, sgpa: null, credits: null }

      const grades = $(rows[1]).find('td').toArray().map(cellText).slice(1)
      subjects.forEach((subj, i) => {
        if (i < grades.length) {
          if (subj === 'SGPA') semData.sgpa = grades[i]
          else semData.subjects[subj] = { grade: grades[i] }
        }
      })

      if (rows.length > 2) {
        const credits = $(rows[2]).find('td').toArray().map(cellText).slice(1)
        subjects.forEach((subj, i) => {
          if (i < credits.length) {
            if (subj === 'SGPA') semData.credits = credits[i]
            else if (subj in semData.subjects) semData.subjects[subj].credits = credits[i]
          }
        })
      }

      performancePast.semesters.push(semData)
    }
  }

  return { bio, fee_details: feeResult, performance_past: performancePast }
}

// ---------- request dispatcher (framework independent) ----------

const ROUTES = {
  attendance: (sid, pwd, { portal, codeKey }) => fetchAttendance(sid, pwd, portal, codeKey),
  timetable: (sid, pwd, { portal }) => fetchTimetable(sid, pwd, portal),
  register: (sid, pwd, { portal }) => fetchRegister(sid, pwd, portal),
  details: (sid, pwd, { portal }) => fetchProfile(sid, pwd, portal),
}

export const isRoute = (name) => name in ROUTES

export async function run(name, query) {
  const missing = ['student_id', 'password', 'code'].filter((f) => query[f] === undefined)
  if (missing.length) {
    return {
      status: 422,
      body: { detail: missing.map((f) => ({ type: 'missing', loc: ['query', f], msg: 'Field required' })) },
    }
  }
  try {
    const creds = resolveCredentials(query.student_id, query.password, query.code)
    return { status: 200, body: await ROUTES[name](query.student_id, query.password, creds) }
  } catch (e) {
    if (e instanceof HttpError) return { status: e.status, body: e.body }
    console.error(`[${name}]`, e)
    return { status: 500, body: { error: 'Internal Server Error' } }
  }
}
