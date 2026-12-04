import React, { useMemo, useState } from "react";
import { AlertBanner } from "../../components/ui/AlertBanner";
import { Button } from "../../components/ui/Button";
import { CopyButton } from "../../components/ui/CopyButton";
import { SelectDropdown } from "../../components/ui/SelectDropdown";
import { RichTextStudio } from "./RichTextStudio";

function sortKeysDeep(val: unknown): unknown {
  if (Array.isArray(val)) return val.map(sortKeysDeep);
  if (val && typeof val === "object") {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(val as Record<string, unknown>).sort()) {
      sorted[key] = sortKeysDeep((val as Record<string, unknown>)[key]);
    }
    return sorted;
  }
  return val;
}

function jsonToCsv(data: unknown): string {
  const arr = Array.isArray(data) ? data : [data];
  if (arr.length === 0 || typeof arr[0] !== "object" || arr[0] === null) {
    throw new Error("CSV conversion requires a JSON array of objects.");
  }
  const headers = Array.from(
    new Set(arr.flatMap((row) => (row && typeof row === "object" ? Object.keys(row) : [])))
  );
  const escapeCsv = (v: unknown) => {
    const s = v === null || v === undefined ? "" : typeof v === "object" ? JSON.stringify(v) : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [
    headers.map(escapeCsv).join(","),
    ...arr.map((row) =>
      headers.map((h) => escapeCsv((row as Record<string, unknown>)[h])).join(",")
    ),
  ];
  return lines.join("\n");
}

export function JsonFormatterTool() {
  const [input, setInput] = useState(
    `{\n  "kit": "monochrome",\n  "features": ["converters", "calculators", "generators", "formatters", "time"],\n  "static": true\n}`
  );
  const [indent, setIndent] = useState("2");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);

  const runFormat = (mode: "pretty" | "minify" | "sort" | "csv") => {
    try {
      const parsed = JSON.parse(input);
      setError(null);
      if (mode === "minify") setOutput(JSON.stringify(parsed));
      else if (mode === "sort") setOutput(JSON.stringify(sortKeysDeep(parsed), null, Number(indent)));
      else if (mode === "csv") setOutput(jsonToCsv(parsed));
      else setOutput(JSON.stringify(parsed, null, Number(indent)));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Invalid JSON");
    }
  };

  const validity = useMemo(() => {
    if (!input.trim()) return "Empty";
    try {
      const p = JSON.parse(input);
      const size = new Blob([input]).size;
      return Array.isArray(p)
        ? `Array (${p.length}) · ${size} B`
        : typeof p === "object" && p !== null
        ? `Object (${Object.keys(p).length} keys) · ${size} B`
        : `${typeof p} · ${size} B`;
    } catch {
      return "Invalid JSON";
    }
  }, [input]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="primary" size="sm" onClick={() => runFormat("pretty")}>
            Beautify
          </Button>
          <Button variant="outline" size="sm" onClick={() => runFormat("minify")}>
            Minify
          </Button>
          <Button variant="outline" size="sm" onClick={() => runFormat("sort")}>
            Sort Keys
          </Button>
          <Button variant="outline" size="sm" onClick={() => runFormat("csv")}>
            To CSV
          </Button>
        </div>
        <div className="flex items-center gap-3">
          <SelectDropdown
            value={indent}
            onChange={setIndent}
            options={[
              { value: "2", label: "2 spaces" },
              { value: "4", label: "4 spaces" },
            ]}
            className="w-28"
          />
          <span className="font-mono text-xs text-ink-subtle tabular-nums">
            {validity}
          </span>
        </div>
      </div>

      {error && <AlertBanner variant="danger" message={error} />}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <span className="text-xs text-ink-muted block">Input</span>
          <textarea
            rows={14}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full p-3.5 font-mono text-xs leading-relaxed bg-subtle border border-line rounded-lg text-ink-strong focus:outline-none focus:border-line-focus"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs text-ink-muted">Output</span>
            <CopyButton text={output || input} />
          </div>
          <textarea
            readOnly
            rows={14}
            value={output}
            placeholder="Formatted output..."
            className="w-full p-3.5 font-mono text-xs leading-relaxed bg-muted border border-line rounded-lg text-ink-strong focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}

function formatSql(raw: string): string {
  const keywords = [
    "SELECT", "FROM", "WHERE", "AND", "OR", "INNER JOIN", "LEFT JOIN",
    "RIGHT JOIN", "JOIN", "ON", "GROUP BY", "ORDER BY", "HAVING", "LIMIT",
    "INSERT INTO", "VALUES", "UPDATE", "SET", "DELETE FROM",
  ];
  let out = raw.replace(/\s+/g, " ").trim();
  for (const kw of keywords) {
    const regex = new RegExp(`\\b${kw}\\b`, "gi");
    out = out.replace(regex, `\n${kw}`);
  }
  return out
    .replace(/,/g, ",\n  ")
    .replace(/^\n+/, "")
    .split("\n")
    .map((l) => l.trimEnd())
    .join("\n");
}

function formatCss(raw: string): string {
  return raw
    .replace(/\s+/g, " ")
    .replace(/\{/g, " {\n  ")
    .replace(/;/g, ";\n  ")
    .replace(/\}/g, "\n}\n\n")
    .replace(/\n  \n\}/g, "\n}")
    .trim();
}

function formatXmlHtml(raw: string): string {
  const tokens = raw.replace(/>\s*</g, ">\n<").split("\n");
  let indent = 0;
  const lines: string[] = [];
  for (const token of tokens) {
    const t = token.trim();
    if (!t) continue;
    if (/^<\/.+>/.test(t)) indent = Math.max(0, indent - 1);
    lines.push("  ".repeat(indent) + t);
    if (/^<[^/!?][^>]*[^/]>$/.test(t) && !/<\/[^>]+>$/.test(t)) {
      indent++;
    }
  }
  return lines.join("\n");
}

export function CodeFormatterTool() {
  const [lang, setLang] = useState<"sql" | "html" | "css">("sql");
  const [input, setInput] = useState(
    "select id, title, category from tools where category = 'formatters' and active = 1 order by title limit 10;"
  );
  const [output, setOutput] = useState("");

  const handleLangChange = (next: string) => {
    const l = next as "sql" | "html" | "css";
    setLang(l);
    if (l === "sql") {
      setInput("select id, title, category from tools where category = 'formatters' order by title;");
    } else if (l === "html") {
      setInput("<section class=\"card\"><h2>Kit</h2><p>Monochrome utilities.</p></section>");
    } else {
      setInput(".card{background:#fff;border:1px solid #e5e5e5;padding:24px;}");
    }
    setOutput("");
  };

  const beautify = () => {
    if (lang === "sql") setOutput(formatSql(input));
    else if (lang === "css") setOutput(formatCss(input));
    else setOutput(formatXmlHtml(input));
  };

  const minify = () => {
    setOutput(input.replace(/\s+/g, " ").replace(/\s*([{}:;,>])\s*/g, "$1").trim());
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <SelectDropdown
            value={lang}
            onChange={handleLangChange}
            options={[
              { value: "sql", label: "SQL" },
              { value: "html", label: "HTML / XML" },
              { value: "css", label: "CSS" },
            ]}
            className="w-36"
          />
          <Button variant="primary" size="sm" onClick={beautify}>
            Format
          </Button>
          <Button variant="outline" size="sm" onClick={minify}>
            Minify
          </Button>
        </div>
        <CopyButton text={output || input} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <textarea
          rows={13}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="w-full p-3.5 font-mono text-xs leading-relaxed bg-subtle border border-line rounded-lg text-ink-strong focus:outline-none focus:border-line-focus"
        />
        <textarea
          readOnly
          rows={13}
          value={output}
          placeholder="Formatted output..."
          className="w-full p-3.5 font-mono text-xs leading-relaxed bg-muted border border-line rounded-lg text-ink-strong focus:outline-none"
        />
      </div>
    </div>
  );
}

function decodeJwtPart(segment: string): string {
  const padded = segment.replace(/-/g, "+").replace(/_/g, "/");
  const json = decodeURIComponent(
    atob(padded)
      .split("")
      .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
      .join("")
  );
  return JSON.stringify(JSON.parse(json), null, 2);
}

export function EncoderJwtTool() {
  const [mode, setMode] = useState<"base64" | "url" | "html" | "jwt">("base64");
  const [input, setInput] = useState("Hello from Kit!");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);

  const runEncode = () => {
    try {
      setError(null);
      if (mode === "base64") {
        const bytes = new TextEncoder().encode(input);
        const bin = Array.from(bytes, (b) => String.fromCharCode(b)).join("");
        setOutput(btoa(bin));
      } else if (mode === "url") {
        setOutput(encodeURIComponent(input));
      } else if (mode === "html") {
        setOutput(
          input
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
        );
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Encoding failed");
    }
  };

  const runDecode = () => {
    try {
      setError(null);
      if (mode === "base64") {
        const bin = atob(input.trim());
        const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
        setOutput(new TextDecoder().decode(bytes));
      } else if (mode === "url") {
        setOutput(decodeURIComponent(input));
      } else if (mode === "html") {
        const doc = new DOMParser().parseFromString(input, "text/html");
        setOutput(doc.documentElement.textContent ?? "");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Decoding failed");
    }
  };

  const jwtParsed = useMemo(() => {
    if (mode !== "jwt") return null;
    const parts = input.trim().split(".");
    if (parts.length < 2) return { error: "Paste a 3-part JWT token (header.payload.signature)" };
    try {
      return {
        header: decodeJwtPart(parts[0]),
        payload: decodeJwtPart(parts[1]),
      };
    } catch {
      return { error: "Unable to decode Base64URL JWT segments" };
    }
  }, [mode, input]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-lg bg-subtle border border-line">
          {(["base64", "url", "html", "jwt"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                setError(null);
                if (m === "jwt") {
                  setInput(
                    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJraXQtMDEiLCJuYW1lIjoiS2l0IFVzZXIiLCJpYXQiOjE3MzAwMDAwMDB9.signature_placeholder"
                  );
                }
              }}
              className={`px-3 py-1.5 text-xs font-mono uppercase rounded-md transition-colors cursor-pointer ${
                mode === m
                  ? "bg-elevated text-ink-strong"
                  : "text-ink-muted hover:text-ink-strong"
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        {mode !== "jwt" && (
          <div className="flex items-center gap-2">
            <Button variant="primary" size="sm" onClick={runEncode}>
              Encode
            </Button>
            <Button variant="outline" size="sm" onClick={runDecode}>
              Decode
            </Button>
          </div>
        )}
      </div>

      {error && <AlertBanner variant="danger" message={error} />}

      {mode === "jwt" ? (
        <div className="space-y-4">
          <textarea
            rows={4}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste JWT token..."
            className="w-full p-3.5 font-mono text-xs bg-subtle border border-line rounded-lg text-ink-strong focus:outline-none focus:border-line-focus"
          />
          {jwtParsed && "error" in jwtParsed ? (
            <AlertBanner variant="neutral" message={jwtParsed.error ?? ""} />
          ) : (
            jwtParsed && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-ink-subtle">Header</span>
                    <CopyButton text={jwtParsed.header} />
                  </div>
                  <pre className="p-3.5 rounded-lg bg-muted border border-line font-mono text-xs text-ink-strong overflow-x-auto">
                    {jwtParsed.header}
                  </pre>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-ink-subtle">Payload</span>
                    <CopyButton text={jwtParsed.payload} />
                  </div>
                  <pre className="p-3.5 rounded-lg bg-muted border border-line font-mono text-xs text-ink-strong overflow-x-auto">
                    {jwtParsed.payload}
                  </pre>
                </div>
              </div>
            )
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <textarea
            rows={10}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full p-3.5 font-mono text-xs bg-subtle border border-line rounded-lg text-ink-strong focus:outline-none focus:border-line-focus"
          />
          <div className="space-y-1.5">
            <div className="flex justify-end">
              <CopyButton text={output} />
            </div>
            <textarea
              readOnly
              rows={9}
              value={output}
              placeholder="Output..."
              className="w-full p-3.5 font-mono text-xs bg-muted border border-line rounded-lg text-ink-strong focus:outline-none"
            />
          </div>
        </div>
      )}
    </div>
  );
}

export function DiffCaseTool() {
  const [left, setLeft] = useState("alpha\nbeta\ngamma\ndelta");
  const [right, setRight] = useState("alpha\nbeta-two\ngamma\nepsilon");
  const [caseInput, setCaseInput] = useState("kit monochrome utility suite");

  const diffRows = useMemo(() => {
    const a = left.split("\n");
    const b = right.split("\n");
    const maxLen = Math.max(a.length, b.length);
    const rows: { line: number; a?: string; b?: string; status: "same" | "changed" }[] = [];
    for (let i = 0; i < maxLen; i++) {
      rows.push({
        line: i + 1,
        a: a[i],
        b: b[i],
        status: a[i] === b[i] ? "same" : "changed",
      });
    }
    return rows;
  }, [left, right]);

  const words = caseInput
    .trim()
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .split(/[\s_-]+/)
    .filter(Boolean);

  const cases = [
    {
      label: "camelCase",
      val: words
        .map((w, i) =>
          i === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
        )
        .join(""),
    },
    {
      label: "PascalCase",
      val: words.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(""),
    },
    { label: "snake_case", val: words.map((w) => w.toLowerCase()).join("_") },
    { label: "kebab-case", val: words.map((w) => w.toLowerCase()).join("-") },
    { label: "CONSTANT_CASE", val: words.map((w) => w.toUpperCase()).join("_") },
    {
      label: "Title Case",
      val: words.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" "),
    },
  ];

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h3 className="text-xs font-mono uppercase tracking-wider text-ink-subtle">
          Line Diff
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <textarea
            rows={5}
            value={left}
            onChange={(e) => setLeft(e.target.value)}
            placeholder="Original..."
            className="w-full p-3 font-mono text-xs bg-subtle border border-line rounded-lg text-ink-strong focus:outline-none focus:border-line-focus"
          />
          <textarea
            rows={5}
            value={right}
            onChange={(e) => setRight(e.target.value)}
            placeholder="Modified..."
            className="w-full p-3 font-mono text-xs bg-subtle border border-line rounded-lg text-ink-strong focus:outline-none focus:border-line-focus"
          />
        </div>
        <div className="border border-line rounded-lg overflow-hidden divide-y divide-line-subtle">
          {diffRows.map((r) => (
            <div
              key={r.line}
              className={`grid grid-cols-[44px_1fr_1fr] text-xs font-mono ${
                r.status === "changed" ? "bg-danger-bg-soft" : "bg-faint"
              }`}
            >
              <span className="px-2.5 py-2 text-ink-faint border-r border-line-subtle tabular-nums">
                {r.line}
              </span>
              <span className="px-3 py-2 border-r border-line-subtle text-ink-primary truncate">
                {r.a ?? ""}
              </span>
              <span className="px-3 py-2 text-ink-strong truncate">
                {r.b ?? ""}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-6 border-t border-line space-y-4">
        <h3 className="text-xs font-mono uppercase tracking-wider text-ink-subtle">
          Case Transformer
        </h3>
        <input
          type="text"
          value={caseInput}
          onChange={(e) => setCaseInput(e.target.value)}
          className="w-full h-10 px-3.5 text-sm bg-subtle border border-line rounded-lg text-ink-strong focus:outline-none focus:border-line-focus"
        />
        <div className="divide-y divide-line-subtle border-t border-line-subtle">
          {cases.map((c) => (
            <div
              key={c.label}
              className="py-2.5 flex items-center justify-between gap-4"
            >
              <span className="font-mono text-xs text-ink-subtle w-32 shrink-0">
                {c.label}
              </span>
              <span className="font-mono text-xs text-ink-strong flex-1 truncate">
                {c.val || "—"}
              </span>
              <CopyButton text={c.val} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function FormattersSuite({ toolId }: { toolId: string }) {
  switch (toolId) {
    case "rich-text-studio":
      return <RichTextStudio />;
    case "code-formatter":
      return <CodeFormatterTool />;
    case "encoder-jwt":
      return <EncoderJwtTool />;
    case "diff-case":
      return <DiffCaseTool />;
    default:
      return <JsonFormatterTool />;
  }
}
