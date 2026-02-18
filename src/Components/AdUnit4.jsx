import React, { useEffect, useRef } from 'react';

export default function AdUnit4() {
  const containerRef = useRef(null);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current || !containerRef.current) return;
    initialized.current = true;

    const s = document.createElement("script");
    s.src = "//rapid-university.com/bvXDV/sqd.Gvlb0fYPWbcb/yetml9Iu/ZcUKl/kGPvTeYU4DMST/E/4yNJziM-tCNCjXgkx/MuTrg/3WNFwL";
    s.async = true;
    s.referrerPolicy = "no-referrer-when-downgrade";
    containerRef.current.appendChild(s);
  }, []);

  return <div ref={containerRef} />;
}
