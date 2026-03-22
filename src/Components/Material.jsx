import React from 'react'
import { useNavigate } from 'react-router-dom';
import Add from './Add';
import Search from './Search';

const Material = () => {
  const navigate = useNavigate();
  const arr = ["CSE", "ECE", "EEE", "MECH", "CIVL", "IT", "AIDS", "CS-AI", "CS-D", "CS-C", "ECM"].sort();
  return (
    <section className=" bg-black min-h-screen">
      <Search/>
     
      <Add/>

      <div className='flex justify-evenly items-center gap-5 flex-wrap bg-black pb-25'>
        {
          arr.map((item, index) => {
            return (
              <div
                onClick={() => navigate(`/material/${item}`)}
                key={index} className='text-white bg-[#111111] border border-[#222528] text-2xl font-extrabold  w-41 h-20 flex items-center justify-center rounded-lg'>
                {item}
              </div>
            )
          })
        }
      </div>
    </section>
  )
}

export default Material
