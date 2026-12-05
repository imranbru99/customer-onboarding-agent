"use client";

import { useEffect } from "react";

export function ApplyTheme({ theme }: { theme: string }) {
  useEffect(() => {
    const dark =
      theme === "dark" ||
      (theme !== "light" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem("fm-theme", theme);
    } catch {
      /* ignore private mode */
    }
  }, [theme]);
  return null;
}

export function ThemeBoot() {
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `(function(){try{var t=localStorage.getItem("fm-theme");var dark=t==="dark"||(t!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",dark);}catch(e){}})();`,
      }}
    />
  );
}
