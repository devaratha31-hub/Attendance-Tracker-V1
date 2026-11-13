import React, { useState } from 'react'

// Edit NOTICE_ID whenever the message changes so users who dismissed the old one see the new one.
const NOTICE_ID = 'hosting-limit-2026-11'
const MESSAGE =
  'Notice: our free hosting limit has been reached, so the site may be slow or temporarily unavailable. ' +
  'We are working on moving to a new host. Thanks for your patience!'

const NoticeBanner = () => {
  const [open, setOpen] = useState(() => {
    try { return localStorage.getItem(NOTICE_ID) !== 'dismissed' } catch { return true }
  })
  if (!open) return null

  const close = () => {
    try { localStorage.setItem(NOTICE_ID, 'dismissed') } catch { /* ignore */ }
    setOpen(false)
  }

  return (
    <div className='fixed top-0 inset-x-0 z-[100] bg-yellow-400 text-black text-xs sm:text-sm font-bold px-3 py-2 flex items-start gap-3'>
      <p className='flex-1'>{MESSAGE}</p>
      <button type='button' onClick={close} aria-label='Dismiss notice' className='cursor-pointer text-base leading-none px-1'>✕</button>
    </div>
  )
}

export default NoticeBanner
