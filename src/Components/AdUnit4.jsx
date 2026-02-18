import React, { useEffect, useRef } from 'react';

export default function AdUnit4() {
  const containerRef = useRef(null);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current || !containerRef.current) return;
    initialized.current = true;

    const s = document.createElement("script");
    s.src = "//rapid-university.com/bXXzV.s/daGdln0/YjW/cz/oeemT9rugZAU_lok/PTTjYT4fMhTWEV4nN-TBcItxN/jqgqxhMfTqg/2/M/Ql";
    s.async = true;
    s.referrerPolicy = "no-referrer-when-downgrade";
    containerRef.current.appendChild(s);
  }, []);

  return <div ref={containerRef} />;
}
