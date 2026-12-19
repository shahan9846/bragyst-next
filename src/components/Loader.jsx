"use client";

import { useEffect, useState } from "react";

export default function Loader() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const root = document.documentElement;
    const seen = root.classList.contains("intro-seen");
    try {
      sessionStorage.setItem("bragyst-intro", "1");
    } catch {}
    const timer = setTimeout(() => setVisible(false), seen ? 700 : 2300);
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div className="loader" aria-hidden="true">
      <div className="loader__logo">
        <span className="loader__word">
          <i style={{ "--a": 6, "--w": 102, "--i": 0 }} />
          <i style={{ "--a": 118, "--w": 55, "--i": 1 }} />
          <i style={{ "--a": 183, "--w": 102, "--i": 2 }} />
          <i style={{ "--a": 296, "--w": 104, "--i": 3 }} />
          <i style={{ "--a": 411, "--w": 103, "--i": 4 }} />
          <i style={{ "--a": 523, "--w": 102, "--i": 5 }} />
          <i style={{ "--a": 633, "--w": 41, "--i": 6 }} />
        </span>
        <span className="loader__fav">
          <img src="/assets/icons/favicon.png" alt="" width={67} height={66} />
        </span>
      </div>
    </div>
  );
}

