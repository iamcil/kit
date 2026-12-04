import React, { useCallback, useEffect, useState } from "react";
import {
  getStoredTheme,
  getStoredZoom,
  setStoredTheme,
  setStoredZoom,
  type ThemeMode,
} from "./lib/storage";
import { AppShell } from "./components/AppShell";

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => getStoredTheme());
  const [zoom, setZoom] = useState<number>(() => getStoredZoom());

  const handleThemeChange = useCallback((next: ThemeMode) => {
    setTheme(next);
    setStoredTheme(next);
  }, []);

  const handleZoomChange = useCallback((next: number) => {
    const clamped = Math.min(1.8, Math.max(0.7, Number(next.toFixed(2))));
    setZoom(clamped);
    setStoredZoom(clamped);
  }, []);

  useEffect(() => {
    setStoredTheme(theme);
  }, [theme]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      if (e.key === "=" || e.key === "+") {
        e.preventDefault();
        handleZoomChange(zoom + 0.1);
      } else if (e.key === "-") {
        e.preventDefault();
        handleZoomChange(zoom - 0.1);
      } else if (e.key === "0") {
        e.preventDefault();
        handleZoomChange(1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [zoom, handleZoomChange]);

  return (
    <div className="h-screen w-screen overflow-hidden bg-canvas">
      <div
        style={{
          transform: `scale(${zoom})`,
          transformOrigin: "top left",
          width: `${100 / zoom}%`,
          height: `${100 / zoom}%`,
        }}
      >
        <AppShell
          theme={theme}
          onChangeTheme={handleThemeChange}
          zoom={zoom}
          onChangeZoom={handleZoomChange}
        />
      </div>
    </div>
  );
}
