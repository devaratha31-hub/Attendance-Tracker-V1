import React, { useState } from 'react'
import { FaFilePdf } from "react-icons/fa";
import Form from './Form';
const Add = ({branch}) => {
  const [show, setShow] = useState(false);
  return (
    <>
      <div className=' w-full h-fit py-2 px-4 flex justify-end'>
      
        <button className='bg-white flex py-1 my-2 px-4 justify-evenly items-center gap-1 rounded' onClick={() => setShow(!show)}>
          <p className='font-extrabold text-sm'>Add</p>
          <FaFilePdf className='text-red-400' />
        </button>
      </div>
      {
        show && <Form close={() => setShow(false)} />
      }
    </>
  )
}

export default Add