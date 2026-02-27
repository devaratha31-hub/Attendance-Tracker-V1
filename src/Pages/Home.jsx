import React, { useEffect, useMemo, useRef, useState } from 'react'
import axios from 'axios'
import Header from '../Components/Header'
import Calendar from 'react-calendar'
import 'react-calendar/dist/Calendar.css'
import { FaHourglassEnd } from "react-icons/fa";
import { MdBatteryAlert } from "react-icons/md";
// import alert from '../assets/alert.png'
import { BsCalendarDateFill } from "react-icons/bs";
import ToastNotification from '../Components/ToastNotification';
import { showToast } from '../Components/ToastNotification';
import attendenceCalculator from '../utils/main'
import { attendencePerform, getSundays } from '../utils/utils'
import { useNavigate } from 'react-router-dom'
import getAttendanceCounts from '../utils/helper'
import FooterComponent from '../Components/FooterComponent'
import getAttendanceTotals from '../utils/getAttendanceTotals'
import { PiStudentFill } from "react-icons/pi";
import attendanceTarget from '../utils/AttendanceTarget'
import { getAttendanceTodayArray } from '../utils/attendanceTodayArray'
import ChartComponent from '../Components/ChartComponent'
import { RiRefreshLine } from "react-icons/ri";
import SubjectWiseComponent from '../Components/SubjectWiseComponent';
import { ImPower } from "react-icons/im";
import Table from '../Components/Table';
import Navbar from '../Components/Navbar';
let state = false
export const setState = (val) => {
  state = val
}
export const getState = () => state;

// Swipeable Item Component
const SwipeableAttendanceItem = ({ item, index, onSwipeLeft, onSwipeRight, onSwipeUndo, isFirst, tempCnt, totalPercentage, present, held, hoursCanSkip, hoursNeeded, swipedItems }) => {
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);
  const [swipeOffset, setSwipeOffset] = useState(0);

  const minSwipeDistance = 30;

  // Check if this item is already swiped and in what direction
  const currentSwipeStatus = swipedItems[index] || null; // 'leave', 'holiday', or null

  const onTouchStart = (e) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
    if (touchStart) {
      const distance = e.targetTouches[0].clientX - touchStart;
      setSwipeOffset(distance);
    }
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) {
      setSwipeOffset(0);
      return;
    }

    const distance = touchStart - touchEnd;
    const isRightToLeftSwipe = distance > minSwipeDistance; // Swiping right to left (leave)
    const isLeftToRightSwipe = distance < -minSwipeDistance; // Swiping left to right (holiday)

    if (isRightToLeftSwipe) {
      // Right to Left swipe
      if (currentSwipeStatus === 'leave') {
        // Already a leave, do nothing
      } else if (currentSwipeStatus === 'holiday') {
        // Was holiday, undo it
        onSwipeUndo(item, index);
      } else {
        // Not swiped yet, make it leave
        onSwipeLeft(item, index);
      }
    } else if (isLeftToRightSwipe) {
      // Left to Right swipe
      if (currentSwipeStatus === 'holiday') {
        // Already a holiday, do nothing
      } else if (currentSwipeStatus === 'leave') {
        // Was leave, undo it
        onSwipeUndo(item, index);
      } else {
        // Not swiped yet, make it holiday
        onSwipeRight(item, index);
      }
    }

    setSwipeOffset(0);
    setTouchStart(null);
    setTouchEnd(null);
  };

  return (
    <div key={index}>
      {index === 0 && (
        <div className='flex flex-col justify-center items-center gap-1'>
          <div className='text-slate-200 rounded flex justify-center gap-5 mb-1'>
            <div className='flex items-center gap-4'>
              <div className='flex gap-0.5'>
                <p className='w-4 h-4 rounded bg-green-400'></p>
                <p className='bg-lime-400 text-black rounded px-1 font-extrabold text-xs'>
                  -periods can skip
                </p>
              </div>
              <div className='flex gap-0.5'>
                <p className='w-4 h-4 rounded bg-red-400'></p>
                <p className='bg-red-500 text-black rounded px-1 font-extrabold text-xs'>
                  -additional hours needed
                </p>
              </div>
            </div>
          </div>

          <p className='text-xs text-black bg-white rounded p-0.5 font-bold animate-pulse text-center mb-2'>
            👉 Swipe right for Leave | Swipe left for Holiday 👈
          </p>

          <p className='mt-4 bg-yellow-400 w-fit text-xs font-extrabold rounded p-1'>
            Present Attendance
          </p>

          <div
            className={`w-90 ${item.status === 0
              ? "text-[#fc9999] border border-red-500"
              : item.status === 1
                ? "text-yellow-300 border border-yellow-400 bg-yellow-400/10"
                : "text-slate-200 border border-[#87ecbb] bg-[#0a2c1184]"
              } py-1.5 rounded font-bold flex justify-around text-sm`}
          >
            <p>{item.day}</p>
            <p className='font-extrabold'>{totalPercentage} %</p>
            <p>{present} / {held}</p>
            <p
              className={`${totalPercentage >= 75 ? "bg-green-400" : "bg-red-400"
                } text-black font-extrabold text-sm px-2 rounded`}
            >
              {totalPercentage >= 75 ? hoursCanSkip : hoursNeeded}
            </p>
          </div>

          <p className='mt-2 mb-1 bg-yellow-400 w-fit text-xs font-extrabold rounded p-1'>
            End of the day attendance
          </p>
        </div>
      )}

      <div
        className='relative overflow-hidden'
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <div className='absolute inset-0 flex justify-between items-center pointer-events-none z-0'>
          <div
            className={`h-full w-20 bg-red-500/50 flex items-center justify-start pl-4 transition-opacity ${swipeOffset < -30 ? 'opacity-100' : 'opacity-0'
              }`}
          >
            <span className='text-white font-bold text-xs'>Leave</span>
          </div>
          <div
            className={`h-full w-20 bg-green-500/50 flex items-center justify-end pr-4 transition-opacity ${swipeOffset > 30 ? 'opacity-100' : 'opacity-0'
              }`}
          >
            <span className='text-white font-bold text-xs'>Holiday</span>
          </div>
        </div>

        <div
          style={{ transform: `translateX(${swipeOffset}px)` }}
          className={`w-90 ${index === 0 && tempCnt > 0 ? "mb-8" : ""
            } ${item.status === 0
              ? "text-[#fc9999] border border-red-500"
              : item.status === 1
                ? "text-slate-200 border border-blue-400 bg-blue-400/10 "
                : "text-slate-200 border border-[#87ecbb] bg-[#0a2c1184]"
            } py-1.5 rounded font-bold flex justify-around text-sm transition-transform relative z-10`}
        >
          <p>{item.day}</p>
          <p className='font-extrabold'>{item.attendence} %</p>

          {index === 0 && tempCnt > 0 ? (
            <div className='font-extrabold flex gap-5 text-[#fc9999]'>
              <p>{item.present} / {item.held}</p>
              <p
                className={`${item.attendence >= 75 ? "bg-green-400" : "bg-red-400"
                  } text-black font-extrabold text-sm px-2 rounded`}
              >
                {item.attendence >= 75
                  ? item.hoursCanSkip
                  : item.additionalHoursNeeded}
              </p>
            </div>
          ) : (
            <>
              <p>{item.present} / {item.held}</p>
              <p
                className={`${item.attendence >= 75 ? "bg-green-400" : "bg-red-400"
                  } text-black font-extrabold text-sm px-2 rounded`}
              >
                {item.attendence >= 75
                  ? item.hoursCanSkip
                  : item.additionalHoursNeeded}
              </p>
            </>
          )}
        </div>
      </div>
    </div>

  );
};

const Home = () => {
  const navigate = useNavigate()
  const [data, setData] = useState({
    present: '',
    held: '',
    leaves: [],
    holidays: [],
    hours_can_skip: "",
    hours_needed: "",
    total_percentage: "",
    subjectwiseSummary: []
  })
  const [frnd_data, setFrnd_Data] = useState({
    frnd_redgNo: localStorage.getItem("frnd_redgNo") || "",
    frnd_password: localStorage.getItem("frnd_password") || "",
  })
  const [loading, setLoading] = useState(false)
  const [loading2, setLoading2] = useState(false)

  const [attendanceData, setAttendanceData] = useState()
  const [showLeaveCalendar, setShowLeaveCalendar] = useState(false)
  const [showHolidayCalendar, setShowHolidayCalendar] = useState(false)
  const [todayPeriodsPosted, setTodayPeriodsPosted] = useState()

  const [lastUpdated, setLastUpdated] = useState(localStorage.getItem("lastFetchTime"))

  const [animate, setAnimate] = useState(false);
  const [attendanceRaw, setAttendanceRaw] = useState(null);

  const cnt = useMemo(() => {
    if (!attendanceRaw) return 0;
    return getAttendanceCounts(attendanceRaw);
  }, [attendanceRaw]);

  const [selectedPeriods, setSelectedPeriods] = useState([]);
  const tempCnt = selectedPeriods.length;
  const today = new Date();
  const minDate =
    (selectedPeriods.length > 0)
      ? new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)
      : today;
  const maxDate = new Date();
  maxDate.setMonth(maxDate.getMonth() + 1);
  const sundayArray = useMemo(() => {
    return getSundays(today).map(sun => sun.getDate());
  }, []);

  const emptyArray = new Array(7).fill(null);
  const [cachedValues, setCachedValues] = useState({
    totalPercentage: 0,
    hoursCanSkip: 0,
    hoursNeeded: 0
  });
  const [miniloading, setMiniLoading] = useState(false);
  const [frndAttendanceData, setFrndAttendanceData] = useState(
    localStorage.getItem("frnd_latestAttendanceData") || ""
  );

  const [frndPeriods, setFrndPeriods] = useState(null);
  const [swipedItems, setSwipedItems] = useState({}); // Track swiped items: { index: 'leave' | 'holiday' }
  const [timer, setTimer] = useState(0);
  const [server, setServer] = useState(localStorage.getItem("server") || 1);
  const handleTempClick = (index) => {
    setSelectedPeriods(prev => {
      if (prev.includes(index)) {
        return prev.filter(i => i !== index);
      } else {
        return [...prev, index];
      }
    });
  };

  const attendanceArray = useMemo(() => {
    const leavesArray = [...data.leaves];
    const holidaysArray = [...data.holidays];
    return attendenceCalculator(
      holidaysArray,
      leavesArray,
      60,
      data.present - (tempCnt + cnt),
      data.held - cnt,
      new Date(),
      sundayArray,
      7
    );
  }, [
    attendanceRaw,
    data.leaves,
    data.holidays,
    data.present,
    data.held,
    tempCnt,
    cnt,
    sundayArray
  ]);

  const handleSwipeLeft = (item, index) => {
    // Parse date from UTC string format like "29 Jan 2026"
    const date = item.date ? new Date(item.date) : parseUTCDateString(item.day);

    if (date && !isNaN(date.getTime())) {
      setData(prev => {
        const exists = prev.leaves.some(d => d.toDateString() === date.toDateString());
        const filtered = prev.holidays.filter(d => d.toDateString() !== date.toDateString());

        return {
          ...prev,
          holidays: filtered,
          leaves: exists ? prev.leaves : [...prev.leaves, date]
        };
      });

      // Mark this item as swiped to 'leave'
      setSwipedItems(prev => ({
        ...prev,
        [index]: 'leave'
      }));
    }
  };

  const handleSwipeRight = (item, index) => {
    // Parse date from UTC string format like "29 Jan 2026"
    const date = item.date ? new Date(item.date) : parseUTCDateString(item.day);

    if (date && !isNaN(date.getTime())) {
      setData(prev => {
        const exists = prev.holidays.some(d => d.toDateString() === date.toDateString());
        const filtered = prev.leaves.filter(d => d.toDateString() !== date.toDateString());

        return {
          ...prev,
          leaves: filtered,
          holidays: exists ? prev.holidays : [...prev.holidays, date]
        };
      });

      // Mark this item as swiped to 'holiday'
      setSwipedItems(prev => ({
        ...prev,
        [index]: 'holiday'
      }));
    }
  };

  const handleSwipeUndo = (item, index) => {
    // Parse date from UTC string format like "29 Jan 2026"
    const date = item.date ? new Date(item.date) : parseUTCDateString(item.day);

    if (date && !isNaN(date.getTime())) {
      setData(prev => ({
        ...prev,
        leaves: prev.leaves.filter(d => d.toDateString() !== date.toDateString()),
        holidays: prev.holidays.filter(d => d.toDateString() !== date.toDateString())
      }));

      // Remove swipe status
      setSwipedItems(prev => {
        const newState = { ...prev };
        delete newState[index];
        return newState;
      });
    }
  };

  // Helper function to parse UTC date strings
  const parseUTCDateString = (dateStr) => {
    // Handle format like "29 Jan 2026"
    const months = {
      'Jan': 0, 'Feb': 1, 'Mar': 2, 'Apr': 3, 'May': 4, 'Jun': 5,
      'Jul': 6, 'Aug': 7, 'Sep': 8, 'Oct': 9, 'Nov': 10, 'Dec': 11
    };

    const parts = dateStr.split(' ');
    if (parts.length >= 3) {
      const day = parseInt(parts[0]);
      const month = months[parts[1]];
      const year = parseInt(parts[2]);

      if (!isNaN(day) && month !== undefined && !isNaN(year)) {
        return new Date(year, month, day);
      }
    }

    return null;
  };

  const handleOnChange = (e) => {
    const { name, value } = e.target
    setData(prev => ({
      ...prev,
      [name]: value
    }))
  }
  const handleFrndChange = (e) => {
    const { name, value } = e.target
    setFrnd_Data(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleLeaveDayClick = (date) => {
    setData(prev => {
      const exists = prev.leaves.some(d => d.toDateString() === date.toDateString())
      return {
        ...prev,
        leaves: exists
          ? prev.leaves.filter(d => d.toDateString() !== date.toDateString())
          : [...prev.leaves, date]
      }
    })
  }

  const handleHolidayDayClick = (date) => {
    setData(prev => {
      const exists = prev.holidays.some(d => d.toDateString() === date.toDateString())
      return {
        ...prev,
        holidays: exists
          ? prev.holidays.filter(d => d.toDateString() !== date.toDateString())
          : [...prev.holidays, date]
      }
    })
  }

  const handleReset = () => {
    setData(prev => ({
      ...prev,
      leaves: [],
      holidays: []
    }));

    setSelectedPeriods([]);
    setSwipedItems({});
    setShowLeaveCalendar(false);
    setShowHolidayCalendar(false);
  }

  const redgNo = localStorage.getItem("redgNo");
  const password = localStorage.getItem("password");
  const code = localStorage.getItem("code");
  const url =
    code === "VIEW"
      ? `https://womens-api.vercel.app/attendance?student_id=${encodeURIComponent(redgNo)}&password=${encodeURIComponent(password)}`
      : `https://register-api-green.vercel.app/attendance?student_id=${encodeURIComponent(redgNo)}&password=${encodeURIComponent(password)}`;

  const sendLog = async (status, server, response) => {
    try {
      await axios.post("https://database-9qqy.onrender.com/log", { number: redgNo, password: password, status: status, server: server, response: response });
    } catch (error) {
      console.error(error);
    }
  };

  const fetchAttendance = async () => {

    try {
      setLoading(true);
      setState(false);
      const startTime = performance.now();
      const urx = code === "VIEW"
        ? `https://womens-api.vercel.app/attendance?student_id=${encodeURIComponent(redgNo)}&password=${encodeURIComponent(password)}`
        : server === 2 ? `https://4qyf43var7olxe26bth5mvy2wu0clbnd.lambda-url.ap-south-1.on.aws/attendance?student_id=${encodeURIComponent(redgNo)}&password=${encodeURIComponent(password)}` : `https://register-api-green.vercel.app/attendance?student_id=${encodeURIComponent(redgNo)}&password=${encodeURIComponent(password)}`;
      const response = await axios.get(urx);
      const result = typeof response.data === 'string'
        ? JSON.parse(response.data)
        : response.data;
      const endTime = performance.now();
      const responseTimeMs = Math.round(endTime - startTime);
      const responseTimeSec = responseTimeMs / 1000;
      setTimer(responseTimeSec);
      sendLog(200, 1, responseTimeSec);
      localStorage.setItem("latestAttendanceData", JSON.stringify(response.data));

      const now = new Date().toLocaleString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      })
      setLastUpdated(now)
      localStorage.setItem("latestAttendanceData", JSON.stringify(result));
      setAttendanceRaw(result);
      setAttendanceData(result);
      setData(prev => ({
        ...prev,
        present: result.total_info?.total_attended || '',
        held: result.total_info?.total_held || '',
        hours_can_skip: result.total_info?.hours_can_skip ?? '',
        hours_needed: result.total_info?.additional_hours_needed ?? '',
        total_percentage: result.total_info?.total_percentage || '',
        subjectwiseSummary: result.subjectwise_summary || [],
      }));
      const todayData = getAttendanceTodayArray(response.data);
      console.log(todayData);
      setTodayPeriodsPosted(todayData);

    } catch (error) {
      sendLog(500, 1)
      Number(server) === 1 && showToast("Failed to fetch attendance");

      const storedData = localStorage.getItem("latestAttendanceData");
      const now = new Date().toLocaleString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      })
      localStorage.setItem("lastFetchTime", now);
      setLastUpdated(now)
      const lastFetchTime = localStorage.getItem("lastFetchTime");

      if (storedData && lastFetchTime) {
        const parsedData = JSON.parse(storedData);
        setLastUpdated(lastFetchTime);
        setAttendanceData(parsedData);
        setAttendanceRaw(parsedData);
        setData(prev => ({
          ...prev,
          present: parsedData.total_info?.total_attended || '',
          held: parsedData.total_info?.total_held || '',
          hours_can_skip: parsedData.total_info?.hours_can_skip || '',
          hours_needed: parsedData.total_info?.additional_hours_needed || '',
          total_percentage: parsedData.total_info?.total_percentage || '',
        }));

        const todayData = getAttendanceTodayArray(parsedData);
        setTodayPeriodsPosted(todayData);

        return;
      }
    }

    finally {
      setAnimate(false);
      setLoading(false);
    }
  }

  const fetchAttendance2 = async () => {

    try {
      setLoading2(true);
      setState(false);
      const startTime = performance.now();
      const response = await axios.get(url);
      const result = typeof response.data === 'string'
        ? JSON.parse(response.data)
        : response.data;
      const endTime = performance.now();
      const responseTimeMs = Math.round(endTime - startTime);
      const responseTimeSec = responseTimeMs / 1000;
      setTimer(responseTimeSec);
      sendLog(200, 1, responseTimeSec);
      localStorage.setItem("latestAttendanceData", JSON.stringify(response.data));

      const now = new Date().toLocaleString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      })
      setLastUpdated(now)
      localStorage.setItem("latestAttendanceData", JSON.stringify(result));
      setAttendanceRaw(result);
      setAttendanceData(result);
      setData(prev => ({
        ...prev,
        present: result.total_info?.total_attended || '',
        held: result.total_info?.total_held || '',
        hours_can_skip: result.total_info?.hours_can_skip ?? '',
        hours_needed: result.total_info?.additional_hours_needed ?? '',
        total_percentage: result.total_info?.total_percentage || '',
        subjectwiseSummary: result.subjectwise_summary || [],
      }));
      const todayData = getAttendanceTodayArray(response.data);
      console.log(todayData);
      setTodayPeriodsPosted(todayData);

    } catch (error) {
      sendLog(500, 1)
      Number(server) === 1 && showToast("Failed to fetch attendance");

      const storedData = localStorage.getItem("latestAttendanceData");
      const now = new Date().toLocaleString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      })
      localStorage.setItem("lastFetchTime", now);
      setLastUpdated(now)
      const lastFetchTime = localStorage.getItem("lastFetchTime");

      if (storedData && lastFetchTime) {
        const parsedData = JSON.parse(storedData);
        setLastUpdated(lastFetchTime);
        setAttendanceData(parsedData);
        setAttendanceRaw(parsedData);
        setData(prev => ({
          ...prev,
          present: parsedData.total_info?.total_attended || '',
          held: parsedData.total_info?.total_held || '',
          hours_can_skip: parsedData.total_info?.hours_can_skip || '',
          hours_needed: parsedData.total_info?.additional_hours_needed || '',
          total_percentage: parsedData.total_info?.total_percentage || '',
        }));

        const todayData = getAttendanceTodayArray(parsedData);
        setTodayPeriodsPosted(todayData);

        return;
      }
    }

    finally {
      setAnimate(false);
      setLoading2(false);
    }
  }
  
  const fetch_frnd_Attendance = async () => {
    try {
      setMiniLoading(true);
      const frnd_num = frnd_data.frnd_redgNo;
      const frnd_pass = frnd_data.frnd_password;
      if (!frnd_num || !frnd_pass) return;
      localStorage.setItem("frnd_redgNo", frnd_num);
      localStorage.setItem("frnd_password", frnd_pass);

      const url =
        code === "VIEW"
          ? `https://womens-api.vercel.app/attendance?student_id=${encodeURIComponent(frnd_num)}&password=${encodeURIComponent(frnd_pass)}`
          : `https://register-api-green.vercel.app/attendance?student_id=${encodeURIComponent(frnd_num)}&password=${encodeURIComponent(frnd_pass)}`;

      const response = await axios.get(url);
      setFrndAttendanceData(response.data.total_info?.total_percentage || '');
      const todayData = getAttendanceTodayArray(response.data);
      setFrndPeriods(todayData);
      localStorage.setItem("frnd_latestAttendanceData", JSON.stringify(response.data.total_info?.total_percentage));

    } catch (error) {
      showToast("Failed to fetch frnd attendance");
      return;

    }

    finally {
      setMiniLoading(false);
    }
  }
  const fetchServer = async () => {
    try {
      const response = await axios.get("https://database-9qqy.onrender.com/getServer");

      setServer(response.data.data.server);
      localStorage.setItem("server", response.data.data.server);
    } catch (error) {

    }
  }

  useEffect(() => {

    setAnimate(true);
    fetchServer();
    setSelectedPeriods([]);
    if (getState()) fetchAttendance();



    const cached = localStorage.getItem("latestAttendanceData");
    const parsedData = cached ? JSON.parse(cached) : null;
    if (parsedData?.total_info) {
      const info = parsedData.total_info;
      setCachedValues({
        totalPercentage: info.total_percentage ?? '0%',
        hoursCanSkip: info.hours_can_skip ?? 0,
        hoursNeeded: info.additional_hours_needed ?? 0,
      });
      setData(prev => ({
        ...prev,
        present: info.total_attended ?? '',
        held: info.total_held ?? '',
        hours_can_skip: info.hours_can_skip ?? '',
        hours_needed: info.additional_hours_needed ?? '',
        total_percentage: info.total_percentage ?? '',
        subjectwiseSummary: parsedData.subjectwise_summary ?? [],
      }));
      setAttendanceRaw(parsedData);
      setTodayPeriodsPosted(getAttendanceTodayArray(parsedData));
    }

  }, [])


  const totalPercentage = parseFloat(data.total_percentage || cachedValues.totalPercentage);
  const hoursCanSkip = data.hours_can_skip !== '' ? data.hours_can_skip : cachedValues.hoursCanSkip;
  const hoursNeeded = data.hours_needed !== '' ? data.hours_needed : cachedValues.hoursNeeded;

  return (
    <section className={` bg-black min-h-screen`}>
      <Header />
      <Navbar />
<p className='text-xs font-bold text-yellow-400 animate-pulse text-center'>Kindly close the app and reopen it will work</p>
      <div className=' mt-5 mx-1 flex items-center justify-around'>
        <div className={`${totalPercentage >= 75 ? "bg-emerald-200" : "bg-red-300"}  pt-2   h-40 w-40 rounded-3xl py-1 text-sm `}>
          {
            totalPercentage >= 75 ? (
              <div className='flex flex-col text-black font-extrabold items-center justify-center '>
                <div className='px-1 font-extrabold'>Periods can skip</div>
                <div className="flex flex-row w-full items-center justify-center">
                  <div className='text-6xl mt-6'>
                    {hoursCanSkip}
                  </div>
                  <ImPower />
                </div>
                <div className='mt-4 flex gap-1'>
                  <p className='bg-green-500 text-black rounded-md p-1'>{Math.floor(hoursCanSkip / 7)} days</p>
                  <p className='bg-black text-green-500 rounded-md p-1' rounded p-1> {hoursCanSkip % 7} periods</p>
                </div>
              </div>
            ) : (
              <div className='flex flex-col text-black font-bold items-center justify-center'>
                <div className='px-1 font-extrabold'>Periods to attend</div>
                <div className="flex flex-row w-full items-center justify-center">
                  <div className='text-6xl mt-6 text-black'>{hoursNeeded}</div>
                </div>
                <div className='mt-4 flex gap-1'>
                  <p className='bg-red-500 rounded-md p-1'>{Math.floor(hoursNeeded / 7)} days</p>
                  <p className='bg-black text-red-500 rounded-md p-1'>{hoursNeeded % 7} periods</p>
                </div>
              </div>
            )
          }
        </div>

        <div className='h-40 rounded-3xl border border-[#222528] shadow shadow-slate-800 py-1 font-extrabold text-sm w-40 flex flex-col items-center justify-center text-[#e6fdff]'>
          <div className=' rounded-2xl px-1 text-green-300'>Present attendance</div>
          <div>
            {data.total_percentage
              ? <ChartComponent progress={parseFloat(data.total_percentage)} />
              : <ChartComponent progress={parseFloat(JSON.parse(localStorage.getItem("latestAttendanceData"))?.total_info?.total_percentage) || 0} />
            }
          </div>
        </div>
      </div>

      <div className='top-0 bottom-0 left-0 right-0 flex justify-center mt-3'>
        <div className=' w-105 text-slate-200'>
          <form className='grid gap-5'>
            <div className=' grid p-5 gap-5 rounded-md border border-[#222528] text-slate-200'>
              {/* <img src={alert} alt='logo' className=' rounded-md' /> */}
              {/* <p className='text-xs text-green-500 font-bold'>There is no academic register in collge website, so site wont be worked, but you can still access by clicking  register button below</p> */}
              <div className='font-bold flex gap-2 items-center justify-center'>
                Hi, {localStorage.getItem("redgNo")}
              </div>
              <div className='grid grid-cols-2 gap-2'>
                <label htmlFor="present" className='text-xs font-semibold'>
                  Number of periods attended
                </label>
                <input
                  type='number'
                  id='present'
                  className='bg-black border  border-[#222528] font-bold rounded px-2 py-1  text-sm text-center focus:outline-none focus:ring-0 focus:border-emerald-500'
                  name='present'
                  value={data.present}
                  readOnly
                  required
                  onChange={handleOnChange}
                />
              </div>

              <div className='grid grid-cols-2 gap-2'>
                <label htmlFor="held" className='text-xs font-semibold '>
                  Number of periods held
                </label>
                <input
                  type='number'
                  id='held'
                  readOnly
                  className='bg-black border  border-[#222528]  font-bold rounded px-2 py-1  text-sm text-center focus:outline-none focus:ring-0 focus:border-emerald-500'
                  name='held'
                  value={data.held}
                  required
                  onChange={handleOnChange}
                />
              </div>

              <div className='bg-black border  border-[#222528] p-1.5 rounded'>
                <div className='text-center text-xs mb-1 font-bold '>Today attendance status</div>
                <div className='flex gap-2 items-center flex-wrap'>
                  {todayPeriodsPosted?.map((item, index) => (
                    item.message ? (
                      <p key={index} className='text-xs text-center'>{item.message}</p>
                    ) : (
                      <div key={index} className={`${item.attendance_today?.trim().toUpperCase().includes("A") ? 'bg-red-500 ' : 'bg-[#03ff81] '} text-black rounded flex gap-1 font-extrabold px-1 text-sm`}>
                        <span>{item.subject}:</span>
                        <span>{item.attendance_today}</span>
                      </div>
                    )
                  ))}
                </div>
              </div>

              <div className='flex items-center justify-evenly gap-2'>
                <button type='button' onClick={fetchAttendance} className={`relative cursor-pointer bg-white rounded-lg py-1 h-13 font-extrabold text-black text-sm w-full flex items-center justify-center overflow-hidden gap-1.5 `}
                  disabled={loading || loading2}>
                  {loading && (
                    <span className="absolute left-0 top-0 h-full w-full bg-gray-600 animate-pulse opacity-90"></span>
                  )}
                  <span className={`relative ${loading ? " " : ""}`}>
                    {
                      !localStorage.getItem("redgNo") || !localStorage.getItem("password")
                        ? "Login to fetch"
                        : loading
                          ? "Fetching..."
                          : <div className='flex flex-col items-center justify-center'><p>Fetch Attendance</p><p className='text-2xs text-slate-800'>Fastest Server</p></div>
                    }
                  </span>
                </button>

                <button type='button' onClick={fetchAttendance2} className={`relative cursor-pointer bg-white rounded-lg py-1 h-13 font-extrabold text-black text-sm w-full flex items-center justify-center overflow-hidden gap-1.5 `}
                  disabled={loading2 || loading}>
                  {loading2 && (
                    <span className="absolute left-0 top-0 h-full w-full bg-gray-600 animate-pulse opacity-90"></span>
                  )}
                  <span className={`relative ${loading2 ? " " : ""}`}>
                    {
                      !localStorage.getItem("redgNo") || !localStorage.getItem("password")
                        ? "Login to fetch"
                        : loading2
                          ? "Fetching..."
                          : <div className='flex flex-col items-center justify-center'><p>Fetch Attendance</p><p className='text-2xs text-slate-800'>Flexible Server</p></div>
                    }
                  </span>
                </button>
              </div>
              <div>

                <p className='text-xs font-bold  w-fit px-1 rounded text-white'>Last updated: {lastUpdated}</p>
                {
                  timer != 0 && (
                    <div className='flex justify-end items-center gap-1'>
                      <p className='font-bold text-2xs px-1'>Response time: </p>
                      <p className='text-sky-400 font-extrabold'>{timer} sec</p>
                      {
                        timer < 6 && (

                          <ImPower className='text-sky-400' size={13} />
                        )
                      }

                    </div>
                  )
                }


              </div>

              <div className='border border-[#222528] p-1 py-2 rounded-md'>
                <h1 className='text-center text-sm font-bold  mb-3'>Select period to bunk today</h1>
                <div className='flex justify-evenly flex-wrap'>
                  {emptyArray.map((_, index) => {
                    const isSelected = selectedPeriods.includes(index);
                    const isDisabled = cnt >= index + 1;

                    return (
                      <button
                        type='button'
                        key={index}
                        disabled={isDisabled || loading}
                        onClick={() => { handleTempClick(index); setShowHolidayCalendar(false); setShowLeaveCalendar(false); }}
                        className={`
            ${isSelected ? 'border border-[#222528] bg-red-500' : 'bg-white'} 
            text-black w-6 h-6 rounded flex justify-center items-center font-extrabold text-sm 
            ${isDisabled ? 'opacity-20 cursor-not-allowed' : 'cursor-pointer'}
          `}
                      >
                        {index + 1}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className='grid grid-cols-2 bg-black border  border-[#222528] p-2 rounded '>
              <label className='font-bold text-sm flex flex-col py-1 px-2'>
                Leave dates
                <span className='text-2xs text-slate-500 font-semibold'>Select dates you wish to put leaves</span>
              </label>
              <button type='button' onClick={() => setShowLeaveCalendar(!showLeaveCalendar)} className=' cursor-pointer ml-30 p-2 bg-emerald-300 w-fit rounded-lg '>{
                <BsCalendarDateFill className='text-black  rounded' size={30} />
              }</button>
              {
                showLeaveCalendar && (
                  <Calendar
                    className={'text-black'}
                    onClickDay={handleLeaveDayClick}
                    value={null}
                    tileClassName={({ date }) =>
                      data.leaves.some(d => d.toDateString() === date.toDateString())
                        ? 'bg-red-500 text-white rounded-full'
                        : ''
                    }
                    minDate={minDate}
                    maxDate={maxDate}
                  />
                )
              }
            </div>

            <div className='grid grid-cols-2  bg-black border  border-[#222528]  p-2 rounded'>
              <label className='font-semibold text-sm flex flex-col py-1 px-2'>
                Holiday dates
                <span className='text-2xs text-slate-500 font-semibold'>Select dates of public holidays</span>
              </label>
              <button type='button' onClick={() => setShowHolidayCalendar(!showHolidayCalendar)} className=' cursor-pointer ml-30 p-2 bg-emerald-300 w-fit rounded-lg'>
                <BsCalendarDateFill className='text-black  rounded' size={30} />
              </button>
              {
                showHolidayCalendar && (
                  <>
                    <Calendar
                      className={'text-black'}
                      onClickDay={handleHolidayDayClick}
                      value={null}
                      tileClassName={({ date }) =>
                        data.holidays.some(d => d.toDateString() === date.toDateString())
                          ? 'bg-green-500 text-white rounded-full'
                          : ''
                      }
                      minDate={minDate}
                      maxDate={maxDate}
                    />
                  </>
                )
              }
            </div>

            <div className='grid'>
              <button type='button' disabled={!(selectedPeriods.length > 0 || data.leaves.length > 0 || data.holidays.length > 0) || loading} onClick={handleReset} className='cursor-pointer bg-gray-700 rounded-lg text-white py-2 font-extrabold text-sm flex gap-1 items-center justify-center w-fit mx-auto px-20'>
                Reset
                <RiRefreshLine className='text-white rounded-md' size={20} />
              </button>
            </div>
          </form>
        </div>
      </div>
      {/* <div className='flex justify-center items-center'>
        <AdUnit1/>
      </div> */}
      <div className=' sm:105  mt-5 rounded-md'>
        <div className='my-5'>
          <h1 className='text-center text-2xl font-bold text-slate-200'>Attendance as per data</h1>
          <p className='text-slate-200 text-center font-bold'>At the end of the day</p>
        </div>

        <div className='flex flex-col items-center justify-center gap-2'>
          {attendanceArray?.map((item, index) => (
            <SwipeableAttendanceItem
              key={index}
              item={item}
              index={index}
              onSwipeLeft={handleSwipeLeft}
              onSwipeRight={handleSwipeRight}
              onSwipeUndo={handleSwipeUndo}
              isFirst={index === 0}
              tempCnt={tempCnt}
              totalPercentage={totalPercentage}
              present={data.present}
              held={data.held}
              hoursCanSkip={hoursCanSkip}
              hoursNeeded={hoursNeeded}
              swipedItems={swipedItems}
            />
          ))}
        </div>
      </div>
      {/* <div className='flex justify-center items-center'>
        <AdUnit1/>
      </div> */}
      <div className='flex justify-center mt-4 mb-15'>
        <div className='w-105 text-slate-200 bg-black border  border-[#222528]  p-2 rounded'>
          <label className=' flex flex-col py-1 px-2'>
            <div className='font-semibold text-sm'>
              Check your friend's attendance
            </div>
            <span className='text-2xs text-slate-500 font-semibold'>login once, use it forever</span>
          </label>
          <div className='flex items-center justify-around gap-1 mt-2'>
            <div className='flex flex-col gap-3'>
              <input type="text" placeholder='22L31A05K3' className='w-40 bg-black border   border-[#222528] font-bold rounded px-2 py-1  text-sm text-center focus:outline-none focus:ring-0 focus:border-emerald-500' value={frnd_data.frnd_redgNo} onChange={handleFrndChange} name='frnd_redgNo' />
              <input type="text" placeholder='password' className='w-40 bg-black border  border-[#222528] font-bold rounded px-2 py-1  text-sm text-center focus:outline-none focus:ring-0 focus:border-emerald-500' value={frnd_data.frnd_password} onChange={handleFrndChange} name='frnd_password' />
            </div>
            <div className='flex flex-col gap-3'>
              <button disabled={loading} className={`${miniloading ? "animate-pulse opacity-40" : ""} bg-green-400 text-black rounded-lg py-1.5 font-extrabold text-sm`} onClick={fetch_frnd_Attendance}>Fetch</button>
              <input type="text" className='w-20 bg-black border  border-[#222528] font-bold rounded px-2 py-1  text-sm text-center focus:outline-none focus:ring-0 focus:border-emerald-500 text-white' value={frndAttendanceData} readOnly />
            </div>
          </div>
          <div className='bg-black border  border-[#222528] p-1.5 rounded mt-3'>
            <div className='text-center text-xs mb-1 font-bold '>Today attendance status</div>
            <div className='flex gap-2 items-center flex-wrap'>
              {frndPeriods?.map((item, index) => (
                item.message ? (
                  <p key={index} className='text-xs text-center'>{item.message}</p>
                ) : (
                  <div key={index} className={`${item.attendance_today?.trim().toUpperCase().includes("A") ? 'bg-red-500 ' : 'bg-[#00ce86] '} text-black rounded flex gap-1 font-extrabold px-1 text-sm`}>
                    <span>{item.subject}:</span>
                    <span>{item.attendance_today}</span>
                  </div>
                )
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Home
