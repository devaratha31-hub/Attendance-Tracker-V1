import React from 'react'
import { useNavigate, useParams } from 'react-router-dom';
import Add from './Add';
import Search from './Search';

const Year = () => {
  const navigate = useNavigate();
  const params = useParams();
  const branch = params.branch;
  
  const arr = ["1", "2", "3", "4"];
  return (
    <section className=" bg-black min-h-screen">
      <Search/>
      <Add/>
      <div className=' flex justify-evenly items-center gap-5 flex-wrap bg-black'>
        {
          arr.map((item, index) => {
            return (
              <div
              onClick={()=> navigate(`/material/${branch}/${item}`)}
              key={index} className='text-white bg-[#111111] border border-[#222528] text-2xl font-extrabold w-41 h-20 flex items-center justify-center rounded-lg'>
               YEAR {item} 
              </div>
            )
          })
        }
      </div>
    </section>
  )
}

export default Year
