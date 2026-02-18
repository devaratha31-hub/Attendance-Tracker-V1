import React, { useEffect, useRef } from 'react';

export default function AdUnit2() {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const timer = setTimeout(() => {
      window.atOptions = {
        key: '49bb7ba6b6c4896e969660a651480a90',
        format: 'iframe',
        height: 50,
        width: 320,
        params: {}
      };
      const script = document.createElement('script');
      script.src = 'https://www.highperformanceformat.com/49bb7ba6b6c4896e969660a651480a90/invoke.js';
      script.async = true;
      containerRef.current?.appendChild(script);
    }, 500);

    return () => {
      clearTimeout(timer);
      if (containerRef.current) containerRef.current.innerHTML = '';
      delete window.atOptions;
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{ width: '320px', height: '50px' }}
      className="my-4 mx-auto"
    />
  );
}
