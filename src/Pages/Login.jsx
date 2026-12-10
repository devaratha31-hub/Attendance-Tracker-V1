import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import logo from '../assets/logo.png'
import { setState } from './Home';
import { MessageCircle, Search, X } from 'lucide-react';
import alert from '../assets/Alert.png'
import MovingPhotos from '../Components/MovingPhotos';
const Login = () => {

  const navigate = useNavigate();
  const [data, setData] = useState({
    redgNo: localStorage.getItem("redgNo") || "",
    password: localStorage.getItem("password") || "",
    code: (() => {
      const stored = localStorage.getItem("code") || "VIIT"
      return stored === "vpharma" ? "PHARMA" : stored
    })(),
  })
  const [show, setShow] = useState(false);
  const searchResults = [
    {
      title: 'attendance tracker viit',
      url: 'https://attendancetracker-six.vercel.app',
      heading: 'Attendance Tracker',
      description: 'Track student attendance instantly. View daily attendance, summaries, and reports with a fast, simple attendance tracking system.'
    },
    {
      title: 'attendancetracker.co.in',
      url: 'https://attendancetracker.co.in',
      heading: 'Attendance Tracker',
      description: 'Track student attendance instantly. View daily attendance, summaries, and reports with a fast, simple attendance tracking system.'
    }
  ];

  const handleWhatsAppShare = () => {
    const title = 'Attendance Tracker';
    const url = 'https://attendancetracker-six.vercel.app';
    const description = 'Track student attendance instantly with this simple tracking system!';

    const text = encodeURIComponent(`${title}\n\n${description}\n\n${url}`);

    // Check if mobile
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

    const whatsappUrl = isMobile
      ? `whatsapp://send?text=${text}`
      : `https://web.whatsapp.com/send?text=${text}`;

    window.open(whatsappUrl, '_blank');
  };

  const campusFromRegNo = (regNo) => {
    const u = regNo.toUpperCase()
    if (u.includes('L31')) return 'VIIT'
    if (u.includes('NM1')) return 'VIEW'
    if (u.includes('AC1')) return 'PHARMA'
    return null
  }

  const handleOnChange = (e) => {
    const { name, value } = e.target;
    setData((prev) => {
      const next = { ...prev, [name]: value }
      if (name === 'redgNo') {
        const campus = campusFromRegNo(value)
        if (campus) {
          const stored = campus === 'PHARMA' ? 'vpharma' : campus
          localStorage.setItem('code', stored)
          next.code = campus
        }
      }
      return next
    })
  }

  const selectCode = (campus) => {
    const stored = campus === "PHARMA" ? "vpharma" : campus
    localStorage.setItem("code", stored)
    setData((prev) => ({ ...prev, code: campus }))
  }

  const campusSelectedClass = (campus) => {
    if (campus === 'VIEW') return 'bg-pink-400 text-black border-pink-400'
    if (campus === 'PHARMA') return 'bg-blue-500 text-white border-blue-500'
    return 'bg-[#03ff81] text-black border-[#03ff81]'
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const redgNo = data.redgNo.trim()
    

    const password = data.password
    // Different student logging in without logging out: drop the previous
    // student's cached timetable so periods/timetable are fetched fresh.
    const previousRedgNo = (localStorage.getItem("redgNo") || "").toUpperCase()
    if (previousRedgNo && previousRedgNo !== redgNo.toUpperCase()) {
      localStorage.removeItem("timetable")
      localStorage.removeItem("subject_allocation")
      localStorage.removeItem("timetableOwner")
    }
    localStorage.setItem("redgNo", redgNo.toUpperCase())
    localStorage.setItem("password", password.trim())
    localStorage.setItem("code", data.code === "PHARMA" ? "vpharma" : data.code)
    setState(true)
    if (redgNo && password) {
      navigate("/home");
    }
  }

  return (
    <section className='bg-black min-h-screen text-slate-200 flex flex-col items-center'>

      <div className='flex mt-5.5 flex-col items-center justify-center'>
        <p className='font-bold text-3xl'>Attendance</p>
        <p className='font-bold text-4xl text-[#03ff81]'>Tracker</p>
      </div>

      <div className='flex justify-center items-center mt-4 mb-1'>

        <div className='border border-[#222528] rounded-md w-85'>
          <form action="" className='grid p-5 rounded-2xl gap-4' onSubmit={handleSubmit}>
            <div className='flex justify-center items-center gap-1'>
              <img src={logo} alt='logo' className='w-8 h-8 rounded-md' />
              <p className='font-bold'>Login</p>
            </div>

            <div className='flex flex-col gap-2'>
              <label htmlFor="RedgNo" className='font-semibold text-sm'>Registration Number</label>
              {
                show && (
                  <p className=' text-red-400 font-semibold text-2xs'>Invalid registration number</p>
                )
              }
              <input
                type='text'
                id='RedgNo'
                placeholder='22L31A05O8'
                className='bg-black border border-[#222528] text-center font-semibold rounded px-2 py-1 text-sm'
                onChange={handleOnChange}
                name="redgNo"
                value={data.redgNo}
              />
            </div>
            <div className='flex flex-col gap-2'>
              <label htmlFor="pass" className='font-semibold text-sm'>Password</label>
              <input
                type='text'
                id='pass'
                placeholder='26112007'
                className='border border-[#222528] bg-black text-center rounded font-semibold px-2 py-1 text-sm'
                onChange={handleOnChange}
                name='password'
                value={data.password}
              />
            </div>
            <div className='flex gap-2'>
              {['VIIT', 'VIEW', 'PHARMA'].map((campus) => (
                <button
                  key={campus}
                  type='button'
                  onClick={() => selectCode(campus)}
                  className={`flex-1 cursor-pointer rounded py-1.5 font-bold text-xs border ${
                    data.code === campus
                      ? campusSelectedClass(campus)
                      : 'bg-black text-slate-200 border-[#222528]'
                  }`}
                >
                  {campus}
                </button>
              ))}
            </div>
            <button className='bg-[#03ff81] text-black cursor-pointer rounded py-1.5 font-bold text-sm'>Submit</button>
            <div className=' text-gray-400 text-xs text-center'>Login once, use it forever</div>
          </form>
        </div>

      </div>

      {/* Moving photos animation in loop below login box */}
      

      <div>
        <p className='text-xs my-2 font-semibold text-left text-gray-400 w-full'>Download APK : </p>
        <div className='border border-[#222528]  rounded-md w-85 p-5'>
          <a href="/atapk.apk" className='flex justify-start items-center gap-2'>
            <img src={logo} alt='logo' className='w-5 h-5 rounded' />
            <p className='font-bold text-slate-200'>Attendance Tracker</p>
          </a>
        </div>
      </div>

      <Link to={'https://attendance-tracker-womens.vercel.app'}>
        <p className='text-xs mb-2 mt-6 font-semibold text-left text-gray-400 w-full'>VIEW campus website : </p>
        <div className='border border-[#222528]  rounded-md w-85 p-5'>
          <div className='flex justify-start items-center gap-1'>
            <img src={logo} alt='logo' className='w-5 h-5 rounded' />
            <p className='font-bold text-slate-200'>Attendance Tracker - VIEW</p>
          </div>
          <div className='font-semibold  text-gray-400 text-2xs'>Only for women's campus</div>
          <p className='font-bold  text-2xs text-blue-400 '>https://attendance-tracker-womens.vercel.app</p>
        </div>
      </Link>

      <div>
        <p className='text-xs mb-2 mt-6 font-semibold text-left text-gray-400 w-full'>Whatsapp Share : </p>
        <div className='border border-[#222528] flex justify-center items-center rounded-md w-85 p-5'>
          <button onClick={handleWhatsAppShare}
            className='flex justify-center items-center gap-2 bg-gray-900  cursor-pointer rounded py-1.5 w-full'
          >
            <MessageCircle size={20} />
            <span className='text-xs font-medium'>Share on WhatsApp</span>
          </button>
        </div>
      </div>

      <p className='font-extrabold text-lg mt-8'>Search on Google</p>

      <div className="w-full bg-black text-white rounded-4xl">
        <div className="px-2 py-4">
          <div className="flex items-center bg-gray-900 rounded-full px-2 py-2 mx-auto">
            <Search className="text-gray-400" size={16} />
            <span className="flex-1 text-white text-sm mx-2">attendance tracker viit</span>
          </div>
        </div>
        <div className="border-b border-gray-800"></div>
        <div className="px-2 py-3">
          {searchResults.map((result, index) => (
            <a key={index} href={result.url} target="_blank" rel="noopener noreferrer" className="block mb-4 hover:bg-gray-900 rounded p-2 transition-colors">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-7 h-6 rounded-full pl-1 flex items-center justify-center text-xs font-bold">
                  <img src={logo} className='rounded-full' alt="logo" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-gray-300 text-xs truncate">{result.title}</div>
                  <div className="text-gray-500 text-xs truncate">{result.url}</div>
                </div>
              </div>
              <div className="pl-8">
                <h2 className="text-blue-400 text-sm mb-1 hover:underline cursor-pointer">{result.heading}</h2>
                <p className="text-gray-400 text-xs leading-relaxed">{result.description}</p>
              </div>
            </a>
          ))}
        </div>

      </div>
      {/* nn */}

      <div className='flex-col justify-center items-center gap-0.5 mb-2'>
        <p className='text-center text-2xs font-semibold text-gray-500'>Developed by</p>
        <div className='flex justify-center items-center gap-1'>

        <img src={alert} alt='logo' className='w-5 h-5 rounded-md' />
        <p className='text-center text-2xs font-bold text-slate-300'>Guru Prathap</p>
        </div>
      </div>

    </section>
  )
}

export default Login
