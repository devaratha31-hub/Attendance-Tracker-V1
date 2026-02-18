import React, { useEffect, useRef } from "react";

export default function AdUnit4() {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const script = document.createElement("script");
    script.src =
      "//rapid-university.com/b.XTVesadlGulo0UYaWkcw/Fe-mu9-uLZAUqlskUPgTJYg4/MgTGEK4/Mzjck/tGNKjygbxOMJTTgBz/MzwR";
    script.async = true;
    script.referrerPolicy = "no-referrer-when-downgrade";

    containerRef.current.appendChild(script);

    return () => {
      if (containerRef.current) {
        containerRef.current.innerHTML = "";
      }
    };
  }, []); // ✅ important

  return <div ref={containerRef} />;
}
