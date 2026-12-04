import React, { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "./Button";

interface CopyButtonProps {
  text: string;
  label?: string;
  size?: "sm" | "md";
  variant?: "secondary" | "outline" | "primary";
  className?: string;
}

export function CopyButton({
  text,
  label = "Copy",
  size = "sm",
  variant = "outline",
  className = "",
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // fallback
    }
  };

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      onClick={handleCopy}
      disabled={!text}
      className={className}
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5" strokeWidth={1.75} />
          Copied
        </>
      ) : (
        <>
          <Copy className="w-3.5 h-3.5" strokeWidth={1.75} />
          {label}
        </>
      )}
    </Button>
  );
}
