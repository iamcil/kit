import React from "react";

interface StatusBadgeProps {
  children: React.ReactNode;
  bordered?: boolean;
  className?: string;
}

export function StatusBadge({
  children,
  bordered = true,
  className = "",
}: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center font-mono text-2xs tabular-nums leading-none ${
        bordered
          ? "px-2 py-1 rounded-sm bg-muted border border-line text-ink-muted"
          : "text-ink-subtle"
      } ${className}`}
    >
      {children}
    </span>
  );
}
