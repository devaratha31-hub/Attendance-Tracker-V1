import React, { useEffect, useRef } from 'react';

export default function AdUnit4() {
  const containerRef = useRef(null);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current || !containerRef.current) return;
    initialized.current = true;

    const s = document.createElement("script");
    s.src = "//rapid-university.com/beXmV/s.ddGhlb0PY/WycR/_eGm/9KuOZAUKlckhP/TvYS4/M/TcE/3sOCTdcttfNSjZgMxrMOTwgHwMMMQw";
    s.async = true;
    s.referrerPolicy = "no-referrer-when-downgrade";
    containerRef.current.appendChild(s);
  }, []);

  return <div ref={containerRef} />;
}
