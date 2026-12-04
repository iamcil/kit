import React, { useMemo, useState } from "react";
import { Delete, Trash2 } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { CopyButton } from "../../components/ui/CopyButton";
import { SelectDropdown } from "../../components/ui/SelectDropdown";
import { MathTex, exprToLatex } from "../../components/ui/MathTex";

function evaluateMathExpr(raw: string): number {
  const sanitized = raw
    .trim()
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/\^/g, "**")
    .replace(/\bpi\b/gi, `(${Math.PI})`)
    .replace(/\be\b/gi, `(${Math.E})`)
    .replace(/\bsqrt\(/gi, "Math.sqrt(")
    .replace(/\babs\(/gi, "Math.abs(")
    .replace(/\bsin\(/gi, "Math.sin(")
    .replace(/\bcos\(/gi, "Math.cos(")
    .replace(/\btan\(/gi, "Math.tan(")
    .replace(/\blog\(/gi, "Math.log10(")
    .replace(/\bln\(/gi, "Math.log(")
    .replace(/\bfloor\(/gi, "Math.floor(")
    .replace(/\bceil\(/gi, "Math.ceil(")
    .replace(/\bround\(/gi, "Math.round(");

  if (!/^[0-9+\-*/().,%\sMathsqrtabscointanlgflooreilund]+$/.test(sanitized)) {
    throw new Error("Unsupported characters in expression");
  }
  const fn = new Function(`"use strict"; return (${sanitized});`);
  const out = fn();
  if (typeof out !== "number" || !Number.isFinite(out)) {
    throw new Error("Invalid mathematical result");
  }
  return out;
}

export function ScientificCalcTool() {
  const [expr, setExpr] = useState("(128 * 3.5) + sqrt(144)");
  const [history, setHistory] = useState<{ expr: string; result: string }[]>([]);
  const [error, setError] = useState<string | null>(null);

  const livePreview = useMemo(() => {
    if (!expr.trim()) return "";
    try {
      return Number(evaluateMathExpr(expr).toPrecision(12)).toString();
    } catch {
      return "";
    }
  }, [expr]);

  const latexPreview = useMemo(() => {
    const tex = exprToLatex(expr);
    if (!tex) return "";
    return livePreview ? `${tex} = ${livePreview}` : tex;
  }, [expr, livePreview]);

  const commitEval = () => {
    if (!expr.trim()) return;
    try {
      const val = Number(evaluateMathExpr(expr).toPrecision(12)).toString();
      setHistory((prev) => [{ expr, result: val }, ...prev].slice(0, 15));
      setExpr(val);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Syntax error");
    }
  };

  const keys = [
    ["(", ")", "sqrt(", "pi"],
    ["7", "8", "9", "/"],
    ["4", "5", "6", "*"],
    ["1", "2", "3", "-"],
    ["0", ".", "^", "+"],
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-8">
      <div className="space-y-4">
        <div className="p-4 rounded-xl bg-subtle border border-line space-y-3">
          {/* Live LaTeX Display */}
          <div className="min-h-[38px] flex items-center justify-between gap-3 pb-2.5 border-b border-line-subtle overflow-x-auto no-scrollbar">
            {error ? (
              <span className="font-mono text-xs text-danger-text-muted">
                {error}
              </span>
            ) : latexPreview ? (
              <MathTex tex={latexPreview} className="text-base text-ink-strong" />
            ) : (
              <span className="text-xs text-ink-faint">Enter an expression below</span>
            )}
            <CopyButton text={livePreview} />
          </div>

          <input
            type="text"
            value={expr}
            onChange={(e) => {
              setExpr(e.target.value);
              setError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                commitEval();
              }
            }}
            placeholder="Type math expression e.g. (2^10) / 4 + sqrt(144)"
            className="w-full bg-transparent font-mono text-sm text-ink-secondary focus:outline-none tabular-nums"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { label: "sin", insert: "sin(" },
            { label: "cos", insert: "cos(" },
            { label: "tan", insert: "tan(" },
            { label: "log₁₀", insert: "log(" },
            { label: "ln", insert: "ln(" },
            { label: "|x|", insert: "abs(" },
            { label: "e", insert: "e" },
          ].map((fn) => (
            <button
              key={fn.label}
              type="button"
              onClick={() => setExpr((prev) => prev + fn.insert)}
              className="px-3 py-1.5 text-xs font-mono bg-subtle hover:bg-hover hover:border-line-strong border border-line rounded-md text-ink-secondary hover:text-ink-strong transition-colors cursor-pointer"
            >
              {fn.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-4 gap-2">
          {keys.flat().map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setExpr((prev) => prev + k)}
              className="h-11 rounded-lg bg-subtle hover:bg-hover hover:border-line-strong border border-line font-mono text-sm font-medium text-ink-strong transition-colors cursor-pointer"
            >
              {k === "*" ? "×" : k === "/" ? "÷" : k === "pi" ? "π" : k === "sqrt(" ? "√" : k}
            </button>
          ))}
          <Button variant="outline" onClick={() => setExpr("")} className="col-span-2 h-11">
            Clear
          </Button>
          <Button
            variant="outline"
            onClick={() => setExpr((prev) => prev.slice(0, -1))}
            className="h-11"
            aria-label="Backspace"
          >
            <Delete className="w-4 h-4" strokeWidth={1.75} />
          </Button>
          <Button variant="primary" onClick={commitEval} className="h-11">
            =
          </Button>
        </div>
      </div>

      <div className="lg:border-l lg:border-line lg:pl-6 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-mono uppercase tracking-wider text-ink-subtle">
            History
          </h3>
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => setHistory([])}
              className="text-xs text-ink-faint hover:text-ink-strong cursor-pointer flex items-center gap-1 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
              Clear
            </button>
          )}
        </div>
        {history.length === 0 ? (
          <p className="text-xs text-ink-faint py-6">
            Press Enter or = to log calculations.
          </p>
        ) : (
          <div className="divide-y divide-line-subtle max-h-[340px] overflow-y-auto">
            {history.map((item, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setExpr(item.result)}
                className="w-full text-left py-2.5 hover:opacity-75 transition-opacity cursor-pointer overflow-x-auto no-scrollbar"
              >
                <div className="text-xs text-ink-muted">
                  <MathTex tex={`${exprToLatex(item.expr)} =`} />
                </div>
                <div className="font-mono text-sm font-semibold text-ink-strong tabular-nums mt-0.5">
                  {item.result}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function PercentageRatioTool() {
  const [pctA, setPctA] = useState("15");
  const [pctB, setPctB] = useState("240");
  const [fromVal, setFromVal] = useState("120");
  const [toVal, setToVal] = useState("156");
  const [w1, setW1] = useState("1920");
  const [h1, setH1] = useState("1080");
  const [targetW, setTargetW] = useState("1280");

  const numA = Number(pctA) || 0;
  const numB = Number(pctB) || 0;
  const pctOf = Number(((numA / 100) * numB).toFixed(4));
  const whatPct = numB !== 0 ? Number(((numA / numB) * 100).toFixed(2)) : 0;

  const f = Number(fromVal) || 0;
  const t = Number(toVal) || 0;
  const pctChange = f !== 0 ? ((t - f) / f) * 100 : 0;

  const nw1 = Math.max(1, Number(w1) || 1);
  const nh1 = Math.max(1, Number(h1) || 1);
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const d = gcd(Math.round(nw1), Math.round(nh1));
  const targetH = Math.round((((Number(targetW) || 0) * nh1) / nw1) * 100) / 100;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <h3 className="text-xs font-mono uppercase tracking-wider text-ink-subtle">
            Percentages
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-ink-muted mb-1.5">X</label>
              <input
                type="number"
                value={pctA}
                onChange={(e) => setPctA(e.target.value)}
                className="w-full h-10 px-3.5 font-mono tabular-nums text-sm bg-subtle border border-line hover:border-line-strong rounded-lg text-ink-strong focus:outline-none focus:border-line-focus transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs text-ink-muted mb-1.5">Y</label>
              <input
                type="number"
                value={pctB}
                onChange={(e) => setPctB(e.target.value)}
                className="w-full h-10 px-3.5 font-mono tabular-nums text-sm bg-subtle border border-line hover:border-line-strong rounded-lg text-ink-strong focus:outline-none focus:border-line-focus transition-colors"
              />
            </div>
          </div>
          <div className="divide-y divide-line-subtle border-t border-line-subtle">
            <div className="py-3 flex items-center justify-between gap-4 text-sm overflow-x-auto no-scrollbar">
              <MathTex
                tex={`\\frac{${numA}}{100} \\times ${numB} = ${pctOf}`}
                className="text-ink-strong"
              />
              <CopyButton text={String(pctOf)} />
            </div>
            <div className="py-3 flex items-center justify-between gap-4 text-sm overflow-x-auto no-scrollbar">
              <MathTex
                tex={`\\frac{${numA}}{${numB}} \\times 100\\% = ${whatPct}\\%`}
                className="text-ink-strong"
              />
              <CopyButton text={`${whatPct}%`} />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-xs font-mono uppercase tracking-wider text-ink-subtle">
            Percent Change
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-ink-muted mb-1.5">From</label>
              <input
                type="number"
                value={fromVal}
                onChange={(e) => setFromVal(e.target.value)}
                className="w-full h-10 px-3.5 font-mono tabular-nums text-sm bg-subtle border border-line hover:border-line-strong rounded-lg text-ink-strong focus:outline-none focus:border-line-focus transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs text-ink-muted mb-1.5">To</label>
              <input
                type="number"
                value={toVal}
                onChange={(e) => setToVal(e.target.value)}
                className="w-full h-10 px-3.5 font-mono tabular-nums text-sm bg-subtle border border-line hover:border-line-strong rounded-lg text-ink-strong focus:outline-none focus:border-line-focus transition-colors"
              />
            </div>
          </div>
          <div className="py-3 border-t border-line-subtle flex items-center justify-between gap-4 overflow-x-auto no-scrollbar">
            <MathTex
              tex={`\\frac{${t} - ${f}}{${f}} \\times 100\\% = ${
                pctChange > 0 ? "+" : ""
              }${pctChange.toFixed(2)}\\%`}
              className="text-sm text-ink-strong"
            />
            <CopyButton text={`${pctChange.toFixed(2)}%`} />
          </div>
        </div>
      </div>

      <div className="pt-6 border-t border-line space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-xs font-mono uppercase tracking-wider text-ink-subtle">
            Aspect Ratio
          </h3>
          <MathTex
            tex={`${nw1} : ${nh1} = ${Math.round(nw1 / d)} : ${Math.round(nh1 / d)}`}
            className="text-xs text-ink-strong"
          />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs text-ink-muted mb-1.5">Width</label>
            <input
              type="number"
              value={w1}
              onChange={(e) => setW1(e.target.value)}
              className="w-full h-10 px-3.5 font-mono tabular-nums text-sm bg-subtle border border-line hover:border-line-strong rounded-lg text-ink-strong focus:outline-none focus:border-line-focus transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs text-ink-muted mb-1.5">Height</label>
            <input
              type="number"
              value={h1}
              onChange={(e) => setH1(e.target.value)}
              className="w-full h-10 px-3.5 font-mono tabular-nums text-sm bg-subtle border border-line hover:border-line-strong rounded-lg text-ink-strong focus:outline-none focus:border-line-focus transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs text-ink-muted mb-1.5">Target Width</label>
            <input
              type="number"
              value={targetW}
              onChange={(e) => setTargetW(e.target.value)}
              className="w-full h-10 px-3.5 font-mono tabular-nums text-sm bg-subtle border border-line hover:border-line-strong rounded-lg text-ink-strong focus:outline-none focus:border-line-focus transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs text-ink-muted mb-1.5">Scaled Height</label>
            <div className="w-full h-10 px-3.5 flex items-center font-mono tabular-nums text-sm font-semibold bg-muted border border-line rounded-lg text-ink-strong">
              {targetH}
            </div>
          </div>
        </div>
        <div className="text-xs text-ink-subtle pt-1">
          <MathTex
            tex={`h_2 = \\frac{${Number(targetW) || 0} \\times ${nh1}}{${nw1}} = ${targetH}`}
          />
        </div>
      </div>
    </div>
  );
}

export function CssScaleCalcTool() {
  const [basePx, setBasePx] = useState("16");
  const [pxInput, setPxInput] = useState("24");
  const [ratio, setRatio] = useState("1.25");

  const base = Math.max(1, Number(basePx) || 16);
  const px = Number(pxInput) || 0;
  const rem = Number((px / base).toFixed(4));
  const pt = Number((px * 0.75).toFixed(2));
  const scaleFactor = Number(ratio) || 1.25;

  const steps = [-2, -1, 0, 1, 2, 3, 4, 5].map((step) => {
    const sizePx = base * Math.pow(scaleFactor, step);
    return {
      step,
      px: sizePx.toFixed(1),
      rem: (sizePx / base).toFixed(3),
    };
  });

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs text-ink-muted mb-1.5">Root Size (px)</label>
          <input
            type="number"
            value={basePx}
            onChange={(e) => setBasePx(e.target.value)}
            className="w-full h-10 px-3.5 font-mono tabular-nums text-sm bg-subtle border border-line hover:border-line-strong rounded-lg text-ink-strong focus:outline-none focus:border-line-focus transition-colors"
          />
        </div>
        <div>
          <label className="block text-xs text-ink-muted mb-1.5">Pixels (px)</label>
          <input
            type="number"
            value={pxInput}
            onChange={(e) => setPxInput(e.target.value)}
            className="w-full h-10 px-3.5 font-mono tabular-nums text-sm bg-subtle border border-line hover:border-line-strong rounded-lg text-ink-strong focus:outline-none focus:border-line-focus transition-colors"
          />
        </div>
        <SelectDropdown
          label="Scale Ratio"
          value={ratio}
          onChange={setRatio}
          options={[
            { value: "1.125", label: "1.125 — Major Second" },
            { value: "1.2", label: "1.200 — Minor Third" },
            { value: "1.25", label: "1.250 — Major Third" },
            { value: "1.333", label: "1.333 — Perfect Fourth" },
            { value: "1.414", label: "1.414 — Augmented Fourth" },
            { value: "1.618", label: "1.618 — Golden Ratio" },
          ]}
        />
      </div>

      <div className="py-4 border-y border-line space-y-4">
        <div className="text-xs text-ink-subtle flex flex-wrap items-center justify-between gap-2">
          <MathTex tex={`\\frac{${px}\\,\\text{px}}{${base}\\,\\text{px}} = ${rem}\\,\\text{rem}`} />
          <MathTex tex={`s_k = ${base} \\cdot ${scaleFactor}^{k}`} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-line-subtle">
          {[
            { label: "REM", val: `${rem}rem` },
            { label: "EM", val: `${rem}em` },
            { label: "Points", val: `${pt}pt` },
          ].map((item) => (
            <div key={item.label} className="flex items-center justify-between gap-2">
              <div>
                <span className="text-2xs font-mono text-ink-faint block">{item.label}</span>
                <span className="font-mono text-base font-semibold text-ink-strong tabular-nums">
                  {item.val}
                </span>
              </div>
              <CopyButton text={item.val} />
            </div>
          ))}
        </div>
      </div>

      <div className="divide-y divide-line-subtle">
        {steps.map((s) => (
          <div key={s.step} className="py-2.5 flex items-center justify-between gap-4">
            <span className="font-mono text-xs text-ink-subtle tabular-nums w-12">
              {s.step >= 0 ? `+${s.step}` : s.step}
            </span>
            <span
              className="flex-1 truncate text-ink-strong font-display font-medium"
              style={{ fontSize: `${Math.min(34, Math.max(11, Number(s.px)))}px` }}
            >
              Type Rhythm
            </span>
            <span className="font-mono text-xs text-ink-muted tabular-nums">
              {s.px}px / {s.rem}rem
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function FinanceCalcTool() {
  const [principal, setPrincipal] = useState("10000");
  const [rate, setRate] = useState("7.5");
  const [years, setYears] = useState("10");
  const [monthly, setMonthly] = useState("250");

  const [cost, setCost] = useState("45");
  const [price, setPrice] = useState("75");

  const p = Math.max(0, Number(principal) || 0);
  const annualRate = Math.max(0, Number(rate) || 0) / 100;
  const r = annualRate / 12;
  const yrs = Math.max(1, Number(years) || 1);
  const n = yrs * 12;
  const m = Math.max(0, Number(monthly) || 0);

  const futureValue =
    r === 0
      ? p + m * n
      : p * Math.pow(1 + r, n) + m * ((Math.pow(1 + r, n) - 1) / r);
  const totalContributed = p + m * n;
  const totalInterest = futureValue - totalContributed;

  const cVal = Number(cost) || 0;
  const pVal = Number(price) || 0;
  const profit = pVal - cVal;
  const margin = pVal > 0 ? (profit / pVal) * 100 : 0;
  const markup = cVal > 0 ? (profit / cVal) * 100 : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-mono uppercase tracking-wider text-ink-subtle">
            Compound Interest
          </h3>
          <MathTex
            tex={`A = P\\left(1 + \\frac{r}{12}\\right)^{12t} + \\text{PMT}\\frac{\\left(1 + \\frac{r}{12}\\right)^{12t} - 1}{\\frac{r}{12}}`}
            className="text-2xs text-ink-subtle hidden sm:inline"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-ink-muted mb-1.5">Principal ($)</label>
            <input
              type="number"
              value={principal}
              onChange={(e) => setPrincipal(e.target.value)}
              className="w-full h-10 px-3.5 font-mono tabular-nums text-sm bg-subtle border border-line hover:border-line-strong rounded-lg text-ink-strong focus:outline-none focus:border-line-focus transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs text-ink-muted mb-1.5">Monthly Add ($)</label>
            <input
              type="number"
              value={monthly}
              onChange={(e) => setMonthly(e.target.value)}
              className="w-full h-10 px-3.5 font-mono tabular-nums text-sm bg-subtle border border-line hover:border-line-strong rounded-lg text-ink-strong focus:outline-none focus:border-line-focus transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs text-ink-muted mb-1.5">Annual Rate (%)</label>
            <input
              type="number"
              step="0.1"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              className="w-full h-10 px-3.5 font-mono tabular-nums text-sm bg-subtle border border-line hover:border-line-strong rounded-lg text-ink-strong focus:outline-none focus:border-line-focus transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs text-ink-muted mb-1.5">Years</label>
            <input
              type="number"
              value={years}
              onChange={(e) => setYears(e.target.value)}
              className="w-full h-10 px-3.5 font-mono tabular-nums text-sm bg-subtle border border-line hover:border-line-strong rounded-lg text-ink-strong focus:outline-none focus:border-line-focus transition-colors"
            />
          </div>
        </div>

        <div className="divide-y divide-line-subtle border-t border-line-subtle pt-1">
          <div className="py-3 flex justify-between items-center">
            <span className="text-sm text-ink-subtle">Future Balance</span>
            <span className="font-mono text-lg font-semibold text-ink-strong tabular-nums">
              ${futureValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </span>
          </div>
          <div className="py-2.5 flex justify-between text-sm">
            <span className="text-ink-subtle">Contributed</span>
            <span className="font-mono text-ink-strong tabular-nums">
              ${totalContributed.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </span>
          </div>
          <div className="py-2.5 flex justify-between text-sm">
            <span className="text-ink-subtle">Interest Earned</span>
            <span className="font-mono text-ink-strong tabular-nums">
              ${totalInterest.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-mono uppercase tracking-wider text-ink-subtle">
            Margin & Markup
          </h3>
          <MathTex
            tex={`\\text{Margin} = \\frac{P - C}{P}`}
            className="text-2xs text-ink-subtle"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-ink-muted mb-1.5">Unit Cost ($)</label>
            <input
              type="number"
              value={cost}
              onChange={(e) => setCost(e.target.value)}
              className="w-full h-10 px-3.5 font-mono tabular-nums text-sm bg-subtle border border-line hover:border-line-strong rounded-lg text-ink-strong focus:outline-none focus:border-line-focus transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs text-ink-muted mb-1.5">Sale Price ($)</label>
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full h-10 px-3.5 font-mono tabular-nums text-sm bg-subtle border border-line hover:border-line-strong rounded-lg text-ink-strong focus:outline-none focus:border-line-focus transition-colors"
            />
          </div>
        </div>

        <div className="divide-y divide-line-subtle border-t border-line-subtle pt-1">
          <div className="py-2.5 flex justify-between text-sm">
            <span className="text-ink-subtle">Gross Profit</span>
            <span className="font-mono font-semibold text-ink-strong tabular-nums">
              ${profit.toFixed(2)}
            </span>
          </div>
          <div className="py-2.5 flex justify-between text-sm">
            <span className="text-ink-subtle">Gross Margin</span>
            <span className="font-mono font-semibold text-ink-strong tabular-nums">
              {margin.toFixed(1)}%
            </span>
          </div>
          <div className="py-2.5 flex justify-between text-sm">
            <span className="text-ink-subtle">Markup</span>
            <span className="font-mono font-semibold text-ink-strong tabular-nums">
              {markup.toFixed(1)}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CalculatorsSuite({ toolId }: { toolId: string }) {
  switch (toolId) {
    case "percentage-ratio":
      return <PercentageRatioTool />;
    case "css-scale-calc":
      return <CssScaleCalcTool />;
    case "finance-calc":
      return <FinanceCalcTool />;
    default:
      return <ScientificCalcTool />;
  }
}
