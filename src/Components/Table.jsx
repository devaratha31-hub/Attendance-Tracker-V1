import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { FaRegFaceSadCry } from "react-icons/fa6";
import AttendanceStreakCalculator from './AttendanceStreakCalculator';

const Table = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [heatmap, setHeatmap] = useState()
  const redgNo = localStorage.getItem("redgNo");
  const password = localStorage.getItem("password");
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

  useEffect(() => {
    const fetchTimetable = async () => {
      try {
        setLoading(true);
        const temp = await fetchServer();
        const api =
          Number(temp) === 1
            ? `${import.meta.env.VITE_RENDER_MAIN_API}/register`
            : `${import.meta.env.VITE_REGISTER_API}/attendance`;
        const registerData = await axios.get(api, {
          params: {
            student_id: redgNo,
            password: password
          }
        });
        setData(registerData.data.attendance_table.rows);
        setHeatmap(registerData.data)
      } catch (err) {
        console.error("Timetable fetch failed");
      } finally {
        setLoading(false);
      }
    };
    fetchTimetable();
  }, []);

  const headers = data?.[0] || [];
  const bodyRows = data?.slice(1) || [];

  return (
    <section className='flex flex-col justify-start bg-black min-h-screen'>
      <h2 className="text-xl font-bold mb-1 px-5 pt-8 text-white">Attendance Record:</h2>

      {loading ? (
        <div className="p-4 gap-4 flex flex-col items-center justify-center">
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
        <div className='p-2 text-white overflow-y-auto'>
          <div className="w-full overflow-x-auto px-4">
            <div className="rounded shadow-lg">
              <AttendanceStreakCalculator response={heatmap} />
              <div className="overflow-x-auto mt-6">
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
                              className={`border border-[#222528] px-3 py-2 font-semibold text-slate-200
                                ${rowBg}
                                ${cellIdx === 0 ? 'sticky left-0 z-10 w-10 min-w-10 max-w-10' : ''}
                                ${cellIdx === 1 ? 'sticky left-10 z-10 w-28 min-w-28 max-w-28' : ''}
                                ${cellIdx >= 2 && cellIdx < row.length - 2 && (cell === 'A' || cell.includes('A')) ? 'text-pink-400' : ''}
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
        </div>
      )}
    </section>
  );
}

export default Table