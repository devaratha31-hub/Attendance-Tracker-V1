import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { FaRegFaceSadCry } from "react-icons/fa6";
import { FaArrowLeft } from "react-icons/fa";
import { useLocation, useNavigate } from 'react-router-dom';
import Header from './Header';
import AdUnit1 from './AdUnit1';
import AdUnit2 from './AdUnit2';
import Navbar from './Navbar';
import AttendanceStreakCalculator from './AttendanceStreakCalculator';
const Table = () => {
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);
    const [data, setData] = useState([]);
    const [progress, setProgress] = useState(0);
    const [heatmap, setHeatmap] = useState()
    const code = localStorage.getItem("code");
    const redgNo = localStorage.getItem("redgNo");
    const password = localStorage.getItem("password");
    const fetchServer = async () => {
    try {
      const response = await axios.get("https://database-9qqy.onrender.com/getServer");
      
      setServer(response.data.data.server);
      localStorage.setItem("server", response.data.data.server);
    } catch (error) {
      
    }
  }
    useEffect(() => {
        let interval;
        if (!redgNo || !password) {
            // navigate("/");
            return;
        }
        const fetchTimetable = async () => {
            try {
                setLoading(true);
                interval = setInterval(() => {
                    setProgress((p) => (p >= 90 ? 90 : p + 10));
                }, 200);
                await fetchServer();
                const currentServer = localStorage.getItem("server") || 1;

                // URL built same way as Home.jsx's urx — server comparison uses Number()
                const register_api =
                    code === "VIEW"
                        ? `https://women-register-microservice.vercel.app/attendance?student_id=${encodeURIComponent(redgNo)}&password=${encodeURIComponent(password)}`
                        : Number(currentServer) === 2
                            ? `https://vignan-microservice.vercel.app/attendance?student_id=${encodeURIComponent(redgNo)}&password=${encodeURIComponent(password)}`
                            : `https://vignan-microservice.vercel.app/attendance?student_id=${encodeURIComponent(redgNo)}&password=${encodeURIComponent(password)}`;
                const registerData = await axios.get(register_api);
                setData(registerData.data.attendance_table.rows);
                setHeatmap(registerData.data)

            } catch (err) {
                console.error("Timetable fetch failed");
            } finally {

                clearInterval(interval);
                setProgress(100);
                setTimeout(() => {
                    setLoading(false);
                    setProgress(0);
                }, 300);
            }
        };

        fetchTimetable();
    }, []);

    const headers = data?.[0] || [];
    const bodyRows = data?.slice(1) || [];

    if (loading) {
        return (
            <section className="flex justify-center bg-black min-h-screen">

                <Navbar />

                <div className="fixed top-2 left-0 right-0 p-4 gap-4 bg-black flex flex-col items-center justify-center">
                    <div className="flex items-center gap-3 w-[50%]">
                        <div className="flex-1 bg-[#222528] animate-pulse rounded-full h-3">
                            <div
                                className="bg-emerald-500 h-full rounded transition-all duration-900 ease-in-out"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                        <span className="text-sm text-white w-12 font-bold">{progress}%</span>
                    </div>
                    <div className="border border-[#222528]  w-[95%] h-90 rounded-2xl flex flex-col items-center gap-2 justify-center">
                        <div className="bg-[#222528] rounded-md w-[95%] h-10 animate-pulse"></div>
                        <div className="bg-[#222528] rounded-md w-[95%] h-40 animate-pulse"></div>
                        <div className="bg-[#222528] rounded-md w-[95%] h-30 animate-pulse"></div>
                    </div>
                    <div className="border border-[#222528]  w-[95%] h-45 rounded-2xl flex flex-col items-center gap-2 justify-center">
                        <div className="bg-[#222528] rounded-md w-[95%] h-5 animate-pulse"></div>
                        <div className="bg-[#222528] rounded-md w-[95%] h-30 animate-pulse"></div>
                    </div>
                </div>
            </section>
        );
    }

    return (

        <section className='flex flex-col justify-center bg-black min-h-screen'>
            {/* <Header /> */}
            <Navbar />
            <div className='bg-black mt-5 p-4 text-slate-200  overflow-y-auto '>


                {data.length === 0 ?
                    (
                        <div className="mt-20 flex flex-col items-center gap-6 text-slate-200">

                            <p className="text-xs font-bold mb-15">No Data Available</p>
                            <FaRegFaceSadCry size={80} color="grey" />
                            {/* <AdUnit1/> */}
                        </div>

                    )
                    :
                    (
                        <div className="w-full overflow-x-auto px-4">
                            {/* <AdUnit2/> */}
                            <div className="bg-black rounded-lg shadow-lg">

                                <h2 className="text-xl font-bold mb-1 text-center">Attendance Record:</h2>

                                <div className="overflow-x-auto mt-6">
                                    <table className="w-full border-collapse text-xs font-semibold">
                                        <thead>
                                            <tr className="bg-black">
                                                {headers.map((header, idx) => (
                                                    <th
                                                        key={idx}
                                                        className="border border-[#222528] px-3 py-2 text-left font-bold text-slate-200 sticky top-0 bg-black"
                                                    >
                                                        {header}
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {bodyRows.map((row, rowIdx) => (
                                                <tr key={rowIdx} className="bg-black">
                                                    {row.map((cell, cellIdx) => (
                                                        <td
                                                            key={cellIdx}
                                                            className={`border border-[#222528] px-3 py-2 ${cellIdx < 2 || cellIdx >= row.length - 2
                                                                ? 'font-semibold text-slate-200'
                                                                : cell === 'A' || cell.includes('A')
                                                                    ? 'text-pink-300'
                                                                    : 'text-slate-200'
                                                                }`}
                                                        >
                                                            {cell}
                                                        </td>
                                                    ))}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                            </div>
                        </div>
                    )
                }
            </div>
            {/* <AdUnit1/> */}
            <div>
                <AttendanceStreakCalculator response={heatmap} />
            </div>


        </section>
    );
}

export default Table
