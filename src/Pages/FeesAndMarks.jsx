import React, { useEffect, useState } from 'react'
import { FaRegFaceSadCry } from "react-icons/fa6";
import axios from 'axios';

const SubjectWiseComponent = () => {
  const [loading, setLoading] = useState(false);
  const [feeDetails, setFeeDetails] = useState(() => {
    const cached = localStorage.getItem("fee_details");
    return cached ? JSON.parse(cached) : null;
  });
  const [performancePast, setPerformancePast] = useState(() => {
    const cached = localStorage.getItem("performance_past");
    return cached ? JSON.parse(cached) : null;
  });
  const [server, setServer] = useState(2);
  const redgNo = localStorage.getItem("redgNo");
  const password = localStorage.getItem("password");
  const code = (localStorage.getItem("code") || "VIIT").toLowerCase();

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
  const fetchDetails = async () => {
    try {
      setLoading(true);

      const temp = await fetchServer();
      const api =
        Number(temp) === 1
          ? `${import.meta.env.VITE_VERCEL_URL}/details`
          : `${import.meta.env.VITE_RENDER_URL}/details`;

      const response = await axios.get(api, {
        params: {
          student_id: redgNo,
          password: password,
          code: code,
        },
      });
      const fee = response.data.fee_details || null;
      const perf = response.data.performance_past || null;
      setFeeDetails(fee);
      setPerformancePast(perf);
      if (fee) localStorage.setItem("fee_details", JSON.stringify(fee));
      if (perf) localStorage.setItem("performance_past", JSON.stringify(perf));
    } catch (err) {
      console.error("Details fetch failed", err);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    if (!feeDetails && !performancePast) {
      fetchDetails();
    }
  }, []);

  const hasData = feeDetails || performancePast;

  const renderFeeTable = () => {
    if (!feeDetails?.fee_items) return null;

    const isValid = (val) => val !== "" && val !== null && val !== undefined;
    const fmt = (val) => Number(val || 0).toLocaleString("en-IN");

    const rows = [];
    let itemIdx = 0;

    Object.entries(feeDetails.fee_items).forEach(([year, items]) => {
      rows.push(
        <tr key={`yr-${year}`}>
          <td
            colSpan={11}
            className="text-green-300 font-semibold text-xs px-3 py-2 border border-[#222528] uppercase"
          >
            {year}
          </td>
        </tr>
      );

      items.forEach((item) => {
        const payments = Array.isArray(item.payments) ? item.payments : [];
        const display =
          payments.length > 0
            ? payments
            : [{ paid: null, rec_no: null, rec_date: null }];
        const rowSpan = display.length;
        const totalPaid = payments.reduce((s, p) => s + Number(p?.paid || 0), 0);
        const due = Number(item.payable || 0) - totalPaid;
        const rowBg = itemIdx % 2 === 0 ? "bg-[#0d0d0d]" : "bg-[#111111]";
        itemIdx++;

        display.forEach((pay, pi) => {
          rows.push(
            <tr key={`${item.sl_no}-${pi}`} className={rowBg}>
              {pi === 0 && (
                <>
                  <td rowSpan={rowSpan} className="border border-[#222528] px-3 py-2 text-xs text-slate-300 align-middle">{item.sl_no}</td>
                  <td rowSpan={rowSpan} className="border border-[#222528] px-3 py-2 text-xs text-slate-300 align-middle whitespace-nowrap">{item.fee_name}</td>
                  <td rowSpan={rowSpan} className="border border-[#222528] px-3 py-2 text-xs text-slate-300 text-right align-middle whitespace-nowrap">{fmt(item.fee_amount)}</td>
                  <td rowSpan={rowSpan} className="border border-[#222528] px-3 py-2 text-xs text-slate-300 text-right align-middle">{fmt(item.concession)}</td>
                  <td rowSpan={rowSpan} className="border border-[#222528] px-3 py-2 text-xs text-slate-300 text-right align-middle whitespace-nowrap">{fmt(item.payable)}</td>
                </>
              )}
              <td className="border border-[#222528] px-3 py-2 text-xs text-right text-green-300 font-extrabold whitespace-nowrap">{isValid(pay?.paid) ? fmt(pay.paid) : "—"}</td>
              <td className="border border-[#222528] px-3 py-2 text-xs text-slate-500 whitespace-nowrap">{isValid(pay?.rec_no) ? pay.rec_no : "—"}</td>
              <td className="border border-[#222528] px-3 py-2 text-xs text-slate-500 whitespace-nowrap">{isValid(pay?.rec_date) ? pay.rec_date : "—"}</td>
              {pi === 0 && (
                <>
                  <td rowSpan={rowSpan} className={`border border-[#222528] px-3 py-2 text-xs text-right align-middle font-extrabold ${due > 0 ? "text-red-300" : "text-white"}`}>{due > 0 ? fmt(due) : "0"}</td>
                  <td rowSpan={rowSpan} className="border border-[#222528] px-3 py-2 text-xs text-right align-middle text-slate-400">—</td>
                  <td rowSpan={rowSpan} className="border border-[#222528] px-3 py-2 text-xs text-right align-middle text-slate-400">—</td>
                </>
              )}
            </tr>
          );
        });
      });

      const yt = feeDetails.year_totals?.[year];
      if (yt) {
        rows.push(
          <tr key={`yt-${year}`} className="bg-[#0d0d0d]">
            <td colSpan={4} className="border border-[#222528] px-3 py-2 text-xs font-semibold text-green-300 text-right uppercase">{year} totals</td>
            <td className="border border-[#222528] px-3 py-2 text-xs text-right font-semibold text-slate-300">{fmt(yt.payable)}</td>
            <td className="border border-[#222528] px-3 py-2 text-xs text-right font-semibold text-green-300">{fmt(yt.paid)}</td>
            <td colSpan={2} className="border border-[#222528]" />
            <td className={`border border-[#222528] px-3 py-2 text-xs text-right font-extrabold ${yt.due > 0 ? "text-red-300" : "text-white"} `}>{Number(yt.due) > 0 ? fmt(yt.due) : "0"}</td>
            <td className="border border-[#222528] px-3 py-2 text-xs text-right text-slate-400">{fmt(yt.excess_paid)}</td>
            <td className="border border-[#222528] px-3 py-2 text-xs text-right text-slate-400">{fmt(yt.refund)}</td>
          </tr>
        );
      }
    });

    const gt = feeDetails.grand_total;
    if (gt) {
      rows.push(
        <tr key="grand-total" className="bg-[#111111]">
          <td colSpan={2} className="border border-[#222528] px-3 py-2 text-xs font-bold text-white text-right uppercase">Grand total</td>
          <td className="border border-[#222528] px-3 py-2 text-xs text-right font-bold text-white">{fmt(gt.fee_amount)}</td>
          <td className="border border-[#222528] px-3 py-2 text-xs text-right font-bold text-white">{fmt(gt.concession)}</td>
          <td className="border border-[#222528] px-3 py-2 text-xs text-right font-bold text-white">{fmt(gt.payable)}</td>
          <td className="border border-[#222528] px-3 py-2 text-xs text-right font-bold text-green-300">{fmt(gt.paid)}</td>
          <td colSpan={2} className="border border-[#222528]" />
          <td className="border border-[#222528] px-3 py-2 text-xs text-right font-extrabold text-red-300">{Number(gt.due) > 0 ? fmt(gt.due) : "0"}</td>
          <td className="border border-[#222528] px-3 py-2 text-xs text-right font-bold text-white">{fmt(gt.excess_paid)}</td>
          <td className="border border-[#222528] px-3 py-2 text-xs text-right font-bold text-white">{fmt(gt.refund)}</td>
        </tr>
      );

      if (feeDetails.balance_in_words) {
        rows.push(
          <tr key="balance" className="bg-[#0d0d0d]">
            <td className="border border-[#222528] px-3 py-2 text-xs text-slate-400">Balance</td>
            <td colSpan={10} className="border border-[#222528] px-3 py-2 text-xs text-white font-semibold text-right">{feeDetails.balance_in_words}</td>
          </tr>
        );
      }
    }

    return (
      <div className="overflow-x-auto rounded border border-[#222528]">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="bg-[#0d0d0d]">
              {["#", "Fee", "Fee Amount", "Concession", "Payable", "Paid", "Rec. No", "Rec. Date", "Due", "Excess Paid", "Refund"].map((h) => (
                <th key={h} className="border border-[#222528] px-3 py-2 text-left font-semibold text-slate-400 whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>{rows}</tbody>
        </table>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="bg-black min-h-screen pt-8 p-4 gap-4 flex flex-col items-center">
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
    );
  }

  return (
    <section className="flex flex-col bg-black min-h-screen text-slate-200 pb-20">
      <div className="mt-2 p-4">
        {!hasData ? (
          <div className="mt-20 flex flex-col items-center gap-6">
            <p className="text-xs font-bold">No Data Available</p>
            <FaRegFaceSadCry size={80} color="grey" />
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-8 lg:items-start">

            {feeDetails && (
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold">Fee Details</h2>
                  <button
                    onClick={fetchDetails}
                    className="text-xs border border-[#222528] px-3 py-1 rounded text-slate-400 hover:text-white"
                  >
                    Refresh
                  </button>
                </div>
                {renderFeeTable()}
              </div>
            )}
        <div className='bg-[#222528] lg:w-[0.5px] lg:h-[800px]'></div>

            {performancePast && (
              <div>
                <h2 className="text-xl font-bold mb-4">Academic Marks</h2>

                <div className="border border-[#222528] rounded p-4 mb-6 flex flex-wrap gap-4 text-xs font-bold justify-center">
                  <span className="text-slate-400">CGPA: <span className="text-white">{performancePast.cgpa}</span></span>
                  <span className="text-slate-400">Percentage: <span className="text-white">{performancePast.percentage !== 'NA' ? `${performancePast.percentage}%` : 'NA'}</span></span>
                </div>

                {performancePast.semesters?.map((sem, idx) => (
                  <div key={idx} className="mb-6">
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="text-sm font-bold ">{sem.semester}</h3>
                      <span className="text-xs font-bold text-white">SGPA: {sem.sgpa || 'NA'} &nbsp;|&nbsp; Credits: {sem.credits || 'NA'}</span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-xs font-semibold">
                        <thead>
                          <tr className="bg-black">
                            <th className="border border-[#222528] px-3 py-2 text-left">Subject</th>
                            <th className="border border-[#222528] px-3 py-2 text-center">Grade</th>
                            <th className="border border-[#222528] px-3 py-2 text-center">Credits</th>
                          </tr>
                        </thead>
                        <tbody>
                          {Object.entries(sem.subjects).map(([subj, val], sIdx) => (
                            <tr key={sIdx} className={sIdx % 2 === 0 ? "bg-[#0d0d0d]" : "bg-[#111111]"}>
                              <td className="border border-[#222528] px-3 py-2 text-green-300 font-bold">{subj}</td>
                              <td className={`border border-[#222528] px-3 py-2 text-center font-bold ${val.grade === 'F' ? 'text-red-300' : 'text-slate-200'}`}>{val.grade}</td>
                              <td className="border border-[#222528] px-3 py-2 text-center">{val.credits || '-'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}

                {performancePast.semesters?.length === 0 && (
                  <p className="text-xs text-center text-slate-400">No past performance data available.</p>
                )}
              </div>
            )}

          </div>
        )}
      </div>
    </section>
  );
};

export default SubjectWiseComponent;