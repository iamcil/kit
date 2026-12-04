import React, { useEffect, useMemo, useState } from "react";
import { Pause, Play, Plus, RotateCcw, Trash2 } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { CopyButton } from "../../components/ui/CopyButton";
import { IconButton } from "../../components/ui/IconButton";
import { SelectDropdown } from "../../components/ui/SelectDropdown";

const WORLD_CITIES = [
  { id: "UTC", label: "UTC — Coordinated Universal Time" },
  { id: "America/Los_Angeles", label: "San Francisco (PST/PDT)" },
  { id: "America/New_York", label: "New York (EST/EDT)" },
  { id: "Europe/London", label: "London (GMT/BST)" },
  { id: "Europe/Berlin", label: "Berlin (CET/CEST)" },
  { id: "Asia/Dubai", label: "Dubai (GST)" },
  { id: "Asia/Kolkata", label: "Mumbai / Delhi (IST)" },
  { id: "Asia/Singapore", label: "Singapore (SGT)" },
  { id: "Asia/Tokyo", label: "Tokyo (JST)" },
  { id: "Australia/Sydney", label: "Sydney (AEST/AEDT)" },
];

export function WorldClockTool() {
  const [now, setNow] = useState(() => new Date());
  const [offsetHours, setOffsetHours] = useState(0);
  const [selectedZones, setSelectedZones] = useState<string[]>([
    "UTC",
    "America/Los_Angeles",
    "America/New_York",
    "Europe/London",
    "Asia/Tokyo",
  ]);
  const [addZone, setAddZone] = useState("Europe/Berlin");

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const targetDate = useMemo(
    () => new Date(now.getTime() + offsetHours * 3_600_000),
    [now, offsetHours]
  );

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="font-mono text-sm font-medium text-ink-strong tabular-nums">
            {offsetHours === 0
              ? "Live Current Time"
              : `${offsetHours > 0 ? "+" : ""}${offsetHours}h offset`}
          </span>
          {offsetHours !== 0 && (
            <Button variant="outline" size="sm" onClick={() => setOffsetHours(0)}>
              Reset to Live
            </Button>
          )}
        </div>

        <input
          type="range"
          min={-12}
          max={12}
          step={0.5}
          value={offsetHours}
          onChange={(e) => setOffsetHours(Number(e.target.value))}
          className="w-full accent-ink-strong cursor-pointer"
        />

        <div className="flex flex-wrap items-end gap-3 pt-1">
          <SelectDropdown
            label="Add Timezone"
            value={addZone}
            onChange={setAddZone}
            options={WORLD_CITIES.map((c) => ({ value: c.id, label: c.label }))}
            className="flex-1 min-w-[240px]"
          />
          <Button
            variant="primary"
            onClick={() => {
              if (!selectedZones.includes(addZone)) {
                setSelectedZones((prev) => [...prev, addZone]);
              }
            }}
          >
            <Plus className="w-4 h-4" strokeWidth={1.75} />
            Add City
          </Button>
        </div>
      </div>

      <div className="divide-y divide-line-subtle border-t border-line">
        {selectedZones.map((zone) => {
          const city = WORLD_CITIES.find((c) => c.id === zone)?.label ?? zone;
          const timeStr = new Intl.DateTimeFormat("en-US", {
            timeZone: zone,
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false,
          }).format(targetDate);
          const dateStr = new Intl.DateTimeFormat("en-US", {
            timeZone: zone,
            weekday: "short",
            month: "short",
            day: "numeric",
          }).format(targetDate);
          return (
            <div
              key={zone}
              className="py-3.5 flex items-center justify-between gap-4"
            >
              <div>
                <span className="text-sm font-medium text-ink-strong block">
                  {city}
                </span>
                <span className="font-mono text-2xs text-ink-faint">{zone}</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <span className="font-mono text-xl font-semibold text-ink-strong tabular-nums block">
                    {timeStr}
                  </span>
                  <span className="font-mono text-2xs text-ink-subtle">{dateStr}</span>
                </div>
                {selectedZones.length > 1 && (
                  <IconButton
                    variant="ghost"
                    size="xs"
                    onClick={() =>
                      setSelectedZones((prev) => prev.filter((z) => z !== zone))
                    }
                    aria-label={`Remove ${zone}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </IconButton>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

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

export function TimersStopwatchTool() {
  const [swRunning, setSwRunning] = useState(false);
  const [swMs, setSwMs] = useState(0);
  const [laps, setLaps] = useState<number[]>([]);

  const [cdMinutes, setCdMinutes] = useState(25);
  const [cdRemainingMs, setCdRemainingMs] = useState(25 * 60 * 1000);
  const [cdRunning, setCdRunning] = useState(false);

  useEffect(() => {
    if (!swRunning) return;
    const start = Date.now() - swMs;
    const id = setInterval(() => setSwMs(Date.now() - start), 40);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [swRunning]);

  useEffect(() => {
    if (!cdRunning) return;
    const target = Date.now() + cdRemainingMs;
    const id = setInterval(() => {
      const left = Math.max(0, target - Date.now());
      setCdRemainingMs(left);
      if (left === 0) setCdRunning(false);
    }, 100);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cdRunning]);

  const fmtSw = (ms: number) => {
    const mins = Math.floor(ms / 60000);
    const secs = Math.floor((ms % 60000) / 1000);
    const centis = Math.floor((ms % 1000) / 10);
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${String(centis).padStart(2, "0")}`;
  };

  const fmtCd = (ms: number) => {
    const totalSec = Math.ceil(ms / 1000);
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const setPreset = (m: number) => {
    setCdRunning(false);
    setCdMinutes(m);
    setCdRemainingMs(m * 60 * 1000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
      <div className="space-y-5">
        <h3 className="text-xs font-mono uppercase tracking-wider text-ink-subtle">
          Stopwatch
        </h3>

        <div className="py-8 text-center rounded-xl bg-subtle border border-line">
          <span className="font-mono text-4xl font-semibold text-ink-strong tabular-nums">
            {fmtSw(swMs)}
          </span>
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
            disabled={!swRunning && swMs === 0}
            onClick={() => setLaps((prev) => [swMs, ...prev])}
          >
            Lap
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setSwRunning(false);
              setSwMs(0);
              setLaps([]);
            }}
          >
            <RotateCcw className="w-4 h-4" strokeWidth={1.75} />
            Reset
          </Button>
        </div>

        {laps.length > 0 && (
          <div className="max-h-48 overflow-y-auto divide-y divide-line-subtle border-t border-line-subtle">
            {laps.map((lap, idx) => (
              <div
                key={idx}
                className="py-2 flex items-center justify-between font-mono text-xs tabular-nums"
              >
                <span className="text-ink-faint">Lap {laps.length - idx}</span>
                <span className="text-ink-strong">{fmtSw(lap)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-5">
        <h3 className="text-xs font-mono uppercase tracking-wider text-ink-subtle">
          Countdown & Pomodoro
        </h3>

        <div className="py-8 text-center rounded-xl bg-subtle border border-line">
          <span className="font-mono text-4xl font-semibold text-ink-strong tabular-nums">
            {fmtCd(cdRemainingMs)}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {[5, 15, 25, 45].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setPreset(m)}
              className={`px-3 py-1.5 rounded-md font-mono text-xs border cursor-pointer transition-colors ${
                cdMinutes === m
                  ? "bg-accent text-accent-fg border-transparent"
                  : "bg-subtle text-ink-muted border-line hover:text-ink-strong"
              }`}
            >
              {m}m
            </button>
          ))}
        </div>

        <div className="flex items-center justify-center gap-2">
          <Button
            variant="primary"
            onClick={() => setCdRunning((r) => !r)}
            disabled={cdRemainingMs === 0}
          >
            {cdRunning ? (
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
          <Button variant="outline" onClick={() => setPreset(cdMinutes)}>
            <RotateCcw className="w-4 h-4" strokeWidth={1.75} />
            Reset
          </Button>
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

export function DateCronTool() {
  const [dateA, setDateA] = useState("2026-01-01");
  const [dateB, setDateB] = useState("2026-12-03");
  const [cron, setCron] = useState("*/15 9-17 * * 1-5");

  const diff = useMemo(() => {
    const a = new Date(dateA);
    const b = new Date(dateB);
    if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return null;
    const ms = Math.abs(b.getTime() - a.getTime());
    const days = Math.floor(ms / 86_400_000);
    const weeks = (days / 7).toFixed(1);
    const hours = days * 24;
    return { days, weeks, hours };
  }, [dateA, dateB]);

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
    <div className="space-y-8">
      <div className="space-y-4">
        <h3 className="text-xs font-mono uppercase tracking-wider text-ink-subtle">
          Date Difference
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
          <div className="grid grid-cols-3 gap-4 py-3 border-y border-line-subtle">
            <div>
              <span className="text-2xs font-mono text-ink-faint block">Days</span>
              <span className="font-mono text-xl font-semibold text-ink-strong tabular-nums">
                {diff.days}
              </span>
            </div>
            <div>
              <span className="text-2xs font-mono text-ink-faint block">Weeks</span>
              <span className="font-mono text-xl font-semibold text-ink-strong tabular-nums">
                {diff.weeks}
              </span>
            </div>
            <div>
              <span className="text-2xs font-mono text-ink-faint block">Hours</span>
              <span className="font-mono text-xl font-semibold text-ink-strong tabular-nums">
                {diff.hours.toLocaleString()}
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="pt-4 border-t border-line space-y-4">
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
    </div>
  );
}

export function TimeSuite({ toolId }: { toolId: string }) {
  switch (toolId) {
    case "timestamp-conv":
      return <TimestampConvTool />;
    case "timers-stopwatch":
      return <TimersStopwatchTool />;
    case "date-cron":
      return <DateCronTool />;
    default:
      return <WorldClockTool />;
  }
}
