import React, { useEffect, useRef } from 'react';

export default function AdUnit4() {
  const containerRef = useRef(null);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current || !containerRef.current) return;
    initialized.current = true;

    const s = document.createElement("script");
    s.src = "//rapid-university.com/b_XbVBs.dsGQlR0XYsWNc-/Teymc9Uu/Z/UVlzkpPxT/Yl4_MqToEo3NONTRcNtANqjsg/x/MhTEgewXMJQE";
    s.async = true;
    s.referrerPolicy = "no-referrer-when-downgrade";
    containerRef.current.appendChild(s);
  }, []);

  return <div ref={containerRef} className="w-full my-4"/>;
}
