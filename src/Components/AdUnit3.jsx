import React, { useEffect, useRef } from 'react';

export default function AdUnit3() {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    window.atOptions = {
      key: 'd8aa4a188537e524805e1392bd2b736b',
      format: 'iframe',
      height: 60,
      width: 468,
      params: {}
    };

    const script = document.createElement('script');
    script.src = 'https://www.highperformanceformat.com/d8aa4a188537e524805e1392bd2b736b/invoke.js';
    script.async = true;

    containerRef.current.appendChild(script);

    return () => {
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
      delete window.atOptions;
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{ width: '400px', height: '60px' }}
      className="my-4 mx-auto"
    />
  );
}
