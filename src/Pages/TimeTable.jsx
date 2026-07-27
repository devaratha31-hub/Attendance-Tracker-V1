import React, { useEffect, useState } from "react";
import { FaRegFaceSadCry } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const TimeTable = () => {

  const storedTimetable = localStorage.getItem("timetable");
  const initialTimetable = storedTimetable ? JSON.parse(storedTimetable) : null;
  const [timetable, setTimetable] = useState(initialTimetable);
  const [loading, setLoading] = useState(!initialTimetable);
  const [subjectAllocation, setSubjectAllocation] = useState(() => {
    const cached = localStorage.getItem("subject_allocation");
    return cached ? JSON.parse(cached) : null;
  });
  const redgNo = localStorage.getItem("redgNo");
  const password = localStorage.getItem("password");
  const code = (localStorage.getItem("code") || "VIIT").toLowerCase();
  const fetchTimetable = async () => {
    try {
      setLoading(true)
      const api = `${import.meta.env.VITE_RENDER_URL}/timetable`;
      const res = await axios.get(api, {
        params: {
          student_id: redgNo,
          password: password,
          code: code,
        },
      });
      const data = res?.data?.timetable;
      const allocation = res?.data?.subject_allocation;
      if (data && data.length > 0) {
        setTimetable(data);
        localStorage.setItem("timetable", JSON.stringify(data));
      }
      if (allocation && allocation.length > 0) {
        setSubjectAllocation(allocation);
        localStorage.setItem("subject_allocation", JSON.stringify(allocation));
      }
    } catch (err) {
      console.error("Timetable fetch failed");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {

    if (!initialTimetable || !subjectAllocation) {
      fetchTimetable();
    } else {
      setLoading(false);
    }
  }, []);

  const today = new Date().toLocaleDateString("en-US", { weekday: "short" });
  const todayRow = timetable?.slice(1).find((row) => {
    const day = row[0].replace(/"/g, "").trim();
    return day === today;
  });
  const todayData = todayRow ? todayRow.slice(1).filter((item) => item && item !== "-") : [];

  const ShimmerCell = ({ className = "" }) => (
    <div className={`timetable-shimmer h-3 rounded ${className}`} />
  );

  if (loading) {
    const periodCols = 6;
    const dayRows = 6;
    const todayRows = 4;
    const facultyRows = 5;

    return (
      <section className="flex justify-center bg-black min-h-screen pb-15">
        <div className="bg-black p-4 text-slate-200 overflow-y-auto flex flex-col lg:flex-row lg:justify-evenly lg:items-start lg:gap-10 w-full">
          <div className="flex flex-col w-full lg:w-auto">
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-xl font-bold">Time Table</h2>
              <div className="timetable-shimmer h-7 w-16 rounded border border-[#222528]" />
            </div>

            <div className="border border-[#222528] rounded overflow-hidden text-xs font-semibold">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr>
                      <th className="px-2 py-3 text-center border border-[#222528] sticky left-0 z-10 bg-black min-w-[3rem]">
                        <ShimmerCell className="mx-auto w-8" />
                      </th>
                      {Array.from({ length: periodCols }).map((_, i) => (
                        <th key={i} className="px-2 py-3 text-center border border-[#222528] min-w-[4.5rem]">
                          <ShimmerCell className="mx-auto w-14" />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {Array.from({ length: dayRows }).map((_, r) => (
                      <tr key={r} className={r % 2 === 0 ? "bg-[#0d0d0d]" : "bg-[#111111]"}>
                        <td className={`px-3 py-3 border border-[#222528] sticky left-0 z-10 ${r % 2 === 0 ? "bg-[#0d0d0d]" : "bg-[#111111]"}`}>
                          <ShimmerCell className="w-8" />
                        </td>
                        {Array.from({ length: periodCols }).map((_, c) => (
                          <td key={c} className="px-3 py-3 border border-[#222528]">
                            <ShimmerCell className="w-10 mx-auto" />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <h2 className="text-xl font-bold mt-8 mb-3">Today&apos;s Schedule</h2>

            <div className="border border-[#222528] rounded overflow-hidden text-xs font-semibold mb-8">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="px-3 py-3 text-left border border-[#222528]">
                      <ShimmerCell className="w-24" />
                    </th>
                    <th className="px-3 py-3 text-left border border-[#222528]">
                      <ShimmerCell className="w-20" />
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: todayRows }).map((_, index) => (
                    <tr key={index} className={index % 2 === 0 ? "bg-[#0d0d0d]" : "bg-[#111111]"}>
                      <td className="px-3 py-3 border border-[#222528]">
                        <ShimmerCell className="w-32" />
                      </td>
                      <td className="px-3 py-3 border border-[#222528]">
                        <ShimmerCell className="w-16" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="hidden lg:block bg-[#222528] lg:w-[0.5px] lg:h-[800px] shrink-0" />

          <div className="w-full lg:w-auto">
            <h2 className="text-xl font-bold mb-3">Academic Faculty</h2>
            <div className="border border-[#222528] rounded overflow-hidden text-xs font-semibold mb-8">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr>
                      {["Code", "Subject", "Faculty"].map((col) => (
                        <th key={col} className="px-3 py-3 text-center border border-[#222528] text-slate-500">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {Array.from({ length: facultyRows }).map((_, i) => (
                      <tr key={i} className={i % 2 === 0 ? "bg-[#0d0d0d]" : "bg-[#111111]"}>
                        <td className="px-3 py-3 border border-[#222528] text-center">
                          <ShimmerCell className="w-12 mx-auto" />
                        </td>
                        <td className="px-3 py-3 border border-[#222528]">
                          <ShimmerCell className="w-full max-w-[8rem]" />
                        </td>
                        <td className="px-3 py-3 border border-[#222528]">
                          <ShimmerCell className="w-full max-w-[6rem]" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (!timetable || timetable.length === 0) {
    return (
      <section className="flex justify-center bg-black min-h-screen">
        <div className="mt-24 flex flex-col items-center gap-6 text-slate-200">
          <p className="text-xs font-bold mb-15">No Data Available</p>
          <FaRegFaceSadCry size={80} color="grey" />
        </div>
      </section>
    );
  }

  const headers = timetable[0];

  return (
    <section className="flex justify-center bg-black min-h-screen pb-15">
      <div className="bg-black p-4 text-slate-200 overflow-y-auto flex flex-col lg:flex-row lg:justify-evenly lg:items-start lg:gap-10">
        <div className="flex flex-col">
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-xl font-bold">Time Table</h2>
            <button
              onClick={() => fetchTimetable()}
              className="text-xs border border-[#222528] px-3 py-1 rounded text-slate-400 hover:text-white"
            >
              Refresh
            </button>
          </div>

          <div className="border border-[#222528] rounded overflow-hidden text-xs font-semibold">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    {headers.map((header, i) => (
                      <th key={i} className={`px-2 py-3 text-center border border-[#222528] ${i === 0 ? "sticky left-0 z-10 bg-black" : ""}`}>
                        {header === "Day of week"
                          ? "Day" : header.startsWith("P") ? header.substring(0, 8) : "Break"}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {timetable.slice(1).map((row, r) => (
                    <tr key={r} className={r % 2 === 0 ? "bg-[#0d0d0d]" : "bg-[#111111]"}>
                      {row.map((cell, c) => (
                        <td key={c} className={`px-3 py-3 border border-[#222528] ${c === 0 ? "sticky left-0 z-10 " + (r % 2 === 0 ? "bg-[#0d0d0d]" : "bg-[#111111]") : ""} ${cell == today ? "text-green-300" : ""}`}>
                          {cell || "-"}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <h2 className="text-xl font-bold mt-8 mb-3">Today's Schedule</h2>

          <div className="border border-[#222528] rounded overflow-hidden text-xs font-semibold mb-8">
            {todayData.length > 0 ? (
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="px-3 py-3 text-left border border-[#222528]">Period · Timing</th>
                    <th className="px-3 py-3 text-left border border-[#222528]">Subject Code</th>
                  </tr>
                </thead>
                <tbody>
                  {todayRow &&
                    todayRow.slice(1).map((cell, index) => {
                      if (!cell || cell === "-" || cell === "") return null;
                      const header = headers[index + 1] ?? "";
                      const times = header.match(/\d{2}:\d{2}\s*[AP]M/g) ?? [];
                      const periodLabel = header.match(/Period\s*\d+/)?.[0] ?? "Break";
                      const timing = times.length === 2 ? `${times[0]} - ${times[1]}` : "";
                      return (
                        <tr key={index} className={index % 2 === 0 ? "bg-[#0d0d0d]" : "bg-[#111111]"}>
                          <td className="px-3 py-3 border border-[#222528] text-slate-200 font-bold">
                            {periodLabel.substring(0, 8)}
                            {timing && <span className="text-slate-400 font-semibold"> · {timing}</span>}
                          </td>
                          <td className="px-3 py-3 border border-[#222528] text-green-300 font-extrabold">
                            {cell}
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            ) : (
              <p className="text-xs p-4">No classes scheduled for today.</p>
            )}
          </div>
        </div>
                <div className='bg-[#222528] lg:w-[0.5px] lg:h-[800px]'></div>


        <div>
          <h2 className="text-xl font-bold mb-3">Academic Faculty</h2>
          <div className="border border-[#222528] rounded overflow-hidden text-xs font-semibold mb-8">
            {subjectAllocation && subjectAllocation.length > 1 ? (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr>
                      {["Code", "Subject", "Faculty"].map((col) => (
                        <th key={col} className="px-3 py-3 text-center border border-[#222528]">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {subjectAllocation.slice(1).map((row, i) => {
                      const [code, subject, faculty] = row;
                      return (
                        <tr key={i} className={i % 2 === 0 ? "bg-[#0d0d0d]" : "bg-[#111111]"}>
                          <td className="px-3 py-3 border border-[#222528] text-center text-green-300 font-extrabold">
                            {code}
                          </td>
                          <td className="px-3 py-3 border border-[#222528] text-slate-300 font-semibold">
                            {subject}
                          </td>
                          <td className="px-3 py-3 border border-[#222528] text-slate-300 font-semibold">
                            {faculty || "—"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs p-4">No subject allocation data.</p>
            )}
          </div>
        </div>

      </div>

    </section>
  );
};

export default TimeTable;