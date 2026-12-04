import React, { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectDropdownProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  label?: string;
  className?: string;
}

export function SelectDropdown({
  value,
  onChange,
  options,
  label,
  className = "",
}: SelectDropdownProps) {
  const [open, setOpen] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedIdx = options.findIndex((o) => o.value === value);
  const selected = options[selectedIdx] ?? options[0];

  useEffect(() => {
    if (!open) return;
    setHighlightIdx(selectedIdx >= 0 ? selectedIdx : 0);

    const onDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("mousedown", onDown);
    return () => window.removeEventListener("mousedown", onDown);
  }, [open, selectedIdx]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }

    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightIdx((i) => (i + 1) % options.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightIdx((i) => (i - 1 + options.length) % options.length);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const opt = options[highlightIdx];
      if (opt) {
        onChange(opt.value);
        setOpen(false);
      }
    }
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {label && (
        <span className="block text-xs text-ink-muted mb-1.5">{label}</span>
      )}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        onKeyDown={handleKeyDown}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`w-full h-10 px-3.5 flex items-center justify-between gap-2.5 text-sm bg-subtle border rounded-lg text-ink-primary transition-colors cursor-pointer focus:outline-none ${
          open
            ? "border-line-focus"
            : "border-line hover:border-line-strong focus:border-line-focus"
        }`}
      >
        <span className="truncate">{selected?.label}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-ink-subtle shrink-0 transition-transform duration-150 ${
            open ? "rotate-180 text-ink-strong" : ""
          }`}
          strokeWidth={1.75}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute z-40 mt-1.5 w-full min-w-[160px] max-h-64 overflow-y-auto bg-surface border border-line rounded-lg py-1"
        >
          {options.map((opt, idx) => {
            const active = opt.value === value;
            const highlighted = idx === highlightIdx;
            return (
              <li
                key={opt.value}
                role="option"
                aria-selected={active}
                onMouseEnter={() => setHighlightIdx(idx)}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`flex items-center justify-between gap-2 px-3 py-2 text-xs cursor-pointer transition-colors ${
                  active
                    ? "bg-hover-strong text-ink-strong font-medium"
                    : highlighted
                    ? "bg-hover text-ink-strong"
                    : "text-ink-muted hover:bg-hover hover:text-ink-strong"
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {active && (
                  <Check className="w-3.5 h-3.5 text-ink-strong shrink-0" strokeWidth={1.75} />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
