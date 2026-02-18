import React, { useEffect, useRef } from 'react';

export default function AdUnit4() {
  const containerRef = useRef(null);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current || !containerRef.current) return;
    initialized.current = true;

    const s = document.createElement("script");
    s.src = "//rapid-university.com/b.XTVesadlGulo0UYaWkcw/Fe-mu9-uLZAUqlskUPgTJYg4/MgTGEK4/Mzjck/tGNKjygbxOMJTTgBz/MzwR";
    s.async = true;
    s.referrerPolicy = "no-referrer-when-downgrade";
    containerRef.current.appendChild(s);
  }, []);

  return <div ref={containerRef} />;
}
