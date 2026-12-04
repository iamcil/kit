import React, { useMemo } from "react";
import katex from "katex";

interface MathTexProps {
  tex: string;
  displayMode?: boolean;
  className?: string;
}

export function MathTex({
  tex,
  displayMode = false,
  className = "",
}: MathTexProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, {
        displayMode,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return tex;
    }
  }, [tex, displayMode]);

  return (
    <span
      className={`kit-math ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/**
 * Converts a plain math expression (e.g. "(128 * 3.5) + sqrt(144)")
 * into readable LaTeX for KaTeX rendering.
 */
export function exprToLatex(expr: string): string {
  let s = expr.trim();
  if (!s) return "";

  // Functions
  s = s.replace(/\bsqrt\(([^()]+)\)/gi, "\\sqrt{$1}");
  s = s.replace(/\babs\(([^()]+)\)/gi, "\\left|$1\\right|");
  s = s.replace(/\bsin\(/gi, "\\sin(");
  s = s.replace(/\bcos\(/gi, "\\cos(");
  s = s.replace(/\btan\(/gi, "\\tan(");
  s = s.replace(/\blog\(/gi, "\\log_{10}(");
  s = s.replace(/\bln\(/gi, "\\ln(");
  s = s.replace(/\bpi\b/gi, "\\pi");

  // Simple fractions: number/ident or (group) divided by number/ident
  s = s.replace(
    /(\([^()]+\)|[0-9.]+|\\pi|[a-zA-Z]+)\s*\/\s*(\([^()]+\)|[0-9.]+|\\pi|[a-zA-Z]+)/g,
    (_, num, den) => {
      const cleanNum = num.startsWith("(") && num.endsWith(")") ? num.slice(1, -1) : num;
      const cleanDen = den.startsWith("(") && den.endsWith(")") ? den.slice(1, -1) : den;
      return `\\frac{${cleanNum}}{${cleanDen}}`;
    }
  );

  // Exponents: x^2 or x^(a+b)
  s = s.replace(/\^\(([^()]+)\)/g, "^{$1}");
  s = s.replace(/\^([0-9a-zA-Z.-]+)/g, "^{$1}");

  // Multiplication
  s = s.replace(/\*/g, " \\times ");

  return s;
}
