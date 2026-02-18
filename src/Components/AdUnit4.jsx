import React, { useEffect, useRef } from 'react';

export default function AdUnit3() {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    window.atOptions = {
      key: '7aa75e7f81acf968a8b7566c45d376d6',
      format: 'iframe',
      height: 250,
      width: 300,
      params: {}
    };

    const script = document.createElement('script');
    script.src = 'https://www.highperformanceformat.com/7aa75e7f81acf968a8b7566c45d376d6/invoke.js';
    script.async = true;
    containerRef.current.appendChild(script);

    return () => {
      if (containerRef.current) containerRef.current.innerHTML = '';
      delete window.atOptions;
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{ width: '300px', height: '250px' }}
      className="my-4 mx-auto"
    />
  );
}
