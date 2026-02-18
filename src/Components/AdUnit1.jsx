import React, { useEffect, useRef } from 'react';

export default function AdUnit1() {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const script = document.createElement('script');
    script.src = 'https://pl28738821.effectivegatecpm.com/5ce8d8822bdb964efa61b8e6dd635c40/invoke.js';
    script.async = true;
    script.setAttribute('data-cfasync', 'false');

    containerRef.current.appendChild(script);

    return () => {
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      id="container-5ce8d8822bdb964efa61b8e6dd635c40"
      className="w-full my-4"
    />
  );
}
