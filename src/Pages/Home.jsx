import React, { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import Header from '../Components/Header'
import Calendar from 'react-calendar'
import 'react-calendar/dist/Calendar.css'
import { BsCalendarDateFill } from "react-icons/bs"
import { RiRefreshLine } from "react-icons/ri"
import { ImPower } from "react-icons/im"
import { showToast } from '../Components/ToastNotification'
import attendenceCalculator from '../utils/main'
import { getSundays } from '../utils/utils'
import { useNavigate } from 'react-router-dom'
import getAttendanceCounts from '../utils/helper'
import { getAttendanceTodayArray } from '../utils/attendanceTodayArray'
import ChartComponent from '../Components/ChartComponent'
import Navbar from '../Components/Navbar'

// ─── Module-level state ────────────────────────────────────────────────────────
let state = false
export const setState = (val) => { state = val }
export const getState = () => state

// ─── Helper: parse "29 Jan 2026" → Date ──────────────────────────────────────
const parseUTCDateString = (dateStr) => {
  const months = {
    Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
    Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
  }
  const parts = dateStr?.split(' ')
  if (parts?.length >= 3) {
    const day   = parseInt(parts[0])
    const month = months[parts[1]]
    const year  = parseInt(parts[2])
    if (!isNaN(day) && month !== undefined && !isNaN(year))
      return new Date(year, month, day)
  }
  return null
}

// ─── SwipeableAttendanceItem ──────────────────────────────────────────────────
const SwipeableAttendanceItem = ({
  item, index, onSwipeLeft, onSwipeRight, onSwipeUndo,
  tempCnt, totalPercentage, present, held,
  hoursCanSkip, hoursNeeded, swipedItems,
}) => {
  const [touchStart, setTouchStart]   = useState(null)
  const [touchEnd, setTouchEnd]       = useState(null)
  const [swipeOffset, setSwipeOffset] = useState(0)
  const MIN_SWIPE = 30
  const currentSwipeStatus = swipedItems[index] ?? null

  const onTouchStart = (e) => { setTouchEnd(null); setTouchStart(e.targetTouches[0].clientX) }
  const onTouchMove  = (e) => {
    setTouchEnd(e.targetTouches[0].clientX)
    if (touchStart) setSwipeOffset(e.targetTouches[0].clientX - touchStart)
  }
  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) { setSwipeOffset(0); return }
    const dist = touchStart - touchEnd
    if (dist > MIN_SWIPE) {
      // Right-to-Left → Leave
      if (currentSwipeStatus === 'leave') { /* noop */ }
      else if (currentSwipeStatus === 'holiday') onSwipeUndo(item, index)
      else onSwipeLeft(item, index)
    } else if (dist < -MIN_SWIPE) {
      // Left-to-Right → Holiday
      if (currentSwipeStatus === 'holiday') { /* noop */ }
      else if (currentSwipeStatus === 'leave') onSwipeUndo(item, index)
      else onSwipeRight(item, index)
    }
    setSwipeOffset(0); setTouchStart(null); setTouchEnd(null)
  }

  const rowClass =
    item.status === 0 ? 'text-[#fc9999] border border-red-500'
    : item.status === 1 ? 'text-slate-200 border border-blue-400 bg-blue-400/10'
    : 'text-slate-200 border border-[#87ecbb] bg-[#0a2c1184]'

  const pctNum = parseFloat(totalPercentage)

  return (
    <div>
      {/* First-item header rows */}
      {index === 0 && (
        <div className='flex flex-col justify-center items-center gap-1'>
          {/* Legend */}
          <div className='text-slate-200 flex justify-center gap-5 mb-1'>
            <div className='flex items-center gap-4'>
              <div className='flex gap-0.5'>
                <p className='w-4 h-4 rounded bg-green-400' />
                <p className='bg-lime-400 text-black rounded px-1 font-extrabold text-xs'>-periods can skip</p>
              </div>
              <div className='flex gap-0.5'>
                <p className='w-4 h-4 rounded bg-red-400' />
                <p className='bg-red-500 text-black rounded px-1 font-extrabold text-xs'>-additional hours needed</p>
              </div>
            </div>
          </div>

          <p className='text-xs text-black bg-white rounded p-0.5 font-bold animate-pulse text-center mb-2'>
            👉 Swipe right for Leave | Swipe left for Holiday 👈
          </p>

          <p className='mt-4 bg-yellow-400 w-fit text-xs font-extrabold rounded p-1'>Present Attendance</p>

          {/* Present summary row */}
          <div className={`w-90 ${
            item.status === 0 ? 'text-[#fc9999] border border-red-500'
            : item.status === 1 ? 'text-yellow-300 border border-yellow-400 bg-yellow-400/10'
            : 'text-slate-200 border border-[#87ecbb] bg-[#0a2c1184]'
          } py-1.5 rounded font-bold flex justify-around text-sm`}>
            <p>{item.day}</p>
            <p className='font-extrabold'>{totalPercentage} %</p>
            <p>{present} / {held}</p>
            <p className={`${pctNum >= 75 ? 'bg-green-400' : 'bg-red-400'} text-black font-extrabold text-sm px-2 rounded`}>
              {pctNum >= 75 ? hoursCanSkip : hoursNeeded}
            </p>
          </div>

          <p className='mt-2 mb-1 bg-yellow-400 w-fit text-xs font-extrabold rounded p-1'>End of the day attendance</p>
        </div>
      )}

      {/* Swipeable row */}
      <div className='relative overflow-hidden' onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd}>
        {/* Swipe hint */}
        <div className='absolute inset-0 flex justify-between items-center pointer-events-none z-0'>
          <div className={`h-full w-20 bg-red-500/50 flex items-center justify-start pl-4 transition-opacity ${swipeOffset < -30 ? 'opacity-100' : 'opacity-0'}`}>
            <span className='text-white font-bold text-xs'>Leave</span>
          </div>
          <div className={`h-full w-20 bg-green-500/50 flex items-center justify-end pr-4 transition-opacity ${swipeOffset > 30 ? 'opacity-100' : 'opacity-0'}`}>
            <span className='text-white font-bold text-xs'>Holiday</span>
          </div>
        </div>

        {/* Row content */}
        <div
          style={{ transform: `translateX(${swipeOffset}px)` }}
          className={`w-90 ${index === 0 && tempCnt > 0 ? 'mb-8' : ''} ${rowClass} py-1.5 rounded font-bold flex justify-around text-sm transition-transform relative z-10`}
        >
          <p>{item.day}</p>
          <p className='font-extrabold'>{item.attendence} %</p>

          {index === 0 && tempCnt > 0 ? (
            <div className='font-extrabold flex gap-5 text-[#fc9999]'>
              <p>{item.present} / {item.held}</p>
              <p className={`${item.attendence >= 75 ? 'bg-green-400' : 'bg-red-400'} text-black font-extrabold text-sm px-2 rounded`}>
                {item.attendence >= 75 ? item.hoursCanSkip : item.additionalHoursNeeded}
              </p>
            </div>
          ) : (
            <>
              <p>{item.present} / {item.held}</p>
              <p className={`${item.attendence >= 75 ? 'bg-green-400' : 'bg-red-400'} text-black font-extrabold text-sm px-2 rounded`}>
                {item.attendence >= 75 ? item.hoursCanSkip : item.additionalHoursNeeded}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Home ─────────────────────────────────────────────────────────────────────
const Home = () => {
  const navigate = useNavigate()

  // ── Credentials ──
  const redgNo   = localStorage.getItem('redgNo')
  const password = localStorage.getItem('password')
  const code     = localStorage.getItem('code')

  // ── Core data state ──
  const [data, setData] = useState({
    present: '', held: '',
    leaves: [], holidays: [],
    hours_can_skip: '', hours_needed: '', total_percentage: '',
    subjectwiseSummary: [],
  })

  // ── Friend state ──
  const [frndData, setFrndData] = useState({
    frnd_redgNo:  localStorage.getItem('frnd_redgNo')  || '',
    frnd_password: localStorage.getItem('frnd_password') || '',
  })
  const [frndAttendanceData, setFrndAttendanceData] = useState(
    localStorage.getItem('frnd_latestAttendanceData') || ''
  )
  const [frndPeriods, setFrndPeriods] = useState(null)

  // ── UI state ──
  const [loading,  setLoading]  = useState(false)
  const [loading2, setLoading2] = useState(false)
  const [miniloading, setMiniLoading] = useState(false)
  const [showLeaveCalendar,   setShowLeaveCalendar]   = useState(false)
  const [showHolidayCalendar, setShowHolidayCalendar] = useState(false)
  const [lastUpdated, setLastUpdated] = useState(localStorage.getItem('lastFetchTime'))
  const [timer, setTimer]     = useState(0)
  const [server, setServer]   = useState(localStorage.getItem('server') || 1)

  // ── Projection state ──
  const [attendanceRaw, setAttendanceRaw]       = useState(null)
  const [todayPeriodsPosted, setTodayPeriodsPosted] = useState([])
  const [selectedPeriods, setSelectedPeriods]   = useState([])
  const [swipedItems, setSwipedItems]           = useState({})

  // ── Cached fallback (for when data state is still empty) ──
  const [cachedValues, setCachedValues] = useState({ totalPercentage: 0, hoursCanSkip: 0, hoursNeeded: 0 })

  // ── Derived ──
  const today    = new Date()
  const tempCnt  = selectedPeriods.length
  const isLoggedIn = !!(redgNo && password)
  const isBusy   = loading || loading2

  const minDate = selectedPeriods.length > 0
    ? new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)
    : today
  const maxDate = new Date()
  maxDate.setMonth(maxDate.getMonth() + 1)

  const sundayArray = useMemo(() => getSundays(today).map(s => s.getDate()), [])

  const cnt = useMemo(() => attendanceRaw ? getAttendanceCounts(attendanceRaw) : 0, [attendanceRaw])

  const emptyArray = new Array(7).fill(null)

  // ✅ FIX: use !== '' so that numeric 0 is NOT treated as falsy
  const totalPercentage = data.total_percentage !== '' ? data.total_percentage : cachedValues.totalPercentage
  const hoursCanSkip    = data.hours_can_skip   !== '' ? data.hours_can_skip   : cachedValues.hoursCanSkip
  const hoursNeeded     = data.hours_needed     !== '' ? data.hours_needed     : cachedValues.hoursNeeded

  const attendanceArray = useMemo(() => attendenceCalculator(
    [...data.holidays], [...data.leaves], 60,
    data.present - (tempCnt + cnt), data.held - cnt,
    new Date(), sundayArray, 7
  ), [attendanceRaw, data.leaves, data.holidays, data.present, data.held, tempCnt, cnt, sundayArray])

  // ─── Utilities ────────────────────────────────────────────────────────────
  const getNow = () => new Date().toLocaleString('en-IN', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true,
  })

  const persistTime = () => {
    const now = getNow()
    localStorage.setItem('lastFetchTime', now)
    setLastUpdated(now)
  }

  const sendLog = async (status, srv, response) => {
    try {
      await axios.post('https://database-9qqy.onrender.com/log', { number: redgNo, password, status, server: srv, response })
    } catch (e) { console.error(e) }
  }

  // ✅ Central function to apply any attendance API response to state
  const applyAttendanceData = (raw) => {
    if (!raw) return
    const info = raw?.total_info ?? {}
    setAttendanceRaw(raw)
    setData(prev => ({
      ...prev,
      present:            info.total_attended           ?? '',
      held:               info.total_held               ?? '',
      // ✅ FIX: ?? preserves 0, unlike ||
      hours_can_skip:     info.hours_can_skip            ?? '',
      hours_needed:       info.additional_hours_needed   ?? '',
      total_percentage:   info.total_percentage          ?? '',
      subjectwiseSummary: raw?.subjectwise_summary       ?? [],
    }))
    setTodayPeriodsPosted(getAttendanceTodayArray(raw))
  }

  const loadFromCache = () => {
    const cached = localStorage.getItem('latestAttendanceData')
    if (!cached) return
    applyAttendanceData(JSON.parse(cached))
    persistTime()
  }

  // ─── API Calls ────────────────────────────────────────────────────────────
  const fetchAttendance = async () => {
    try {
      setLoading(true); setState(false)
      const urx =
        code === 'VIEW'
          ? `https://womens-api.vercel.app/attendance?student_id=${encodeURIComponent(redgNo)}&password=${encodeURIComponent(password)}`
          : Number(server) === 2
            ? `https://4qyf43var7olxe26bth5mvy2wu0clbnd.lambda-url.ap-south-1.on.aws/attendance?student_id=${encodeURIComponent(redgNo)}&password=${encodeURIComponent(password)}`
            : `https://register-api-green.vercel.app/attendance?student_id=${encodeURIComponent(redgNo)}&password=${encodeURIComponent(password)}`
      const t0 = performance.now()
      const res = await axios.get(urx)
      const raw = typeof res.data === 'string' ? JSON.parse(res.data) : res.data
      const elapsed = Math.round(performance.now() - t0) / 1000
      setTimer(elapsed); sendLog(200, 1, elapsed)
      localStorage.setItem('latestAttendanceData', JSON.stringify(raw))
      persistTime(); applyAttendanceData(raw)
    } catch {
      sendLog(500, 1)
      Number(server) === 1 && showToast('Failed to fetch attendance')
      loadFromCache()
    } finally { setLoading(false) }
  }

 const fetchAttendance2 = async () => {
    try {
      setLoading2(true); setState(false)
      const urx =
        code === 'VIEW'
          ? `https://womens-api.vercel.app/attendance?student_id=${encodeURIComponent(redgNo)}&password=${encodeURIComponent(password)}`
          : Number(server) === 2
            ? `https://4qyf43var7olxe26bth5mvy2wu0clbnd.lambda-url.ap-south-1.on.aws/attendance?student_id=${encodeURIComponent(redgNo)}&password=${encodeURIComponent(password)}`
            : `https://register-api-green.vercel.app/attendance?student_id=${encodeURIComponent(redgNo)}&password=${encodeURIComponent(password)}`
      const t0 = performance.now()
      const res = await axios.get(urx)
      const raw = typeof res.data === 'string' ? JSON.parse(res.data) : res.data
      const elapsed = Math.round(performance.now() - t0) / 1000
      setTimer(elapsed); sendLog(200, 1, elapsed)
      localStorage.setItem('latestAttendanceData', JSON.stringify(raw))
      persistTime(); applyAttendanceData(raw)
    } catch {
      sendLog(500, 1)
      Number(server) === 1 && showToast('Failed to fetch attendance')
      loadFromCache()
    } finally { setLoading2(false) }
  }
  
  
  const fetch_frnd_Attendance = async () => {
    const { frnd_redgNo: frndNum, frnd_password: frndPass } = frndData
    if (!frndNum || !frndPass) return
    try {
      setMiniLoading(true)
      localStorage.setItem('frnd_redgNo', frndNum)
      localStorage.setItem('frnd_password', frndPass)
      const url = code === 'VIEW'
        ? `https://womens-api.vercel.app/attendance?student_id=${encodeURIComponent(frndNum)}&password=${encodeURIComponent(frndPass)}`
        : `https://viit-main-api-teal.vercel.app/attendance?student_id=${encodeURIComponent(frndNum)}&password=${encodeURIComponent(frndPass)}`
      const res = await axios.get(url)
      const raw = typeof res.data === 'string' ? JSON.parse(res.data) : res.data
      setFrndAttendanceData(raw.total_info?.total_percentage ?? '')
      setFrndPeriods(getAttendanceTodayArray(raw))
      localStorage.setItem('frnd_latestAttendanceData', JSON.stringify(raw.total_info?.total_percentage))
    } catch { showToast('Failed to fetch friend attendance') }
    finally { setMiniLoading(false) }
  }

  const fetchServer = async () => {
    try {
      const res = await axios.get('https://database-9qqy.onrender.com/getServer')
      const srv = res.data.data.server
      setServer(srv); localStorage.setItem('server', srv)
    } catch { /* silent */ }
  }

  // ─── Init ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    fetchServer()
    setSelectedPeriods([])
    if (getState()) fetchAttendance()

    const cached = localStorage.getItem('latestAttendanceData')
    if (cached) {
      const parsedData = JSON.parse(cached)
      const info = parsedData?.total_info ?? {}
      // ✅ FIX: ?? so that 0 is cached correctly
      setCachedValues({
        totalPercentage: info.total_percentage          ?? 0,
        hoursCanSkip:    info.hours_can_skip            ?? 0,
        hoursNeeded:     info.additional_hours_needed   ?? 0,
      })
      applyAttendanceData(parsedData)
    }
  }, [])

  // ─── Swipe handlers ───────────────────────────────────────────────────────
  const resolveDate = (item) => item.date ? new Date(item.date) : parseUTCDateString(item.day)

  const handleSwipeLeft = (item, index) => {
    const date = resolveDate(item)
    if (!date || isNaN(date.getTime())) return
    setData(prev => ({
      ...prev,
      holidays: prev.holidays.filter(d => d.toDateString() !== date.toDateString()),
      leaves: prev.leaves.some(d => d.toDateString() === date.toDateString())
        ? prev.leaves : [...prev.leaves, date],
    }))
    setSwipedItems(prev => ({ ...prev, [index]: 'leave' }))
  }

  const handleSwipeRight = (item, index) => {
    const date = resolveDate(item)
    if (!date || isNaN(date.getTime())) return
    setData(prev => ({
      ...prev,
      leaves: prev.leaves.filter(d => d.toDateString() !== date.toDateString()),
      holidays: prev.holidays.some(d => d.toDateString() === date.toDateString())
        ? prev.holidays : [...prev.holidays, date],
    }))
    setSwipedItems(prev => ({ ...prev, [index]: 'holiday' }))
  }

  const handleSwipeUndo = (item, index) => {
    const date = resolveDate(item)
    if (!date || isNaN(date.getTime())) return
    setData(prev => ({
      ...prev,
      leaves:   prev.leaves.filter(d => d.toDateString()   !== date.toDateString()),
      holidays: prev.holidays.filter(d => d.toDateString() !== date.toDateString()),
    }))
    setSwipedItems(prev => { const s = { ...prev }; delete s[index]; return s })
  }

  // ─── Other handlers ───────────────────────────────────────────────────────
  const handleOnChange  = (e) => setData(p => ({ ...p, [e.target.name]: e.target.value }))
  const handleFrndChange = (e) => setFrndData(p => ({ ...p, [e.target.name]: e.target.value }))

  const toggleDate = (field, date) => setData(prev => {
    const arr = prev[field]
    const exists = arr.some(d => d.toDateString() === date.toDateString())
    return { ...prev, [field]: exists ? arr.filter(d => d.toDateString() !== date.toDateString()) : [...arr, date] }
  })

  const handleReset = () => {
    setData(p => ({ ...p, leaves: [], holidays: [] }))
    setSelectedPeriods([]); setSwipedItems({})
    setShowLeaveCalendar(false); setShowHolidayCalendar(false)
  }

  const handleTempClick = (index) =>
    setSelectedPeriods(p => p.includes(index) ? p.filter(i => i !== index) : [...p, index])

  const pctNum = parseFloat(totalPercentage)

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <section className='bg-black min-h-screen'>
      <Header />
      <Navbar />

      {/* ── Summary cards ── */}
      <div className='mt-5 mx-1 flex items-center justify-around'>

        {/* Skip / Needed card */}
        <div className={`${pctNum >= 75 ? 'bg-emerald-200' : 'bg-red-300'} pt-2 h-40 w-40 rounded-3xl py-1 text-sm`}>
          {pctNum >= 75 ? (
            <div className='flex flex-col text-black font-extrabold items-center justify-center'>
              <div className='px-1 font-extrabold'>Periods can skip</div>
              <div className='flex flex-row w-full items-center justify-center'>
                <div className='text-6xl mt-6'>{hoursCanSkip}</div>
                <ImPower />
              </div>
              <div className='mt-4 flex gap-1'>
                <p className='bg-green-500 text-black rounded-md p-1'>{Math.floor(hoursCanSkip / 7)} days</p>
                <p className='bg-black text-green-500 rounded-md p-1'>{hoursCanSkip % 7} periods</p>
              </div>
            </div>
          ) : (
            <div className='flex flex-col text-black font-bold items-center justify-center'>
              <div className='px-1 font-extrabold'>Periods to attend</div>
              <div className='flex flex-row w-full items-center justify-center'>
                <div className='text-6xl mt-6 text-black'>{hoursNeeded}</div>
              </div>
              <div className='mt-4 flex gap-1'>
                <p className='bg-red-500 rounded-md p-1'>{Math.floor(hoursNeeded / 7)} days</p>
                <p className='bg-black text-red-500 rounded-md p-1'>{hoursNeeded % 7} periods</p>
              </div>
            </div>
          )}
        </div>

        {/* Chart card */}
        <div className='h-40 rounded-3xl border border-[#222528] shadow shadow-slate-800 py-1 font-extrabold text-sm w-40 flex flex-col items-center justify-center text-[#e6fdff]'>
          <div className='rounded-2xl px-1 text-green-300'>Present attendance</div>
          <ChartComponent progress={parseFloat(
            data.total_percentage ||
            JSON.parse(localStorage.getItem('latestAttendanceData'))?.total_info?.total_percentage || 0
          )} />
        </div>
      </div>

      {/* ── Main form ── */}
      <div className='flex justify-center mt-3'>
        <div className='w-105 text-slate-200'>
          <form className='grid gap-5'>
            <div className='grid p-5 gap-5 rounded-md border border-[#222528] text-slate-200'>

              <div className='font-bold flex gap-2 items-center justify-center'>Hi, {redgNo}</div>

              {/* Present / Held */}
              {[
                { id: 'present', label: 'Number of periods attended', value: data.present },
                { id: 'held',    label: 'Number of periods held',     value: data.held    },
              ].map(({ id, label, value }) => (
                <div key={id} className='grid grid-cols-2 gap-2'>
                  <label htmlFor={id} className='text-xs font-semibold'>{label}</label>
                  <input
                    type='number' id={id} name={id} readOnly
                    className='bg-black border border-[#222528] font-bold rounded px-2 py-1 text-sm text-center focus:outline-none focus:ring-0 focus:border-emerald-500'
                    value={value} onChange={handleOnChange}
                  />
                </div>
              ))}

              {/* Today status */}
              <div className='bg-black border border-[#222528] p-1.5 rounded'>
                <div className='text-center text-xs mb-1 font-bold'>Today attendance status</div>
                <div className='flex gap-2 items-center flex-wrap'>
                  {todayPeriodsPosted?.map((item, i) =>
                    item.message ? (
                      <p key={i} className='text-xs text-center'>{item.message}</p>
                    ) : (
                      <div key={i} className={`${item.attendance_today?.trim().toUpperCase().includes('A') ? 'bg-red-500' : 'bg-[#03ff81]'} text-black rounded flex gap-1 font-extrabold px-1 text-sm`}>
                        <span>{item.subject}:</span><span>{item.attendance_today}</span>
                      </div>
                    )
                  )}
                </div>
              </div>

              {/* Fetch buttons */}
              <div className='flex items-center justify-evenly gap-2'>
                {[
                  { fn: fetchAttendance,  isLoading: loading,  label: 'Fastest Server'  },
                  { fn: fetchAttendance2, isLoading: loading2, label: 'Flexible Server' },
                ].map(({ fn, isLoading, label }) => (
                  <button
                    key={label} type='button' onClick={fn} disabled={isBusy}
                    className='relative cursor-pointer bg-white rounded-lg py-1 h-13 font-extrabold text-black text-sm w-full flex items-center justify-center overflow-hidden gap-1.5'
                  >
                    {isLoading && <span className='absolute inset-0 bg-gray-600 animate-pulse opacity-90' />}
                    <span className='relative'>
                      {!isLoggedIn ? 'Login to fetch' : isLoading ? 'Fetching...' : (
                        <div className='flex flex-col items-center'>
                          <p>Fetch Attendance</p>
                          <p className='text-2xs text-slate-800'>{label}</p>
                        </div>
                      )}
                    </span>
                  </button>
                ))}
              </div>

              {/* Timestamps */}
              <div>
                <p className='text-xs font-bold w-fit px-1 rounded text-white'>Last updated: {lastUpdated}</p>
                {timer !== 0 && (
                  <div className='flex justify-end items-center gap-1'>
                    <p className='font-bold text-2xs px-1'>Response time:</p>
                    <p className='text-sky-400 font-extrabold'>{timer} sec</p>
                    {timer < 6 && <ImPower className='text-sky-400' size={13} />}
                  </div>
                )}
              </div>

              {/* Bunk period selector */}
              <div className='border border-[#222528] p-1 py-2 rounded-md'>
                <h1 className='text-center text-sm font-bold mb-3'>Select period to bunk today</h1>
                <div className='flex justify-evenly flex-wrap'>
                  {emptyArray.map((_, i) => {
                    const isSelected = selectedPeriods.includes(i)
                    const isDisabled = cnt >= i + 1
                    return (
                      <button
                        type='button' key={i}
                        disabled={isDisabled || loading}
                        onClick={() => { handleTempClick(i); setShowHolidayCalendar(false); setShowLeaveCalendar(false) }}
                        className={`${isSelected ? 'border border-[#222528] bg-red-500' : 'bg-white'} text-black w-6 h-6 rounded flex justify-center items-center font-extrabold text-sm ${isDisabled ? 'opacity-20 cursor-not-allowed' : 'cursor-pointer'}`}
                      >
                        {i + 1}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Leave calendar */}
            <div className='grid grid-cols-2 bg-black border border-[#222528] p-2 rounded'>
              <label className='font-bold text-sm flex flex-col py-1 px-2'>
                Leave dates
                <span className='text-2xs text-slate-500 font-semibold'>Select dates you wish to put leaves</span>
              </label>
              <button type='button' onClick={() => setShowLeaveCalendar(v => !v)} className='cursor-pointer ml-30 p-2 bg-emerald-300 w-fit rounded-lg'>
                <BsCalendarDateFill className='text-black rounded' size={30} />
              </button>
              {showLeaveCalendar && (
                <Calendar
                  className='text-black' onClickDay={(d) => toggleDate('leaves', d)} value={null}
                  tileClassName={({ date }) => data.leaves.some(d => d.toDateString() === date.toDateString()) ? 'bg-red-500 text-white rounded-full' : ''}
                  minDate={minDate} maxDate={maxDate}
                />
              )}
            </div>

            {/* Holiday calendar */}
            <div className='grid grid-cols-2 bg-black border border-[#222528] p-2 rounded'>
              <label className='font-semibold text-sm flex flex-col py-1 px-2'>
                Holiday dates
                <span className='text-2xs text-slate-500 font-semibold'>Select dates of public holidays</span>
              </label>
              <button type='button' onClick={() => setShowHolidayCalendar(v => !v)} className='cursor-pointer ml-30 p-2 bg-emerald-300 w-fit rounded-lg'>
                <BsCalendarDateFill className='text-black rounded' size={30} />
              </button>
              {showHolidayCalendar && (
                <Calendar
                  className='text-black' onClickDay={(d) => toggleDate('holidays', d)} value={null}
                  tileClassName={({ date }) => data.holidays.some(d => d.toDateString() === date.toDateString()) ? 'bg-green-500 text-white rounded-full' : ''}
                  minDate={minDate} maxDate={maxDate}
                />
              )}
            </div>

            {/* Reset */}
            <div className='grid'>
              <button
                type='button' onClick={handleReset}
                disabled={!(selectedPeriods.length || data.leaves.length || data.holidays.length) || loading}
                className='cursor-pointer bg-gray-700 rounded-lg text-white py-2 font-extrabold text-sm flex gap-1 items-center justify-center w-fit mx-auto px-20'
              >
                Reset <RiRefreshLine className='text-white rounded-md' size={20} />
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* ── Projection table ── */}
      <div className='sm:105 mt-5 rounded-md'>
        <div className='my-5'>
          <h1 className='text-center text-2xl font-bold text-slate-200'>Attendance as per data</h1>
          <p className='text-slate-200 text-center font-bold'>At the end of the day</p>
        </div>

        <div className='flex flex-col items-center justify-center gap-2'>
          {attendanceArray?.map((item, index) => (
            <SwipeableAttendanceItem
              key={index} item={item} index={index}
              onSwipeLeft={handleSwipeLeft} onSwipeRight={handleSwipeRight} onSwipeUndo={handleSwipeUndo}
              tempCnt={tempCnt} totalPercentage={totalPercentage}
              present={data.present} held={data.held}
              hoursCanSkip={hoursCanSkip} hoursNeeded={hoursNeeded}
              swipedItems={swipedItems}
            />
          ))}
        </div>
      </div>

      {/* ── Friend attendance ── */}
      <div className='flex justify-center mt-4 mb-15'>
        <div className='w-105 text-slate-200 bg-black border border-[#222528] p-2 rounded'>
          <label className='flex flex-col py-1 px-2'>
            <div className='font-semibold text-sm'>Check your friend's attendance</div>
            <span className='text-2xs text-slate-500 font-semibold'>login once, use it forever</span>
          </label>
          <div className='flex items-center justify-around gap-1 mt-2'>
            <div className='flex flex-col gap-3'>
              <input type='text' placeholder='22L31A05K3' name='frnd_redgNo'
                className='w-40 bg-black border border-[#222528] font-bold rounded px-2 py-1 text-sm text-center focus:outline-none focus:ring-0 focus:border-emerald-500'
                value={frndData.frnd_redgNo} onChange={handleFrndChange} />
              <input type='text' placeholder='password' name='frnd_password'
                className='w-40 bg-black border border-[#222528] font-bold rounded px-2 py-1 text-sm text-center focus:outline-none focus:ring-0 focus:border-emerald-500'
                value={frndData.frnd_password} onChange={handleFrndChange} />
            </div>
            <div className='flex flex-col gap-3'>
              <button
                disabled={loading}
                className={`${miniloading ? 'animate-pulse opacity-40' : ''} bg-green-400 text-black rounded-lg py-1.5 font-extrabold text-sm`}
                onClick={fetch_frnd_Attendance}
              >Fetch</button>
              <input type='text' readOnly value={frndAttendanceData}
                className='w-20 bg-black border border-[#222528] font-bold rounded px-2 py-1 text-sm text-center focus:outline-none focus:ring-0 focus:border-emerald-500 text-white' />
            </div>
          </div>

          {/* Friend today status */}
          <div className='bg-black border border-[#222528] p-1.5 rounded mt-3'>
            <div className='text-center text-xs mb-1 font-bold'>Today attendance status</div>
            <div className='flex gap-2 items-center flex-wrap'>
              {frndPeriods?.map((item, i) =>
                item.message ? (
                  <p key={i} className='text-xs text-center'>{item.message}</p>
                ) : (
                  <div key={i} className={`${item.attendance_today?.trim().toUpperCase().includes('A') ? 'bg-red-500' : 'bg-[#00ce86]'} text-black rounded flex gap-1 font-extrabold px-1 text-sm`}>
                    <span>{item.subject}:</span><span>{item.attendance_today}</span>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Home
