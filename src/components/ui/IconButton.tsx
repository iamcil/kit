import React from "react";

export type IconButtonVariant = "outline" | "surface" | "ghost" | "solid";
export type IconButtonSize = "xs" | "sm" | "md";

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  children: React.ReactNode;
}

export function IconButton({
  variant = "outline",
  size = "md",
  className = "",
  children,
  ...rest
}: IconButtonProps) {
  const sizeClasses: Record<IconButtonSize, string> = {
    xs: "w-6 h-6 rounded-md",
    sm: "w-8 h-8 rounded-md",
    md: "w-10 h-10 rounded-lg",
  };

  const variantClasses: Record<IconButtonVariant, string> = {
    outline:
      "bg-subtle text-ink-secondary hover:bg-hover hover:border-line-strong hover:text-ink-strong border border-line",
    surface:
      "bg-surface text-ink-secondary hover:bg-hover hover:border-line-strong hover:text-ink-strong border border-line",
    ghost:
      "bg-transparent text-ink-muted hover:bg-hover hover:text-ink-strong border border-transparent",
    solid:
      "bg-accent text-accent-fg hover:bg-accent-hover border border-transparent",
  };

  return (
    <button
      className={`inline-flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
