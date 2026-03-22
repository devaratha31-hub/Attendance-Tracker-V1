import { useEffect, useState } from "react";
import React from "react";
const AttendanceStreakCalculator = ({ response }) => {
  const [stats, setStats] = useState({
    max_p_streak_count: 0,
    max_a_streak_count: 0,
  });

  useEffect(() => {
    if (!response?.attendance_table) return;

    const { headers, rows } = response.attendance_table;

    const subjectIdx = headers.indexOf("Subject");
    const attedHeldIdx = headers.indexOf("Atted/Held");
    if (subjectIdx === -1 || attedHeldIdx === -1) return;

    const days = attedHeldIdx - subjectIdx - 1;
    const subjectRows = rows.filter(
      (row) => row[1] && row[1] !== "WT.R"
    );

    let curP = 0;
    let curA = 0;
    let maxP = 0;
    let maxA = 0;

    for (let d = 0; d < days; d++) {
      const col = subjectIdx + 1 + d;

      let pCount = 0;
      let aCount = 0;

      subjectRows.forEach((row) => {
        const cell = row[col] || "";
        for (const ch of cell) {
          if (ch === "A") aCount++;
          else if (ch === "P") pCount++;
        }
      });

      if (aCount > 0) {
        curA += aCount;
        maxA = Math.max(maxA, curA);
      }
      else curA = 0;

      if (aCount === 0) {
        curP += pCount;
        maxP = Math.max(maxP, curP);
      } 
      else curP = 0;
    }

    setStats({
      max_p_streak_count: maxP,
      max_a_streak_count: maxA,
    });
  }, [response]);

  return (
    <div className="flex flex-col justify-start items-start text-2xs text-gray-500">
        <p className="text-center font-semibold">Present Streak : <span className="text-white p-1 rounded-md font-semibold">{stats.max_p_streak_count}  periods 🔥</span></p>
        <p className="text-center font-semibold">Absent Streak : <span className="text-white p-1 rounded-md font-semibold">{stats.max_a_streak_count}  periods 🔥</span></p>
    </div>
  );
};

export default AttendanceStreakCalculator;
