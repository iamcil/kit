import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Bell,
  BellOff,
  Flag,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
} from "lucide-react";
import { Button } from "../../components/ui/Button";
import { CopyButton } from "../../components/ui/CopyButton";
import { IconButton } from "../../components/ui/IconButton";
import { SelectDropdown } from "../../components/ui/SelectDropdown";

function playChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [587.33, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const start = ctx.currentTime + i * 0.14;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.14, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.6);
    });
    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1500);
  } catch {
    // Ignore audio errors if blocked by browser policy
  }
}

function formatTimerReadout(ms: number): string {
  if (ms > 0 && ms < 10_000) {
    const secs = Math.floor(ms / 1000);
    const tenths = Math.floor((ms % 1000) / 100);
    return `00:0${secs}.${tenths}`;
  }
  const totalSec = Math.ceil(ms / 1000);
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function fmtSw(ms: number): string {
  const mins = Math.floor(ms / 60000);
  const secs = Math.floor((ms % 60000) / 1000);
  const centis = Math.floor((ms % 1000) / 10);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(
    2,
    "0"
  )}.${String(centis).padStart(2, "0")}`;
}

interface LapEntry {
  lapNum: number;
  splitMs: number;
  totalMs: number;
}

export function TimeWorkspace() {
  /* Live minimal clock header */
  const [now, setNow] = useState(() => new Date());
  const [use24h, setUse24h] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const localZone = useMemo(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
    []
  );

  const liveTimeStr = new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: !use24h,
  }).format(now);

  const liveDateStr = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(now);

  /* Timer state */
  const [durationMs, setDurationMs] = useState(25 * 60 * 1000);
  const [remainingMs, setRemainingMs] = useState(25 * 60 * 1000);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerCompleted, setTimerCompleted] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [customMins, setCustomMins] = useState("");
  const timerEndRef = useRef<number | null>(null);

  useEffect(() => {
    if (!timerRunning) return;
    timerEndRef.current = Date.now() + remainingMs;
    let raf = 0;

    const tick = () => {
      if (timerEndRef.current === null) return;
      const left = Math.max(0, timerEndRef.current - Date.now());
      setRemainingMs(left);
      if (left === 0) {
        setTimerRunning(false);
        setTimerCompleted(true);
        timerEndRef.current = null;
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timerRunning]);

  useEffect(() => {
    if (timerCompleted && soundEnabled) {
      playChime();
    }
  }, [timerCompleted, soundEnabled]);

  const toggleTimer = useCallback(() => {
    if (timerRunning) {
      setTimerRunning(false);
      timerEndRef.current = null;
      return;
    }
    if (remainingMs === 0) {
      setRemainingMs(durationMs);
    }
    setTimerCompleted(false);
    setTimerRunning(true);
  }, [timerRunning, remainingMs, durationMs]);

  const resetTimer = useCallback(() => {
    setTimerRunning(false);
    setTimerCompleted(false);
    timerEndRef.current = null;
    setRemainingMs(durationMs);
  }, [durationMs]);

  const selectPreset = useCallback((mins: number) => {
    const next = Math.max(1000, mins * 60 * 1000);
    setTimerRunning(false);
    setTimerCompleted(false);
    timerEndRef.current = null;
    setDurationMs(next);
    setRemainingMs(next);
  }, []);

  const adjustTimer = useCallback(
    (deltaMs: number) => {
      const nextLeft = Math.max(5000, remainingMs + deltaMs);
      setRemainingMs(nextLeft);
      setDurationMs((d) => Math.max(d, nextLeft));
      setTimerCompleted(false);
      if (timerRunning) {
        timerEndRef.current = Date.now() + nextLeft;
      }
    },
    [remainingMs, timerRunning]
  );

  const applyCustomMinutes = (e: React.FormEvent) => {
    e.preventDefault();
    const mins = Number(customMins);
    if (!Number.isFinite(mins) || mins <= 0) return;
    selectPreset(Math.min(999, mins));
    setCustomMins("");
  };

  /* Stopwatch state */
  const [swRunning, setSwRunning] = useState(false);
  const [swElapsedMs, setSwElapsedMs] = useState(0);
  const [laps, setLaps] = useState<LapEntry[]>([]);
  const swStartRef = useRef<number>(0);

  useEffect(() => {
    if (!swRunning) return;
    swStartRef.current = performance.now() - swElapsedMs;
    let raf = 0;

    const loop = (t: number) => {
      setSwElapsedMs(t - swStartRef.current);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [swRunning]);

  const lastLapTotal = laps[0]?.totalMs ?? 0;
  const currentLapMs = Math.max(0, swElapsedMs - lastLapTotal);

  const recordLap = () => {
    const splitMs = Math.max(0, swElapsedMs - lastLapTotal);
    setLaps((prev) => [
      { lapNum: prev.length + 1, splitMs, totalMs: swElapsedMs },
      ...prev,
    ]);
  };

  const resetStopwatch = () => {
    setSwRunning(false);
    setSwElapsedMs(0);
    setLaps([]);
  };

  const fastestSplit = useMemo(() => {
    if (laps.length < 2) return null;
    return Math.min(...laps.map((l) => l.splitMs));
  }, [laps]);

  const slowestSplit = useMemo(() => {
    if (laps.length < 2) return null;
    return Math.max(...laps.map((l) => l.splitMs));
  }, [laps]);

  const lapsCopyText = useMemo(
    () =>
      laps
        .map(
          (l) =>
            `Lap ${l.lapNum}\tSplit ${fmtSw(l.splitMs)}\tTotal ${fmtSw(l.totalMs)}`
        )
        .join("\n"),
    [laps]
  );

  /* Timer Dial Geometry */
  const timerRadius = 90;
  const timerCirc = 2 * Math.PI * timerRadius;
  const timerProgress = durationMs > 0 ? remainingMs / durationMs : 0;
  const timerDashOffset = timerCirc * (1 - timerProgress);
  const tipAngle = timerProgress * 360 - 90;
  const tipX = 110 + timerRadius * Math.cos((tipAngle * Math.PI) / 180);
  const tipY = 110 + timerRadius * Math.sin((tipAngle * Math.PI) / 180);

  const etaStr = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: !use24h,
  }).format(
    new Date(
      timerRunning && timerEndRef.current
        ? timerEndRef.current
        : Date.now() + remainingMs
    )
  );

  /* Stopwatch Dial Geometry */
  const swRadius = 90;
  const swCirc = 2 * Math.PI * swRadius;
  const swSec = (swElapsedMs % 60000) / 1000;
  const swAngle = swSec * 6;
  const swDashOffset = swCirc * (1 - swSec / 60);

  return (
    <div className="space-y-6">
      {/* Quiet Live Local Clock Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-line-subtle">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="font-mono text-xl font-semibold text-ink-strong tabular-nums">
            {liveTimeStr}
          </span>
          <span className="text-xs text-ink-subtle">
            {liveDateStr} · {localZone}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setUse24h((v) => !v)}
          className="px-2.5 py-1 text-2xs font-mono text-ink-secondary hover:text-ink-strong bg-subtle border border-line rounded-md cursor-pointer transition-colors"
        >
          {use24h ? "24H" : "12H"}
        </button>
      </div>

      {/* Unified Timer & Stopwatch Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Timer Card */}
        <section className="p-6 rounded-2xl bg-subtle border border-line flex flex-col items-center space-y-5">
          <div className="w-full flex items-center justify-between">
            <h2 className="text-xs font-mono uppercase tracking-wider text-ink-subtle">
              Timer
            </h2>
            <IconButton
              variant="ghost"
              size="sm"
              onClick={() => setSoundEnabled((s) => !s)}
              title={soundEnabled ? "Mute chime" : "Enable chime"}
              aria-label="Toggle timer sound"
            >
              {soundEnabled ? (
                <Bell className="w-4 h-4" strokeWidth={1.75} />
              ) : (
                <BellOff className="w-4 h-4 text-ink-faint" strokeWidth={1.75} />
              )}
            </IconButton>
          </div>

          <div className="relative w-[220px] h-[220px] flex items-center justify-center">
            <svg
              width="220"
              height="220"
              viewBox="0 0 220 220"
              className="select-none"
              aria-hidden="true"
            >
              {Array.from({ length: 60 }, (_, i) => {
                const major = i % 5 === 0;
                return (
                  <line
                    key={i}
                    x1="110"
                    y1={major ? "6" : "8.5"}
                    x2="110"
                    y2={major ? "12" : "11"}
                    transform={`rotate(${i * 6} 110 110)`}
                    className={major ? "stroke-ink-dim" : "stroke-line"}
                    strokeWidth={major ? "1.4" : "0.9"}
                    strokeLinecap="round"
                  />
                );
              })}

              <circle
                cx="110"
                cy="110"
                r={timerRadius}
                fill="none"
                className="stroke-line"
                strokeWidth="4.5"
              />

              <circle
                cx="110"
                cy="110"
                r={timerRadius}
                fill="none"
                className="stroke-ink-strong"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeDasharray={timerCirc}
                strokeDashoffset={timerDashOffset}
                transform="rotate(-90 110 110)"
              />

              {timerProgress > 0.005 && (
                <circle
                  cx={tipX}
                  cy={tipY}
                  r="4"
                  className="fill-ink-strong"
                />
              )}
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
              <span className="font-mono text-4xl font-semibold text-ink-strong tabular-nums tracking-tight">
                {formatTimerReadout(remainingMs)}
              </span>
              <span className="font-mono text-2xs text-ink-subtle mt-1.5">
                {timerCompleted
                  ? "Complete"
                  : timerRunning
                  ? `Ends ${etaStr}`
                  : `Ready · ${etaStr}`}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => adjustTimer(-60_000)}
              disabled={remainingMs <= 60_000}
            >
              <Minus className="w-3.5 h-3.5" strokeWidth={1.75} />
              1m
            </Button>
            <Button variant="primary" onClick={toggleTimer}>
              {timerRunning ? (
                <>
                  <Pause className="w-4 h-4" strokeWidth={1.75} />
                  Pause
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" strokeWidth={1.75} />
                  {timerCompleted ? "Restart" : "Start"}
                </>
              )}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => adjustTimer(60_000)}
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
              1m
            </Button>
            <Button variant="outline" onClick={resetTimer}>
              <RotateCcw className="w-4 h-4" strokeWidth={1.75} />
              Reset
            </Button>
          </div>

          <div className="w-full pt-3 border-t border-line-subtle flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {[5, 10, 15, 25, 45].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => selectPreset(m)}
                  className={`px-2.5 py-1 rounded-md font-mono text-xs border cursor-pointer transition-colors ${
                    durationMs === m * 60 * 1000
                      ? "bg-accent text-accent-fg border-transparent"
                      : "bg-canvas text-ink-muted border-line hover:text-ink-strong"
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>

            <form onSubmit={applyCustomMinutes} className="flex items-center gap-1.5">
              <input
                type="number"
                min={1}
                max={999}
                value={customMins}
                onChange={(e) => setCustomMins(e.target.value)}
                placeholder="Min"
                aria-label="Custom timer minutes"
                className="w-14 h-7 px-2 font-mono text-xs bg-canvas border border-line rounded-md text-ink-strong tabular-nums focus:outline-none focus:border-line-focus"
              />
              <Button type="submit" variant="outline" size="sm" className="h-7 px-2.5">
                Set
              </Button>
            </form>
          </div>
        </section>

        {/* Stopwatch Card */}
        <section className="p-6 rounded-2xl bg-subtle border border-line flex flex-col items-center space-y-5">
          <div className="w-full flex items-center justify-between">
            <h2 className="text-xs font-mono uppercase tracking-wider text-ink-subtle">
              Stopwatch
            </h2>
            {laps.length > 0 && (
              <CopyButton text={lapsCopyText} label="Copy Laps" />
            )}
          </div>

          <div className="relative w-[220px] h-[220px] flex items-center justify-center">
            <svg
              width="220"
              height="220"
              viewBox="0 0 220 220"
              className="select-none"
              aria-hidden="true"
            >
              {Array.from({ length: 120 }, (_, i) => {
                const major = i % 10 === 0;
                const sec = i % 2 === 0;
                return (
                  <line
                    key={i}
                    x1="110"
                    y1="6"
                    x2="110"
                    y2={major ? "14" : sec ? "11" : "9"}
                    transform={`rotate(${i * 3} 110 110)`}
                    className={
                      major
                        ? "stroke-ink-strong"
                        : sec
                        ? "stroke-ink-dim"
                        : "stroke-line"
                    }
                    strokeWidth={major ? "1.4" : "0.75"}
                    strokeLinecap="round"
                  />
                );
              })}

              <circle
                cx="110"
                cy="110"
                r={swRadius}
                fill="none"
                className="stroke-line"
                strokeWidth="2.5"
              />

              {swElapsedMs > 0 && (
                <circle
                  cx="110"
                  cy="110"
                  r={swRadius}
                  fill="none"
                  className="stroke-ink-strong"
                  strokeWidth="2.5"
                  strokeDasharray={swCirc}
                  strokeDashoffset={swDashOffset}
                  transform="rotate(-90 110 110)"
                />
              )}

              {/* Sweeping monochrome chronograph hand */}
              <g transform={`rotate(${swAngle} 110 110)`}>
                <line
                  x1="110"
                  y1="126"
                  x2="110"
                  y2="16"
                  className="stroke-ink-strong"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              </g>
              <circle cx="110" cy="110" r="3" className="fill-ink-strong" />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
              <span className="font-mono text-3xl sm:text-4xl font-semibold text-ink-strong tabular-nums tracking-tight bg-subtle/80 px-1.5 rounded">
                {fmtSw(swElapsedMs)}
              </span>
              <span className="font-mono text-2xs text-ink-subtle mt-1.5 tabular-nums bg-subtle/80 px-1 rounded">
                Lap {laps.length + 1} · {fmtSw(currentLapMs)}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2">
            <Button variant="primary" onClick={() => setSwRunning((r) => !r)}>
              {swRunning ? (
                <>
                  <Pause className="w-4 h-4" strokeWidth={1.75} />
                  Pause
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" strokeWidth={1.75} />
                  Start
                </>
              )}
            </Button>
            <Button
              variant="outline"
              disabled={!swRunning && swElapsedMs === 0}
              onClick={recordLap}
            >
              <Flag className="w-4 h-4" strokeWidth={1.75} />
              Lap
            </Button>
            <Button
              variant="outline"
              disabled={swElapsedMs === 0 && laps.length === 0}
              onClick={resetStopwatch}
            >
              <RotateCcw className="w-4 h-4" strokeWidth={1.75} />
              Reset
            </Button>
          </div>

          {laps.length > 0 && (
            <div className="w-full pt-3 border-t border-line-subtle max-h-44 overflow-y-auto divide-y divide-line-subtle">
              {laps.map((lap) => {
                const isBest =
                  fastestSplit !== null && lap.splitMs === fastestSplit;
                const isSlow =
                  slowestSplit !== null && lap.splitMs === slowestSplit;
                return (
                  <div
                    key={lap.lapNum}
                    className="py-2 flex items-center justify-between gap-3 font-mono text-xs tabular-nums"
                  >
                    <span className="text-ink-subtle">
                      Lap {lap.lapNum}
                      {isBest && (
                        <span className="ml-2 text-ink-strong font-medium">
                          · Best
                        </span>
                      )}
                      {isSlow && (
                        <span className="ml-2 text-ink-faint">· Slow</span>
                      )}
                    </span>
                    <div className="flex items-center gap-4">
                      <span className="text-ink-strong font-semibold">
                        {fmtSw(lap.splitMs)}
                      </span>
                      <span className="text-ink-faint w-16 text-right">
                        {fmtSw(lap.totalMs)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  More -> Developer Time Tools (Timestamps, Cron, Date Calculator)          */
/* -------------------------------------------------------------------------- */

export function TimestampConvTool() {
  const [liveEpoch, setLiveEpoch] = useState(() => Math.floor(Date.now() / 1000));
  const [input, setInput] = useState(() => String(Math.floor(Date.now() / 1000)));

  useEffect(() => {
    const id = setInterval(() => setLiveEpoch(Math.floor(Date.now() / 1000)), 1000);
    return () => clearInterval(id);
  }, []);

  const parsedDate = useMemo(() => {
    const raw = input.trim();
    if (!raw) return null;
    if (/^-?\d+$/.test(raw)) {
      const n = Number(raw);
      const ms = Math.abs(n) < 1e11 ? n * 1000 : n;
      const d = new Date(ms);
      return Number.isNaN(d.getTime()) ? null : d;
    }
    const d = new Date(raw);
    return Number.isNaN(d.getTime()) ? null : d;
  }, [input]);

  const relativeTime = useMemo(() => {
    if (!parsedDate) return "—";
    const diffSec = Math.round((parsedDate.getTime() - Date.now()) / 1000);
    const abs = Math.abs(diffSec);
    const suffix = diffSec >= 0 ? "from now" : "ago";
    if (abs < 60) return `${abs}s ${suffix}`;
    if (abs < 3600) return `${Math.floor(abs / 60)}m ${suffix}`;
    if (abs < 86400) return `${Math.floor(abs / 3600)}h ${suffix}`;
    return `${Math.floor(abs / 86400)}d ${suffix}`;
  }, [parsedDate]);

  return (
    <div className="space-y-8">
      <div className="pb-6 border-b border-line flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs text-ink-subtle block">Current Epoch (Seconds)</span>
          <span className="font-mono text-3xl font-semibold text-ink-strong tabular-nums">
            {liveEpoch}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setInput(String(liveEpoch))}
          >
            Use Current
          </Button>
          <CopyButton text={String(liveEpoch)} variant="primary" />
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-xs text-ink-muted mb-1.5">
            Unix Timestamp or ISO / Date String
          </label>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 1733280000 or 2026-12-03T20:00:00Z"
            className="w-full h-10 px-3.5 font-mono text-sm bg-subtle border border-line rounded-lg text-ink-strong focus:outline-none focus:border-line-focus"
          />
        </div>

        <div className="divide-y divide-line-subtle border-t border-line-subtle">
          {[
            { label: "Epoch (s)", val: parsedDate ? String(Math.floor(parsedDate.getTime() / 1000)) : "Invalid" },
            { label: "Epoch (ms)", val: parsedDate ? String(parsedDate.getTime()) : "Invalid" },
            { label: "ISO 8601", val: parsedDate ? parsedDate.toISOString() : "Invalid" },
            { label: "UTC", val: parsedDate ? parsedDate.toUTCString() : "Invalid" },
            { label: "Local", val: parsedDate ? parsedDate.toLocaleString() : "Invalid" },
            { label: "Relative", val: relativeTime },
          ].map((row) => (
            <div
              key={row.label}
              className="py-2.5 flex items-center justify-between gap-4"
            >
              <span className="font-mono text-xs text-ink-subtle w-28 shrink-0">
                {row.label}
              </span>
              <span className="font-mono text-xs text-ink-strong tabular-nums flex-1 truncate">
                {row.val}
              </span>
              {parsedDate && <CopyButton text={row.val} />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function explainCronField(val: string, label: string, min: number, max: number): string {
  if (val === "*") return `every ${label}`;
  if (val.startsWith("*/")) return `every ${val.slice(2)} ${label}s`;
  if (val.includes(",")) return `at ${label}s ${val}`;
  if (val.includes("-")) return `${label}s ${val}`;
  const num = Number(val);
  if (!Number.isNaN(num) && num >= min && num <= max) return `at ${label} ${val}`;
  return `${label} (${val})`;
}

export function CronExplainerTool() {
  const [cron, setCron] = useState("*/15 9-17 * * 1-5");

  const cronSummary = useMemo(() => {
    const parts = cron.trim().split(/\s+/);
    if (parts.length !== 5) {
      return "Cron expression must have 5 fields: minute hour day month weekday.";
    }
    const [min, hr, dom, mon, dow] = parts;
    const desc = [
      explainCronField(min, "minute", 0, 59),
      explainCronField(hr, "hour", 0, 23),
      explainCronField(dom, "day-of-month", 1, 31),
      explainCronField(mon, "month", 1, 12),
      explainCronField(dow, "weekday", 0, 6),
    ].join(", ");
    return desc.charAt(0).toUpperCase() + desc.slice(1);
  }, [cron]);

  return (
    <div className="space-y-4">
      <h3 className="text-xs font-mono uppercase tracking-wider text-ink-subtle">
        Cron Explainer
      </h3>
      <input
        type="text"
        value={cron}
        onChange={(e) => setCron(e.target.value)}
        placeholder="* * * * *"
        className="w-full h-10 px-3.5 font-mono text-sm bg-subtle border border-line rounded-lg text-ink-strong focus:outline-none focus:border-line-focus"
      />
      <div className="flex flex-wrap gap-2">
        {[
          { label: "Every 15m (Work)", val: "*/15 9-17 * * 1-5" },
          { label: "Daily Midnight", val: "0 0 * * *" },
          { label: "Hourly", val: "0 * * * *" },
          { label: "Weekly Mon 8am", val: "0 8 * * 1" },
        ].map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => setCron(p.val)}
            className="px-2.5 py-1 text-xs font-mono bg-subtle hover:bg-hover border border-line rounded-md text-ink-secondary cursor-pointer"
          >
            {p.label}
          </button>
        ))}
      </div>
      <p className="text-sm text-ink-primary">{cronSummary}</p>
    </div>
  );
}

export function DateCalcTool() {
  const [dateA, setDateA] = useState("2026-01-01");
  const [dateB, setDateB] = useState("2026-12-07");

  const [baseDate, setBaseDate] = useState("2026-12-07");
  const [op, setOp] = useState<"add" | "sub">("add");
  const [amount, setAmount] = useState("30");
  const [unit, setUnit] = useState<"days" | "weeks" | "months">("days");

  const diff = useMemo(() => {
    const a = new Date(`${dateA}T00:00:00`);
    const b = new Date(`${dateB}T00:00:00`);
    if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return null;
    const start = a <= b ? a : b;
    const end = a <= b ? b : a;
    const ms = end.getTime() - start.getTime();
    const days = Math.round(ms / 86_400_000);
    const weeks = (days / 7).toFixed(1);

    let weekdays = 0;
    const cursor = new Date(start);
    while (cursor < end) {
      const d = cursor.getDay();
      if (d !== 0 && d !== 6) weekdays++;
      cursor.setDate(cursor.getDate() + 1);
    }
    return { days, weeks, weekdays, weekends: days - weekdays };
  }, [dateA, dateB]);

  const shiftedDate = useMemo(() => {
    const d = new Date(`${baseDate}T00:00:00`);
    if (Number.isNaN(d.getTime())) return null;
    const n = Math.max(0, Math.round(Number(amount) || 0)) * (op === "add" ? 1 : -1);
    if (unit === "days") d.setDate(d.getDate() + n);
    else if (unit === "weeks") d.setDate(d.getDate() + n * 7);
    else d.setMonth(d.getMonth() + n);
    return new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    }).format(d);
  }, [baseDate, op, amount, unit]);

  return (
    <div className="space-y-10">
      <div className="space-y-4">
        <h3 className="text-xs font-mono uppercase tracking-wider text-ink-subtle">
          Days Between Dates
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-ink-muted mb-1">Start Date</label>
            <input
              type="date"
              value={dateA}
              onChange={(e) => setDateA(e.target.value)}
              className="w-full h-10 px-3 font-mono text-sm bg-subtle border border-line rounded-lg text-ink-strong focus:outline-none focus:border-line-focus"
            />
          </div>
          <div>
            <label className="block text-xs text-ink-muted mb-1">End Date</label>
            <input
              type="date"
              value={dateB}
              onChange={(e) => setDateB(e.target.value)}
              className="w-full h-10 px-3 font-mono text-sm bg-subtle border border-line rounded-lg text-ink-strong focus:outline-none focus:border-line-focus"
            />
          </div>
        </div>
        {diff && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-line-subtle">
            <div>
              <span className="text-2xs font-mono text-ink-faint block">Total Days</span>
              <span className="font-mono text-xl font-semibold text-ink-strong tabular-nums">
                {diff.days.toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-2xs font-mono text-ink-faint block">Weeks</span>
              <span className="font-mono text-xl font-semibold text-ink-strong tabular-nums">
                {diff.weeks}
              </span>
            </div>
            <div>
              <span className="text-2xs font-mono text-ink-faint block">Weekdays</span>
              <span className="font-mono text-xl font-semibold text-ink-strong tabular-nums">
                {diff.weekdays.toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-2xs font-mono text-ink-faint block">Weekend Days</span>
              <span className="font-mono text-xl font-semibold text-ink-strong tabular-nums">
                {diff.weekends.toLocaleString()}
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="pt-6 border-t border-line space-y-4">
        <h3 className="text-xs font-mono uppercase tracking-wider text-ink-subtle">
          Add or Subtract Time
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-xs text-ink-muted mb-1">Start Date</label>
            <input
              type="date"
              value={baseDate}
              onChange={(e) => setBaseDate(e.target.value)}
              className="w-full h-10 px-3 font-mono text-sm bg-subtle border border-line rounded-lg text-ink-strong focus:outline-none focus:border-line-focus"
            />
          </div>
          <SelectDropdown
            label="Direction"
            value={op}
            onChange={(v) => setOp(v as "add" | "sub")}
            options={[
              { value: "add", label: "Add (+)" },
              { value: "sub", label: "Subtract (−)" },
            ]}
          />
          <div>
            <label className="block text-xs text-ink-muted mb-1">Amount</label>
            <input
              type="number"
              min={0}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full h-10 px-3 font-mono text-sm bg-subtle border border-line rounded-lg text-ink-strong tabular-nums focus:outline-none focus:border-line-focus"
            />
          </div>
          <SelectDropdown
            label="Unit"
            value={unit}
            onChange={(v) => setUnit(v as "days" | "weeks" | "months")}
            options={[
              { value: "days", label: "Days" },
              { value: "weeks", label: "Weeks" },
              { value: "months", label: "Months" },
            ]}
          />
        </div>
        {shiftedDate && (
          <div className="p-4 rounded-xl bg-subtle border border-line flex items-center justify-between gap-4">
            <span className="font-display text-lg font-semibold text-ink-strong">
              {shiftedDate}
            </span>
            <CopyButton text={shiftedDate} />
          </div>
        )}
      </div>
    </div>
  );
}

export function TimeSuite() {
  return <TimeWorkspace />;
}

export function DevTimeSuite({ toolId }: { toolId: string }) {
  switch (toolId) {
    case "cron-explainer":
      return <CronExplainerTool />;
    case "date-calc":
      return <DateCalcTool />;
    default:
      return <TimestampConvTool />;
  }
}
