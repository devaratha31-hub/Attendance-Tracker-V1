import React, { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { FaRegFaceSadCry } from "react-icons/fa6";

const getMonthlyAttendance = (rows) => {
  if (!rows?.length || rows.length < 2) return null

  const headers = rows[0]
  const bodyRows = rows.slice(1)
  const currentMonth = new Date().getMonth() + 1

  const monthColIndexes = headers.reduce((acc, header, idx) => {
    if (idx < 2) return acc
    const parts = String(header).split('/')
    if (parts.length !== 2) return acc
    const month = parseInt(parts[1], 10)
    if (month === currentMonth) acc.push(idx)
    return acc
  }, [])

  if (monthColIndexes.length === 0) return null

  let present = 0
  let held = 0

  bodyRows.forEach((row) => {
    monthColIndexes.forEach((idx) => {
      const cell = String(row[idx] || '').trim().toUpperCase()
      for (const ch of cell) {
        if (ch === 'P') {
          present++
          held++
        } else if (ch === 'A') {
          held++
        }
      }
    })
  })

  if (held === 0) return '0.00'
  return ((present / held) * 100).toFixed(2)
}

const Table = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(() => {
    const cached = localStorage.getItem("register_data");
    return cached ? JSON.parse(cached) : [];
  });
  const redgNo = localStorage.getItem("redgNo");
  const password = localStorage.getItem("password");
  const code = (localStorage.getItem("code") || "VIIT").toLowerCase();
  const [server, setServer] = useState(2);

  const fetchServer = async () => {
    try {
      const api = `${import.meta.env.VITE_DATABASE_API}/getServer`
      const response = await axios.get(api);
      const serverValue = response.data.data.server;
      setServer(serverValue);
      return serverValue;
    } catch (error) {
      return 2;
    }
  };
  const fetchRegister = async () => {
    try {
      setLoading(true);
      const temp = await fetchServer();
      const api =
        Number(temp) === 1
          ? `${import.meta.env.VITE_VERCEL_URL}/register`
          : `${import.meta.env.VITE_RENDER_URL}/register`;
      const registerData = await axios.get(api, {
        params: {
          student_id: redgNo,
          password: password,
          code: code,
        }
      });
      const attendance = registerData.data.attendance_table.rows;
      setData(registerData.data.attendance_table.rows);
      localStorage.setItem("register_data", JSON.stringify(attendance));
    } catch (err) {
      console.error("Timetable fetch failed");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    if (data.length === 0) fetchRegister();
  }, []);

  const headers = data?.[0] || [];
  const bodyRows = data?.slice(1) || [];
  const monthlyAttendance = useMemo(() => getMonthlyAttendance(data), [data]);

  return (
    <section className='flex flex-col justify-start bg-black min-h-screen'>
      <div className="flex justify-between items-center p-4">
        <h2 className="text-xl font-bold text-white">Attendance Record</h2>
        <button
          onClick={fetchRegister}
          className="text-xs border border-[#222528] px-3 py-1 rounded text-slate-400 hover:text-white"
        >
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="gap-4 flex flex-col items-center justify-center">
          <div className="border border-[#222528] w-[95%] h-90 rounded-2xl flex flex-col items-center gap-2 justify-center">
            <div className="bg-[#222528] rounded-md w-[95%] h-10 animate-pulse"></div>
            <div className="bg-[#222528] rounded-md w-[95%] h-40 animate-pulse"></div>
            <div className="bg-[#222528] rounded-md w-[95%] h-30 animate-pulse"></div>
          </div>
          <div className="border border-[#222528] w-[95%] h-90 rounded-2xl flex flex-col items-center gap-2 justify-center">
            <div className="bg-[#222528] rounded-md w-[95%] h-20 animate-pulse"></div>
            <div className="bg-[#222528] rounded-md w-[95%] h-60 animate-pulse"></div>
          </div>
        </div>
      ) : data.length === 0 ? (
        <div className="mt-20 flex flex-col items-center gap-6 text-slate-200">
          <p className="text-xs font-bold mb-15">No Data Available</p>
          <FaRegFaceSadCry size={80} color="grey" />
        </div>
      ) : (
        <div className='text-white overflow-y-auto'>
          <div className="w-full overflow-x-auto px-4">
            <div className="rounded shadow-lg">

              <div className="overflow-x-auto">
                <table className="border-collapse text-xs font-semibold">
                  <thead>
                    <tr>
                      {headers.map((header, idx) => (
                        <th
                          key={idx}
                          className={`border border-[#222528] px-3 py-2 text-left font-bold text-slate-200 bg-black sticky top-0 z-20
                            ${idx === 0 ? 'left-0 z-30 w-10 min-w-10 max-w-10' : ''}
                            ${idx === 1 ? 'left-10 z-30 w-28 min-w-28 max-w-28' : ''}
                          `}
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {bodyRows.map((row, rowIdx) => {
                      const rowBg = rowIdx % 2 === 0 ? 'bg-[#0d0d0d]' : 'bg-[#111111]';
                      return (
                        <tr key={rowIdx} className={rowBg}>
                          {row.map((cell, cellIdx) => (
                            <td
                              key={cellIdx}
                              className={`border border-[#222528] px-3 py-2 font-semibold 
                                ${rowBg}
                                ${cellIdx === 0 ? 'sticky left-0 z-10 w-10 min-w-10 max-w-10' : ''}
                                ${cellIdx === 1 ? 'sticky left-10 z-10 w-28 min-w-28 max-w-28' : ''}
                                ${cellIdx >= 2 && cellIdx < row.length - 2 && (cell === 'A' || cell.includes('A')) ? 'text-red-300' : 'text-slate-200'}
                              `}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          <div className="px-4 py-4">
            <p className="text-sm font-bold text-slate-400">
              Monthly Attendance{' '}
              <span className="text-[#03ff81]">
                {monthlyAttendance != null ? `${monthlyAttendance}%` : 'N/A'}
              </span>
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

export default Table