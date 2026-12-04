import React from "react";
import { Minus, Plus, RotateCcw } from "lucide-react";
import type { ThemeMode } from "../lib/storage";
import { IconButton } from "../components/ui/IconButton";

interface SettingsPageProps {
  theme: ThemeMode;
  onChangeTheme: (theme: ThemeMode) => void;
  zoom: number;
  onChangeZoom: (zoom: number) => void;
}

export function SettingsPage({
  theme,
  onChangeTheme,
  zoom,
  onChangeZoom,
}: SettingsPageProps) {
  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <h1 className="font-display text-2xl font-bold text-ink-strong tracking-tight">
        Settings
      </h1>

      <div className="divide-y divide-line border-t border-line">
        <div className="py-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-ink-strong">Appearance</p>
            <p className="text-xs text-ink-subtle mt-0.5">
              Choose Light paper or Dark matte ink.
            </p>
          </div>
          <div className="inline-flex p-1 rounded-lg bg-subtle border border-line">
            {(["light", "dark"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onChangeTheme(mode)}
                className={`px-4 py-1.5 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer ${
                  theme === mode
                    ? "bg-elevated text-ink-strong"
                    : "text-ink-muted hover:text-ink-strong"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className="py-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-ink-strong">Interface Zoom</p>
            <p className="text-xs text-ink-subtle mt-0.5">
              Scale the workspace between 70% and 180%.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <IconButton
              variant="outline"
              size="sm"
              onClick={() => onChangeZoom(Math.max(0.7, Number((zoom - 0.1).toFixed(2))))}
              aria-label="Zoom out"
            >
              <Minus className="w-3.5 h-3.5" strokeWidth={1.75} />
            </IconButton>
            <span className="font-mono text-xs text-ink-strong tabular-nums w-14 text-center">
              {Math.round(zoom * 100)}%
            </span>
            <IconButton
              variant="outline"
              size="sm"
              onClick={() => onChangeZoom(Math.min(1.8, Number((zoom + 0.1).toFixed(2))))}
              aria-label="Zoom in"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
            </IconButton>
            <IconButton
              variant="ghost"
              size="sm"
              onClick={() => onChangeZoom(1)}
              aria-label="Reset zoom"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
            </IconButton>
          </div>
        </div>
      </div>
    </div>
  );
}
