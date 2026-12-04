import React, { useMemo, useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { SelectDropdown } from "../../components/ui/SelectDropdown";
import { CopyButton } from "../../components/ui/CopyButton";
import { IconButton } from "../../components/ui/IconButton";
import { MathTex } from "../../components/ui/MathTex";

type UnitCategory =
  | "length"
  | "mass"
  | "temperature"
  | "speed"
  | "area"
  | "volume"
  | "energy";

interface UnitDef {
  id: string;
  label: string;
  factor: number;
}

const UNIT_GROUPS: Record<UnitCategory, { label: string; units: UnitDef[] }> = {
  length: {
    label: "Length",
    units: [
      { id: "m", label: "Meters (m)", factor: 1 },
      { id: "km", label: "Kilometers (km)", factor: 1000 },
      { id: "cm", label: "Centimeters (cm)", factor: 0.01 },
      { id: "mm", label: "Millimeters (mm)", factor: 0.001 },
      { id: "mi", label: "Miles (mi)", factor: 1609.344 },
      { id: "yd", label: "Yards (yd)", factor: 0.9144 },
      { id: "ft", label: "Feet (ft)", factor: 0.3048 },
      { id: "in", label: "Inches (in)", factor: 0.0254 },
    ],
  },
  mass: {
    label: "Mass & Weight",
    units: [
      { id: "kg", label: "Kilograms (kg)", factor: 1 },
      { id: "g", label: "Grams (g)", factor: 0.001 },
      { id: "mg", label: "Milligrams (mg)", factor: 0.000001 },
      { id: "lb", label: "Pounds (lb)", factor: 0.45359237 },
      { id: "oz", label: "Ounces (oz)", factor: 0.0283495231 },
      { id: "t", label: "Metric Tonnes (t)", factor: 1000 },
    ],
  },
  temperature: {
    label: "Temperature",
    units: [
      { id: "c", label: "Celsius (°C)", factor: 1 },
      { id: "f", label: "Fahrenheit (°F)", factor: 1 },
      { id: "k", label: "Kelvin (K)", factor: 1 },
    ],
  },
  speed: {
    label: "Speed",
    units: [
      { id: "mps", label: "Meters / sec (m/s)", factor: 1 },
      { id: "kph", label: "Kilometers / hr (km/h)", factor: 1 / 3.6 },
      { id: "mph", label: "Miles / hr (mph)", factor: 0.44704 },
      { id: "kn", label: "Knots (kn)", factor: 0.514444 },
    ],
  },
  area: {
    label: "Area",
    units: [
      { id: "sqm", label: "Square Meters (m²)", factor: 1 },
      { id: "sqkm", label: "Square Kilometers (km²)", factor: 1_000_000 },
      { id: "sqft", label: "Square Feet (ft²)", factor: 0.09290304 },
      { id: "acre", label: "Acres", factor: 4046.8564224 },
      { id: "ha", label: "Hectares (ha)", factor: 10000 },
    ],
  },
  volume: {
    label: "Volume",
    units: [
      { id: "l", label: "Liters (L)", factor: 1 },
      { id: "ml", label: "Milliliters (mL)", factor: 0.001 },
      { id: "gal", label: "US Gallons (gal)", factor: 3.785411784 },
      { id: "cup", label: "US Cups", factor: 0.2365882365 },
      { id: "floz", label: "Fluid Ounces (fl oz)", factor: 0.0295735296 },
    ],
  },
  energy: {
    label: "Energy",
    units: [
      { id: "j", label: "Joules (J)", factor: 1 },
      { id: "kj", label: "Kilojoules (kJ)", factor: 1000 },
      { id: "cal", label: "Calories (cal)", factor: 4.184 },
      { id: "kcal", label: "Kilocalories (kcal)", factor: 4184 },
      { id: "wh", label: "Watt-hours (Wh)", factor: 3600 },
      { id: "kwh", label: "Kilowatt-hours (kWh)", factor: 3_600_000 },
    ],
  },
};

function convertUnit(
  val: number,
  category: UnitCategory,
  fromId: string,
  toId: string
): number {
  if (!Number.isFinite(val)) return 0;
  if (category === "temperature") {
    let celsius = val;
    if (fromId === "f") celsius = (val - 32) * (5 / 9);
    else if (fromId === "k") celsius = val - 273.15;

    if (toId === "c") return celsius;
    if (toId === "f") return celsius * (9 / 5) + 32;
    return celsius + 273.15;
  }
  const units = UNIT_GROUPS[category].units;
  const from = units.find((u) => u.id === fromId) ?? units[0];
  const to = units.find((u) => u.id === toId) ?? units[1] ?? units[0];
  return (val * from.factor) / to.factor;
}

function formatNum(n: number): string {
  if (!Number.isFinite(n)) return "0";
  if (Math.abs(n) >= 1e9 || (Math.abs(n) > 0 && Math.abs(n) < 1e-6)) {
    return n.toExponential(6);
  }
  return Number(n.toPrecision(10)).toString();
}

export function UnitConverterTool() {
  const [category, setCategory] = useState<UnitCategory>("length");
  const [fromUnit, setFromUnit] = useState("m");
  const [toUnit, setToUnit] = useState("ft");
  const [inputVal, setInputVal] = useState("100");

  const units = UNIT_GROUPS[category].units;

  const handleCategoryChange = (next: string) => {
    const cat = next as UnitCategory;
    setCategory(cat);
    const list = UNIT_GROUPS[cat].units;
    setFromUnit(list[0].id);
    setToUnit(list[1]?.id ?? list[0].id);
  };

  const numVal = Number(inputVal);
  const result = useMemo(
    () =>
      inputVal.trim() === "" || Number.isNaN(numVal)
        ? ""
        : formatNum(convertUnit(numVal, category, fromUnit, toUnit)),
    [inputVal, numVal, category, fromUnit, toUnit]
  );

  return (
    <div className="space-y-8">
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <SelectDropdown
            label="Category"
            value={category}
            onChange={handleCategoryChange}
            options={Object.entries(UNIT_GROUPS).map(([value, g]) => ({
              value,
              label: g.label,
            }))}
          />
          <SelectDropdown
            label="From"
            value={fromUnit}
            onChange={setFromUnit}
            options={units.map((u) => ({ value: u.id, label: u.label }))}
          />
          <SelectDropdown
            label="To"
            value={toUnit}
            onChange={setToUnit}
            options={units.map((u) => ({ value: u.id, label: u.label }))}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-3 items-end">
          <div>
            <label className="block text-xs text-ink-muted mb-1.5">Input</label>
            <input
              type="number"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              className="w-full h-10 px-3.5 font-mono tabular-nums text-sm bg-subtle border border-line hover:border-line-strong rounded-lg text-ink-strong focus:outline-none focus:border-line-focus transition-colors"
            />
          </div>

          <div className="flex justify-center">
            <IconButton
              variant="outline"
              size="md"
              onClick={() => {
                const prev = fromUnit;
                setFromUnit(toUnit);
                setToUnit(prev);
              }}
              aria-label="Swap units"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </IconButton>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs text-ink-muted">Result</label>
              <CopyButton text={result} />
            </div>
            <div className="w-full h-10 px-3.5 flex items-center font-mono tabular-nums text-sm bg-muted border border-line rounded-lg text-ink-strong select-all">
              {result || "—"}
            </div>
          </div>
        </div>

        {result && (
          <div className="pt-1 text-xs text-ink-subtle">
            <MathTex
              tex={`${numVal}\\,\\text{${fromUnit}} = ${result}\\,\\text{${toUnit}}`}
            />
          </div>
        )}
      </div>

      <div className="pt-6 border-t border-line space-y-3">
        <h3 className="text-xs font-mono uppercase tracking-wider text-ink-subtle">
          All {UNIT_GROUPS[category].label} Equivalents
        </h3>
        <div className="divide-y divide-line-subtle">
          {units.map((u) => {
            const v =
              inputVal.trim() === "" || Number.isNaN(numVal)
                ? "—"
                : formatNum(convertUnit(numVal, category, fromUnit, u.id));
            return (
              <div
                key={u.id}
                className="py-2.5 flex items-center justify-between gap-4 text-sm"
              >
                <span className="text-ink-subtle">{u.label}</span>
                <span className="font-mono font-medium text-ink-strong tabular-nums">
                  {v}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function BaseConverterTool() {
  const [decimalInput, setDecimalInput] = useState("255");
  const [error, setError] = useState<string | null>(null);

  const parsed = useMemo(() => {
    const trimmed = decimalInput.trim();
    if (!trimmed) return null;
    try {
      return BigInt(trimmed);
    } catch {
      return null;
    }
  }, [decimalInput]);

  const updateFromBase = (val: string, radix: number) => {
    const clean = val.trim().replace(/\s+/g, "");
    if (!clean) {
      setDecimalInput("");
      setError(null);
      return;
    }
    const valid =
      radix === 2
        ? /^-?[01]+$/
        : radix === 8
        ? /^-?[0-7]+$/
        : radix === 10
        ? /^-?\d+$/
        : /^-?[0-9a-fA-F]+$/;
    if (!valid.test(clean)) {
      setError(`Invalid base-${radix} digit`);
      return;
    }
    setError(null);
    const neg = clean.startsWith("-");
    const digits = neg ? clean.slice(1) : clean;
    const prefix = radix === 2 ? "0b" : radix === 8 ? "0o" : radix === 16 ? "0x" : "";
    const big = BigInt(prefix + digits);
    setDecimalInput((neg ? -big : big).toString(10));
  };

  const bases = [
    { label: "Decimal (10)", radix: 10, val: parsed !== null ? parsed.toString(10) : "" },
    { label: "Hexadecimal (16)", radix: 16, val: parsed !== null ? parsed.toString(16).toUpperCase() : "" },
    { label: "Binary (2)", radix: 2, val: parsed !== null ? parsed.toString(2) : "" },
    { label: "Octal (8)", radix: 8, val: parsed !== null ? parsed.toString(8) : "" },
  ];

  const bits32 = useMemo(() => {
    if (parsed === null) return Array(32).fill("0");
    const masked = BigInt.asUintN(32, parsed);
    return masked.toString(2).padStart(32, "0").split("");
  }, [parsed]);

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        {error && (
          <p className="text-xs font-mono text-danger-text-muted">{error}</p>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {bases.map((b) => (
            <div key={b.radix} className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs text-ink-muted">{b.label}</label>
                <CopyButton text={b.val} />
              </div>
              <input
                type="text"
                value={b.val}
                onChange={(e) => updateFromBase(e.target.value, b.radix)}
                placeholder={`Base-${b.radix}`}
                className="w-full h-10 px-3.5 font-mono tabular-nums text-sm bg-subtle border border-line hover:border-line-strong rounded-lg text-ink-strong focus:outline-none focus:border-line-focus transition-colors"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="pt-6 border-t border-line space-y-3">
        <h3 className="text-xs font-mono uppercase tracking-wider text-ink-subtle">
          32-Bit Register
        </h3>
        <div className="grid grid-cols-8 sm:grid-cols-16 gap-1.5">
          {bits32.map((bit, idx) => {
            const bitPos = 31 - idx;
            return (
              <button
                key={bitPos}
                type="button"
                onClick={() => {
                  const baseVal = parsed ?? 0n;
                  const toggled = baseVal ^ (1n << BigInt(bitPos));
                  setDecimalInput(BigInt.asUintN(32, toggled).toString(10));
                }}
                className={`p-1.5 rounded-md border text-center cursor-pointer transition-colors ${
                  bit === "1"
                    ? "bg-accent text-accent-fg border-transparent"
                    : "bg-subtle text-ink-muted border-line hover:border-line-strong"
                }`}
              >
                <div className="font-mono text-xs font-semibold tabular-nums">
                  {bit}
                </div>
                <div className="font-mono text-[9px] opacity-60 tabular-nums">
                  {bitPos}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const clean = hex.replace(/^#/, "").trim();
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return {
      r: parseInt(clean[0] + clean[0], 16),
      g: parseInt(clean[1] + clean[1], 16),
      b: parseInt(clean[2] + clean[2], 16),
    };
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16),
    };
  }
  return null;
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [r, g, b]
      .map((c) => Math.min(255, Math.max(0, Math.round(c))).toString(16).padStart(2, "0"))
      .join("")
  );
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

function luminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

export function ColorConverterTool() {
  const [fgHex, setFgHex] = useState("#171717");
  const [bgHex, setBgHex] = useState("#ffffff");

  const fgRgb = hexToRgb(fgHex) ?? { r: 23, g: 23, b: 23 };
  const bgRgb = hexToRgb(bgHex) ?? { r: 255, g: 255, b: 255 };
  const fgHsl = rgbToHsl(fgRgb.r, fgRgb.g, fgRgb.b);

  const l1 = luminance(fgRgb.r, fgRgb.g, fgRgb.b);
  const l2 = luminance(bgRgb.r, bgRgb.g, bgRgb.b);
  const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);

  const rgbStr = `rgb(${fgRgb.r}, ${fgRgb.g}, ${fgRgb.b})`;
  const hslStr = `hsl(${fgHsl.h}, ${fgHsl.s}%, ${fgHsl.l}%)`;
  const normalizedHex = rgbToHex(fgRgb.r, fgRgb.g, fgRgb.b);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div className="space-y-4">
        <div>
          <label className="block text-xs text-ink-muted mb-1.5">
            Primary Color
          </label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={normalizedHex}
              onChange={(e) => setFgHex(e.target.value)}
              className="w-10 h-10 rounded-lg border border-line bg-subtle cursor-pointer p-1"
            />
            <input
              type="text"
              value={fgHex}
              onChange={(e) => setFgHex(e.target.value)}
              className="flex-1 h-10 px-3.5 font-mono text-sm bg-subtle border border-line hover:border-line-strong rounded-lg text-ink-strong focus:outline-none focus:border-line-focus transition-colors"
            />
          </div>
        </div>

        <div className="divide-y divide-line-subtle border-t border-line-subtle">
          {[
            { label: "HEX", val: normalizedHex },
            { label: "RGB", val: rgbStr },
            { label: "HSL", val: hslStr },
          ].map((row) => (
            <div
              key={row.label}
              className="py-3 flex items-center justify-between gap-3"
            >
              <div>
                <span className="font-mono text-2xs text-ink-faint block">
                  {row.label}
                </span>
                <span className="font-mono text-sm text-ink-strong tabular-nums">
                  {row.val}
                </span>
              </div>
              <CopyButton text={row.val} />
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-xs text-ink-muted mb-1.5">
            Contrast Background
          </label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={rgbToHex(bgRgb.r, bgRgb.g, bgRgb.b)}
              onChange={(e) => setBgHex(e.target.value)}
              className="w-10 h-10 rounded-lg border border-line bg-subtle cursor-pointer p-1"
            />
            <input
              type="text"
              value={bgHex}
              onChange={(e) => setBgHex(e.target.value)}
              className="flex-1 h-10 px-3.5 font-mono text-sm bg-subtle border border-line hover:border-line-strong rounded-lg text-ink-strong focus:outline-none focus:border-line-focus transition-colors"
            />
          </div>
        </div>

        <div
          className="p-6 rounded-xl border border-line"
          style={{ backgroundColor: bgHex, color: fgHex }}
        >
          <p className="font-display text-lg font-semibold">
            Contrast Preview
          </p>
          <p className="text-sm mt-1 opacity-90">
            The quick brown fox jumps over the lazy dog.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-sm">
          <div>
            <span className="text-xs text-ink-subtle block mb-0.5">WCAG Ratio</span>
            <MathTex
              tex={`\\frac{L_1 + 0.05}{L_2 + 0.05} = ${ratio.toFixed(2)} : 1`}
              className="text-sm text-ink-strong font-medium"
            />
          </div>
          <div className="flex items-center gap-4 font-mono text-xs text-ink-secondary">
            <span>AA {ratio >= 4.5 ? "Pass" : "Fail"}</span>
            <span>AAA {ratio >= 7 ? "Pass" : "Fail"}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

const DATA_UNITS = [
  { id: "B", label: "Bytes (B)", bytes: 1 },
  { id: "KB", label: "Kilobytes (KB)", bytes: 1e3 },
  { id: "MB", label: "Megabytes (MB)", bytes: 1e6 },
  { id: "GB", label: "Gigabytes (GB)", bytes: 1e9 },
  { id: "TB", label: "Terabytes (TB)", bytes: 1e12 },
  { id: "KiB", label: "Kibibytes (KiB)", bytes: 1024 },
  { id: "MiB", label: "Mebibytes (MiB)", bytes: 1024 ** 2 },
  { id: "GiB", label: "Gibibytes (GiB)", bytes: 1024 ** 3 },
];

export function DataConverterTool() {
  const [value, setValue] = useState("4.5");
  const [unit, setUnit] = useState("GB");
  const [speedMbps, setSpeedMbps] = useState("100");

  const unitObj = DATA_UNITS.find((u) => u.id === unit) ?? DATA_UNITS[3];
  const totalBytes = (Number(value) || 0) * unitObj.bytes;
  const mbps = Math.max(0.01, Number(speedMbps) || 0.01);
  const seconds = (totalBytes * 8) / (mbps * 1e6);

  const formatDuration = (sec: number) => {
    if (!Number.isFinite(sec) || sec <= 0) return "0s";
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = Math.round(sec % 60);
    if (h > 0) return `${h}h ${m}m ${s}s`;
    if (m > 0) return `${m}m ${s}s`;
    return `${sec < 1 ? sec.toFixed(2) : s}s`;
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs text-ink-muted mb-1.5">Size</label>
          <input
            type="number"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="w-full h-10 px-3.5 font-mono tabular-nums text-sm bg-subtle border border-line hover:border-line-strong rounded-lg text-ink-strong focus:outline-none focus:border-line-focus transition-colors"
          />
        </div>
        <SelectDropdown
          label="Unit"
          value={unit}
          onChange={setUnit}
          options={DATA_UNITS.map((u) => ({ value: u.id, label: u.label }))}
        />
        <div>
          <label className="block text-xs text-ink-muted mb-1.5">
            Bandwidth (Mbps)
          </label>
          <input
            type="number"
            value={speedMbps}
            onChange={(e) => setSpeedMbps(e.target.value)}
            className="w-full h-10 px-3.5 font-mono tabular-nums text-sm bg-subtle border border-line hover:border-line-strong rounded-lg text-ink-strong focus:outline-none focus:border-line-focus transition-colors"
          />
        </div>
      </div>

      <div className="py-4 border-y border-line flex flex-wrap items-center justify-between gap-4">
        <MathTex
          tex={`t = \\frac{\\text{size} \\times 8}{${mbps}\\,\\text{Mbps}}`}
          className="text-xs text-ink-subtle"
        />
        <span className="font-mono text-lg font-semibold text-ink-strong tabular-nums">
          {formatDuration(seconds)}
        </span>
      </div>

      <div className="divide-y divide-line-subtle">
        {DATA_UNITS.map((u) => (
          <div
            key={u.id}
            className="py-2.5 flex items-center justify-between text-sm"
          >
            <span className="text-ink-subtle">{u.label}</span>
            <span className="font-mono font-medium text-ink-strong tabular-nums">
              {formatNum(totalBytes / u.bytes)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ConvertersSuite({ toolId }: { toolId: string }) {
  switch (toolId) {
    case "base-converter":
      return <BaseConverterTool />;
    case "color-converter":
      return <ColorConverterTool />;
    case "data-converter":
      return <DataConverterTool />;
    default:
      return <UnitConverterTool />;
  }
}
