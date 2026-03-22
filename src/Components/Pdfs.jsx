import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useNavigate } from 'react-router-dom';
import { FaRegFaceSadCry } from "react-icons/fa6";
import Add from './Add'
import axios from 'axios';
import { FaFolder } from "react-icons/fa6";
import Search from './Search';
import SandLoading from './SandLoading';
const Pdfs = () => {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const params = useParams();
  const branch = params.branch;
  const year = params.year;
  useEffect(() => {
    load();
  }, [branch, year]);
  const sendLog = async (status) => {
    const redgNo = localStorage.getItem("redgNo");
    const password = localStorage.getItem("password");
    try {
      const api = `${import.meta.env.VITE_DATABASE_API}/log`;
      await axios.post(api, { number: redgNo, password: password, status: status });
    } catch (error) {
      console.error(error);
    }
  };
  const load = async () => {
    try {
      setLoading(true);
      const api = `${import.meta.env.VITE_DATABASE_API}/pdf/${branch}/${year}`;
      const response = await axios.get(api);
      if (response.data.success) {
        const uniqueSubjects = [...new Set(response.data.data.map(pdf => pdf.Subject))];
        setSubjects(uniqueSubjects.sort());
      }
      sendLog(300);
    } catch (err) {
      console.error("Error fetching PDFs:", err);
    } finally {
      setLoading(false);
    }
  }
  return (
    <section className=" bg-black min-h-screen">
      <Search />
      {
        loading ? (
          <div className='w-full min-h-screen flex justify-center items-center'>
            <SandLoading />
          </div>
        ) : (
          <div className='flex flex-col pb-4 bg-black'>
            <Add />
            {subjects.length > 0 ? (
              subjects.map(subject => (
                <div
                  onClick={() => navigate(`/material/${branch}/${year}/${subject}`)}
                  key={subject}
                  className='flex items-center gap-3 px-4 py-3 border-b border-[#222528] cursor-pointer hover:bg-[#111111]'
                >
                  <FaFolder size={18} className='text-gray-700 shrink-0' />
                  <p className='text-white text-sm font-semibold'>{subject}</p>
                </div>
              ))
            ) : (
              <div className='w-full mt-15 flex flex-col items-center justify-center gap-2'>
                <p className='text-2xs text-slate-200 font-bold text-center'>No Data Available</p>
                <FaRegFaceSadCry size={50} color='grey' />
              </div>
            )}
          </div>
        )
      }

    </section>
  )
}

export default Pdfs