"use client";

import type { MouseEvent } from "react";

export default function Theme() {
  const flip = (event: MouseEvent<HTMLButtonElement>) => {
    const root = document.documentElement;
    const toggle = () => {
      const next = root.dataset.theme === "light" ? "dark" : "light";
      root.dataset.theme = next;
      try {
        localStorage.setItem("theme", next);
      } catch {
        // Theme still works for this session when storage is unavailable.
      }
    };

    root.style.setProperty("--x", `${event.clientX}px`);
    root.style.setProperty("--y", `${event.clientY}px`);

    if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      toggle();
    } else {
      document.startViewTransition(toggle);
    }
  };

  return (
    <button className="theme" onClick={flip} aria-label="Switch light or dark theme" type="button">
      ◐
    </button>
  );
}
