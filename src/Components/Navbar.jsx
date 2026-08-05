import React from 'react'
import { FaHome } from "react-icons/fa";
import { FaTable } from "react-icons/fa";
import { FaCloud } from "react-icons/fa";
import { IoBookSharp } from "react-icons/io5";
import { IoGameController } from "react-icons/io5";
import { ImBooks } from "react-icons/im";
import { useNavigate } from 'react-router-dom';

const navBtn =
  'flex flex-col items-center justify-center gap-0.5 max-lg:h-full max-lg:flex-1 lg:flex-none lg:w-full lg:py-2 lg:px-0.5 lg:text-[10px]'

const Navbar = () => {
  const navigate = useNavigate();
  return (
    <nav
      className='bg-black fixed z-30 text-slate-200 text-2xs font-bold
        max-lg:bottom-0 max-lg:left-0 max-lg:right-0 max-lg:z-50 max-lg:h-15 max-lg:w-full max-lg:flex max-lg:flex-row max-lg:justify-between max-lg:items-center
        lg:top-15 lg:left-0 lg:bottom-0 lg:w-20 lg:flex lg:flex-col lg:justify-start lg:items-stretch lg:border-r lg:border-[#222528] lg:py-2 lg:overflow-y-auto'
    >
      <button type="button" className={navBtn} onClick={() => navigate('/home')}>
        <FaHome size={20} className='text-[#03ff81]' />
        <p className='text-slate-200'>Attendance</p>
      </button>
      <button type="button" className={navBtn} onClick={() => navigate('/timetable')}>
        <FaTable size={20} className='text-[#03ff81]' />
        <p className='text-slate-200'>TimeTable</p>
      </button>
      <button type="button" className={navBtn} onClick={() => navigate('/register')}>
        <FaCloud size={20} className='text-[#03ff81]' />
        <p className='text-slate-200'>Register</p>
      </button>
      <button type="button" className={navBtn} onClick={() => navigate('/material')}>
        <IoBookSharp size={20} className='text-[#03ff81]' />
        <p className='text-slate-200'>Material</p>
      </button>
      <button type="button" className={navBtn} onClick={() => navigate('/fees_and_marks')}>
        <ImBooks size={20} className='text-[#03ff81]' />
        <p className='text-slate-200 text-nowrap'>Fees & Marks</p>
      </button>
      <button type="button" className={navBtn} onClick={() => navigate('/game')}>
        <IoGameController size={20} className='text-[#03ff81]' />
        <p className='text-slate-200'>Game</p>
      </button>
    </nav>
  )
}
export default Navbar
