import React from "react";
import { AlertCircle, Info, RotateCw } from "lucide-react";
import { Button } from "./Button";

interface AlertBannerProps {
  variant?: "neutral" | "danger" | "retry";
  title?: string;
  message: string;
  onRetry?: () => void;
  className?: string;
}

export function AlertBanner({
  variant = "neutral",
  title,
  message,
  onRetry,
  className = "",
}: AlertBannerProps) {
  if (variant === "danger") {
    return (
      <div
        className={`flex items-start gap-3 p-4 rounded-xl bg-danger-bg border border-danger-border text-danger-text ${className}`}
      >
        <AlertCircle
          className="w-4 h-4 text-danger-icon shrink-0 mt-0.5"
          strokeWidth={1.75}
        />
        <div className="text-sm leading-relaxed">
          {title && <p className="font-semibold mb-0.5">{title}</p>}
          <p>{message}</p>
        </div>
      </div>
    );
  }

  if (variant === "retry") {
    return (
      <div
        className={`flex items-center justify-between gap-4 p-4 rounded-xl bg-faint border border-line ${className}`}
      >
        <div className="flex items-start gap-3">
          <AlertCircle
            className="w-4 h-4 text-ink-muted shrink-0 mt-0.5"
            strokeWidth={1.75}
          />
          <div className="text-sm text-ink-secondary">
            {title && <p className="font-medium text-ink-strong">{title}</p>}
            <p>{message}</p>
          </div>
        </div>
        {onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry}>
            <RotateCw className="w-3.5 h-3.5" strokeWidth={1.75} />
            Retry
          </Button>
        )}
      </div>
    );
  }

  return (
    <div
      className={`flex items-start gap-3 p-4 rounded-xl bg-muted border border-line text-ink-secondary ${className}`}
    >
      <Info className="w-4 h-4 text-ink-muted shrink-0 mt-0.5" strokeWidth={1.75} />
      <div className="text-sm leading-relaxed">
        {title && <p className="font-medium text-ink-strong mb-0.5">{title}</p>}
        <p>{message}</p>
      </div>
    </div>
  );
}
