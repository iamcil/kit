import React, { useEffect, useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { CopyButton } from "../../components/ui/CopyButton";
import { SelectDropdown } from "../../components/ui/SelectDropdown";
import { MathTex } from "../../components/ui/MathTex";

function makeUlidLike(): string {
  const ENCODING = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
  let now = Date.now();
  let timePart = "";
  for (let i = 0; i < 10; i++) {
    timePart = ENCODING[now % 32] + timePart;
    now = Math.floor(now / 32);
  }
  const randBytes = new Uint8Array(16);
  crypto.getRandomValues(randBytes);
  let randPart = "";
  for (let i = 0; i < 16; i++) {
    randPart += ENCODING[randBytes[i] % 32];
  }
  return timePart + randPart;
}

function makeToken(len = 24): string {
  const alphabet =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-";
  const bytes = new Uint8Array(len);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

export function IdSlugGenTool() {
  const [kind, setKind] = useState("uuid");
  const [count, setCount] = useState("5");
  const [ids, setIds] = useState<string[]>([]);
  const [slugText, setSlugText] = useState("Kit Monochrome Utility Suite");

  const regenerate = (targetKind = kind, targetCount = Number(count) || 5) => {
    const n = Math.min(50, Math.max(1, targetCount));
    const list: string[] = [];
    for (let i = 0; i < n; i++) {
      if (targetKind === "uuid") list.push(crypto.randomUUID());
      else if (targetKind === "ulid") list.push(makeUlidLike());
      else list.push(makeToken(24));
    }
    setIds(list);
  };

  useEffect(() => {
    regenerate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, count]);

  const slugOutput = slugText
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="grid grid-cols-2 gap-3 flex-1 min-w-[240px]">
            <SelectDropdown
              label="Format"
              value={kind}
              onChange={setKind}
              options={[
                { value: "uuid", label: "UUID v4" },
                { value: "ulid", label: "ULID" },
                { value: "token", label: "Token (24-char)" },
              ]}
            />
            <SelectDropdown
              label="Count"
              value={count}
              onChange={setCount}
              options={[
                { value: "1", label: "1" },
                { value: "5", label: "5" },
                { value: "10", label: "10" },
                { value: "25", label: "25" },
              ]}
            />
          </div>
          <div className="flex items-center gap-2">
            <Button variant="primary" onClick={() => regenerate()}>
              <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.75} />
              Regenerate
            </Button>
            <CopyButton text={ids.join("\n")} label="Copy All" size="md" />
          </div>
        </div>

        <div className="divide-y divide-line-subtle border-t border-line-subtle">
          {ids.map((id, i) => (
            <div
              key={`${id}-${i}`}
              className="py-2.5 flex items-center justify-between gap-3"
            >
              <span className="font-mono text-sm text-ink-strong tabular-nums truncate">
                {id}
              </span>
              <CopyButton text={id} />
            </div>
          ))}
        </div>
      </div>

      <div className="pt-6 border-t border-line space-y-3">
        <h3 className="text-xs font-mono uppercase tracking-wider text-ink-subtle">
          URL Slug
        </h3>
        <input
          type="text"
          value={slugText}
          onChange={(e) => setSlugText(e.target.value)}
          placeholder="Enter text to slugify..."
          className="w-full h-10 px-3.5 text-sm bg-subtle border border-line rounded-lg text-ink-strong focus:outline-none focus:border-line-focus"
        />
        <div className="flex items-center justify-between gap-3 pt-1">
          <span className="font-mono text-sm text-ink-strong truncate">
            {slugOutput || "—"}
          </span>
          <CopyButton text={slugOutput} />
        </div>
      </div>
    </div>
  );
}

const WORD_BANK = [
  "amber", "anchor", "atlas", "beacon", "birch", "breeze", "canyon", "carbon",
  "cedar", "cipher", "cloud", "cobalt", "copper", "coral", "crest", "crystal",
  "delta", "drift", "echo", "ember", "falcon", "fjord", "flint", "forest",
  "frost", "glacier", "granite", "harbor", "horizon", "indigo", "ivory", "jasper",
  "kestrel", "lantern", "larch", "linen", "lunar", "marble", "meadow", "mercury",
  "monolith", "nebula", "nordic", "obsidian", "ochre", "onyx", "orbit", "osprey",
  "paper", "pebble", "prism", "quartz", "raven", "ridge", "river", "saffron",
  "shadow", "signal", "slate", "solstice", "spruce", "stone", "summit", "timber",
  "velvet", "vertex", "willow", "zenith",
];

export function PasswordGenTool() {
  const [mode, setMode] = useState<"password" | "passphrase">("password");
  const [length, setLength] = useState(18);
  const [upper, setUpper] = useState(true);
  const [lower, setLower] = useState(true);
  const [digits, setDigits] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [wordCount, setWordCount] = useState(4);
  const [separator, setSeparator] = useState("-");
  const [output, setOutput] = useState("");

  const generate = () => {
    if (mode === "passphrase") {
      const bytes = new Uint32Array(wordCount);
      crypto.getRandomValues(bytes);
      const words = Array.from(bytes, (b) => WORD_BANK[b % WORD_BANK.length]);
      setOutput(words.join(separator));
      return;
    }

    let pool = "";
    if (upper) pool += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    if (lower) pool += "abcdefghijklmnopqrstuvwxyz";
    if (digits) pool += "0123456789";
    if (symbols) pool += "!@#$%^&*()-_=+[]{};:,.?";
    if (!pool) pool = "abcdefghijklmnopqrstuvwxyz0123456789";

    const bytes = new Uint32Array(length);
    crypto.getRandomValues(bytes);
    setOutput(Array.from(bytes, (b) => pool[b % pool.length]).join(""));
  };

  useEffect(() => {
    generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, length, upper, lower, digits, symbols, wordCount, separator]);

  const entropyBits = useMemo(() => {
    if (mode === "passphrase") {
      return Math.round(wordCount * Math.log2(WORD_BANK.length));
    }
    let poolSize = 0;
    if (upper) poolSize += 26;
    if (lower) poolSize += 26;
    if (digits) poolSize += 10;
    if (symbols) poolSize += 23;
    if (poolSize === 0) poolSize = 36;
    return Math.round(length * Math.log2(poolSize));
  }, [mode, length, upper, lower, digits, symbols, wordCount]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-lg bg-subtle border border-line">
          {(["password", "passphrase"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer ${
                mode === m
                  ? "bg-elevated text-ink-strong"
                  : "text-ink-muted hover:text-ink-strong"
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        <MathTex
          tex={`H \\approx ${entropyBits}\\,\\text{bits}`}
          className="text-xs text-ink-subtle"
        />
      </div>

      <div className="p-4 rounded-xl bg-subtle border border-line flex items-center justify-between gap-4">
        <span className="font-mono text-base sm:text-lg text-ink-strong break-all select-all">
          {output}
        </span>
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="outline" size="sm" onClick={generate}>
            <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.75} />
            New
          </Button>
          <CopyButton text={output} variant="primary" />
        </div>
      </div>

      {mode === "password" ? (
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-xs text-ink-muted mb-2">
              <span>Length</span>
              <span className="font-mono tabular-nums">{length}</span>
            </div>
            <input
              type="range"
              min={8}
              max={64}
              value={length}
              onChange={(e) => setLength(Number(e.target.value))}
              className="w-full accent-ink-strong cursor-pointer"
            />
          </div>

          <div className="flex flex-wrap gap-6 pt-1">
            {[
              { label: "Uppercase", checked: upper, set: setUpper },
              { label: "Lowercase", checked: lower, set: setLower },
              { label: "Digits", checked: digits, set: setDigits },
              { label: "Symbols", checked: symbols, set: setSymbols },
            ].map((opt) => (
              <label
                key={opt.label}
                className="flex items-center gap-2 text-xs text-ink-secondary cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={opt.checked}
                  onChange={(e) => opt.set(e.target.checked)}
                  className="accent-ink-strong"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <div className="flex justify-between text-xs text-ink-muted mb-2">
              <span>Words</span>
              <span className="font-mono tabular-nums">{wordCount}</span>
            </div>
            <input
              type="range"
              min={3}
              max={10}
              value={wordCount}
              onChange={(e) => setWordCount(Number(e.target.value))}
              className="w-full accent-ink-strong cursor-pointer"
            />
          </div>
          <SelectDropdown
            label="Separator"
            value={separator}
            onChange={setSeparator}
            options={[
              { value: "-", label: "Hyphen (-)" },
              { value: ".", label: "Period (.)" },
              { value: "_", label: "Underscore (_)" },
              { value: " ", label: "Space ( )" },
            ]}
          />
        </div>
      )}
    </div>
  );
}

export function HashGenTool() {
  const [input, setInput] = useState("Kit monochrome toolkit");
  const [hashes, setHashes] = useState<Record<string, string>>({});
  const [compareTarget, setCompareTarget] = useState("");

  useEffect(() => {
    let active = true;
    async function compute() {
      const data = new TextEncoder().encode(input);
      const algos = ["SHA-1", "SHA-256", "SHA-384", "SHA-512"] as const;
      const entries = await Promise.all(
        algos.map(async (algo) => {
          const buf = await crypto.subtle.digest(algo, data);
          const hex = Array.from(new Uint8Array(buf))
            .map((b) => b.toString(16).padStart(2, "0"))
            .join("");
          return [algo, hex] as const;
        })
      );
      if (active) setHashes(Object.fromEntries(entries));
    }
    compute();
    return () => {
      active = false;
    };
  }, [input]);

  const cleanCompare = compareTarget.trim().toLowerCase();
  const matchedAlgo = cleanCompare
    ? Object.entries(hashes).find(([, h]) => h.toLowerCase() === cleanCompare)?.[0]
    : null;

  return (
    <div className="space-y-6">
      <div>
        <label className="block text-xs text-ink-muted mb-1.5">
          Input Text (UTF-8)
        </label>
        <textarea
          rows={4}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type or paste text to hash..."
          className="w-full p-3.5 font-mono text-sm bg-subtle border border-line rounded-lg text-ink-strong focus:outline-none focus:border-line-focus"
        />
      </div>

      <div className="divide-y divide-line-subtle border-t border-line-subtle">
        {["SHA-1", "SHA-256", "SHA-384", "SHA-512"].map((algo) => (
          <div key={algo} className="py-3 space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-mono text-2xs text-ink-faint">{algo}</span>
              <CopyButton text={hashes[algo] ?? ""} />
            </div>
            <p className="font-mono text-xs text-ink-strong break-all tabular-nums select-all">
              {hashes[algo] ?? "Computing..."}
            </p>
          </div>
        ))}
      </div>

      <div className="pt-4 border-t border-line space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs text-ink-muted">Verify Checksum</label>
          {cleanCompare && (
            <span className="font-mono text-xs text-ink-strong">
              {matchedAlgo ? `Matched ${matchedAlgo}` : "No match"}
            </span>
          )}
        </div>
        <input
          type="text"
          value={compareTarget}
          onChange={(e) => setCompareTarget(e.target.value)}
          placeholder="Paste a hash to compare..."
          className="w-full h-10 px-3.5 font-mono text-xs bg-subtle border border-line rounded-lg text-ink-strong focus:outline-none focus:border-line-focus"
        />
      </div>
    </div>
  );
}

const LOREM_SENTENCES = [
  "Monochrome interfaces strip away ornament so structure and typography carry the hierarchy.",
  "Every divider line measures one pixel to separate dense information without visual noise.",
  "Tabular numbers align vertically across columns so live counters never shift horizontally.",
  "Clean tooling stays predictable across light paper and dark matte ink themes.",
  "Keyboard shortcuts keep repetitive workflows fast and friction-free.",
  "Client-side execution guarantees instant feedback with zero latency.",
];

export function MockLoremGenTool() {
  const [mode, setMode] = useState<"lorem" | "json">("lorem");
  const [count, setCount] = useState("3");
  const [output, setOutput] = useState("");

  const generate = () => {
    const n = Math.min(20, Math.max(1, Number(count) || 3));
    if (mode === "lorem") {
      const paras: string[] = [];
      for (let i = 0; i < n; i++) {
        const s1 = LOREM_SENTENCES[i % LOREM_SENTENCES.length];
        const s2 = LOREM_SENTENCES[(i + 2) % LOREM_SENTENCES.length];
        const s3 = LOREM_SENTENCES[(i + 4) % LOREM_SENTENCES.length];
        paras.push(`${s1} ${s2} ${s3}`);
      }
      setOutput(paras.join("\n\n"));
    } else {
      const names = ["Alex Mercer", "Maya Lin", "Samir Patel", "Elena Rostova", "Noah Sato"];
      const roles = ["engineer", "designer", "analyst", "reviewer", "architect"];
      const records = Array.from({ length: n }, (_, idx) => ({
        id: crypto.randomUUID().slice(0, 8),
        name: names[idx % names.length],
        role: roles[idx % roles.length],
        active: idx % 3 !== 2,
        score: Number((7.4 + ((idx * 0.7) % 2.5)).toFixed(1)),
        created_at: new Date(Date.now() - idx * 86_400_000).toISOString(),
      }));
      setOutput(JSON.stringify(records, null, 2));
    }
  };

  useEffect(() => {
    generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, count]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="grid grid-cols-2 gap-3 flex-1 min-w-[240px]">
          <SelectDropdown
            label="Output"
            value={mode}
            onChange={(v) => setMode(v as "lorem" | "json")}
            options={[
              { value: "lorem", label: "Paragraphs" },
              { value: "json", label: "Mock JSON" },
            ]}
          />
          <SelectDropdown
            label="Count"
            value={count}
            onChange={setCount}
            options={[
              { value: "1", label: "1" },
              { value: "3", label: "3" },
              { value: "5", label: "5" },
              { value: "10", label: "10" },
            ]}
          />
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={generate}>
            <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.75} />
            Regenerate
          </Button>
          <CopyButton text={output} variant="primary" size="md" />
        </div>
      </div>

      <textarea
        readOnly
        rows={12}
        value={output}
        className={`w-full p-4 bg-subtle border border-line rounded-lg text-ink-primary focus:outline-none ${
          mode === "json" ? "font-mono text-xs" : "text-sm leading-relaxed"
        }`}
      />
    </div>
  );
}

export function GeneratorsSuite({ toolId }: { toolId: string }) {
  switch (toolId) {
    case "password-gen":
      return <PasswordGenTool />;
    case "hash-gen":
      return <HashGenTool />;
    case "mock-lorem-gen":
      return <MockLoremGenTool />;
    default:
      return <IdSlugGenTool />;
  }
}
