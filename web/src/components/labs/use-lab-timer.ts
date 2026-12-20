"use client";

import { useEffect, useState, useCallback } from "react";

export function formatClock(totalSeconds: number) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return [h, m, sec].map((n) => String(n).padStart(2, "0")).join(":");
}

export function useLabTimer(initialSeconds = 31 * 60 + 8) {
  const [seconds, setSeconds] = useState(initialSeconds);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const toggle = useCallback(() => setRunning((r) => !r), []);
  const stop = useCallback(() => {
    setRunning(false);
    setSeconds(0);
  }, []);
  const start = useCallback(() => {
    setRunning(true);
  }, []);

  return {
    seconds,
    clock: formatClock(seconds),
    shortClock: formatClock(seconds).slice(0, 5),
    running,
    toggle,
    stop,
    start,
  };
}
