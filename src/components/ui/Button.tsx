import React from "react";

export type ButtonVariant = "primary" | "secondary" | "outline" | "danger";
export type ButtonSize = "sm" | "md";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: React.ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...rest
}: ButtonProps) {
  const sizeClasses =
    size === "sm"
      ? "px-3 py-1.5 text-xs rounded-md"
      : "px-4 py-2 text-sm rounded-lg";

  const variantClasses: Record<ButtonVariant, string> = {
    primary:
      "bg-accent text-accent-fg hover:bg-accent-hover border border-transparent font-medium",
    secondary:
      "bg-surface text-ink-primary hover:bg-hover hover:border-line-strong border border-line font-medium",
    outline:
      "bg-transparent text-ink-secondary hover:bg-hover hover:border-line-strong hover:text-ink-strong border border-line font-medium",
    danger:
      "bg-danger-bg-soft text-danger-text hover:bg-danger-bg-hover border border-danger-border font-medium",
  };

  return (
    <button
      className={`inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${sizeClasses} ${variantClasses[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
