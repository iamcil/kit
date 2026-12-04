import React from "react";
import { KEYBINDS } from "../lib/constants";

export function KeybindsPage() {
  const categories = ["Navigation", "Interface"] as const;

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <h1 className="font-display text-2xl font-bold text-ink-strong tracking-tight">
        Keybinds
      </h1>

      {categories.map((cat) => {
        const items = KEYBINDS.filter((k) => k.category === cat);
        return (
          <section key={cat} className="space-y-2">
            <h2 className="text-xs font-mono uppercase tracking-wider text-ink-subtle pb-2 border-b border-line">
              {cat}
            </h2>
            <div className="divide-y divide-line-subtle">
              {items.map((item, idx) => (
                <div
                  key={idx}
                  className="py-3 flex items-center justify-between gap-4"
                >
                  <span className="text-sm text-ink-secondary">
                    {item.description}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {item.keys.map((key) => (
                      <kbd
                        key={key}
                        className="px-2 py-0.5 font-mono text-2xs bg-subtle border border-line-strong rounded-sm text-ink-strong tabular-nums"
                      >
                        {key}
                      </kbd>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
