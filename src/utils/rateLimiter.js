// Frontend-only rate limiting for every axios request in the app.
// Self-contained: importing this file once (in main.jsx) installs it.
// Uses a sliding window per endpoint, stored in localStorage so a page
// reload does not reset the counters.
import axios from 'axios'

const WINDOW_MS = 60 * 1000          // 1 minute window
const MAX_PER_ENDPOINT = 6           // max calls to the same endpoint per window
const MAX_TOTAL = 30                 // max calls across all endpoints per window
const STORAGE_KEY = 'rateLimiterLog'

const readLog = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
    return raw && typeof raw === 'object' ? raw : {}
  } catch {
    return {}
  }
}

const writeLog = (log) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(log))
  } catch {
    // storage full / disabled: limiting still works for this page load via memory
  }
}

let memoryLog = readLog()

const endpointKey = (config) => {
  const method = (config.method || 'get').toUpperCase()
  let path = config.url || ''
  try {
    const u = new URL(path, config.baseURL || window.location.origin)
    path = u.origin + u.pathname
  } catch {
    path = path.split('?')[0]
  }
  return `${method} ${path}`
}

let noticeTimer = null
const showNotice = (seconds) => {
  if (typeof document === 'undefined') return
  let el = document.getElementById('rate-limit-notice')
  if (!el) {
    el = document.createElement('div')
    el.id = 'rate-limit-notice'
    el.setAttribute('role', 'alert')
    Object.assign(el.style, {
      position: 'fixed',
      bottom: '20px',
      left: '50%',
      transform: 'translateX(-50%)',
      background: '#dc2626',
      color: '#fff',
      padding: '10px 16px',
      borderRadius: '8px',
      fontSize: '14px',
      fontFamily: 'inherit',
      boxShadow: '0 4px 12px rgba(0,0,0,0.25)',
      zIndex: '99999',
      maxWidth: '90vw',
      textAlign: 'center',
    })
    document.body.appendChild(el)
  }
  el.textContent = `Too many requests. Please wait ${seconds}s and try again.`
  el.style.display = 'block'
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => { el.style.display = 'none' }, 4000)
}

export const checkRateLimit = (key) => {
  const now = Date.now()
  // drop expired timestamps
  for (const k of Object.keys(memoryLog)) {
    const kept = (memoryLog[k] || []).filter((t) => now - t < WINDOW_MS)
    if (kept.length) memoryLog[k] = kept
    else delete memoryLog[k]
  }

  const hits = memoryLog[key] || []
  const total = Object.values(memoryLog).reduce((n, arr) => n + arr.length, 0)

  if (hits.length >= MAX_PER_ENDPOINT || total >= MAX_TOTAL) {
    const oldest = hits.length >= MAX_PER_ENDPOINT
      ? hits[0]
      : Math.min(...Object.values(memoryLog).flat())
    const retryAfter = Math.max(1, Math.ceil((WINDOW_MS - (now - oldest)) / 1000))
    writeLog(memoryLog)
    return { allowed: false, retryAfter }
  }

  memoryLog[key] = [...hits, now]
  writeLog(memoryLog)
  return { allowed: true, retryAfter: 0 }
}

// keep tabs in sync
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) memoryLog = readLog()
  })
}

axios.interceptors.request.use((config) => {
  const { allowed, retryAfter } = checkRateLimit(endpointKey(config))
  if (!allowed) {
    showNotice(retryAfter)
    const err = new Error(`Rate limit exceeded. Retry after ${retryAfter}s.`)
    err.code = 'ERR_RATE_LIMITED'
    err.retryAfter = retryAfter
    err.config = config
    return Promise.reject(err)
  }
  return config
})
