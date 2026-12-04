import type { ToolCategory, ToolDefinition } from "../types/kit";

export const CATEGORY_META: Record<
  ToolCategory,
  { label: string }
> = {
  converters: { label: "Converters" },
  calculators: { label: "Calculators" },
  generators: { label: "Generators" },
  formatters: { label: "Formatters" },
  time: { label: "Time" },
};

export const TOOLS: ToolDefinition[] = [
  // Converters
  { id: "unit-converter", title: "Units", category: "converters" },
  { id: "base-converter", title: "Number Base", category: "converters" },
  { id: "color-converter", title: "Color & Contrast", category: "converters" },
  { id: "data-converter", title: "Data & Speed", category: "converters" },

  // Calculators
  { id: "scientific-calc", title: "Calculator", category: "calculators" },
  { id: "percentage-ratio", title: "Percentage & Ratio", category: "calculators" },
  { id: "css-scale-calc", title: "PX / REM & Scale", category: "calculators" },
  { id: "finance-calc", title: "Compound & Margin", category: "calculators" },

  // Generators
  { id: "id-slug-gen", title: "UUID, ULID & Slug", category: "generators" },
  { id: "password-gen", title: "Password", category: "generators" },
  { id: "hash-gen", title: "Hash", category: "generators" },
  { id: "mock-lorem-gen", title: "Lorem & JSON", category: "generators" },

  // Formatters (+ Rich Text)
  { id: "rich-text-studio", title: "Rich Text & Markdown", category: "formatters" },
  { id: "json-formatter", title: "JSON & CSV", category: "formatters" },
  { id: "code-formatter", title: "SQL, HTML & CSS", category: "formatters" },
  { id: "encoder-jwt", title: "Base64, URL & JWT", category: "formatters" },
  { id: "diff-case", title: "Diff & Case", category: "formatters" },

  // Time
  { id: "world-clock", title: "World Clock", category: "time" },
  { id: "timestamp-conv", title: "Unix Timestamp", category: "time" },
  { id: "timers-stopwatch", title: "Timers", category: "time" },
  { id: "date-cron", title: "Date & Cron", category: "time" },
];

export interface KeybindItem {
  keys: string[];
  description: string;
  category: "Navigation" | "Interface";
}

export const KEYBINDS: KeybindItem[] = [
  { keys: ["1"], description: "Open Converters", category: "Navigation" },
  { keys: ["2"], description: "Open Calculators", category: "Navigation" },
  { keys: ["3"], description: "Open Generators", category: "Navigation" },
  { keys: ["4"], description: "Open Formatters", category: "Navigation" },
  { keys: ["5"], description: "Open Time", category: "Navigation" },
  { keys: ["K"], description: "Open Keybinds", category: "Navigation" },
  { keys: [","], description: "Open Settings", category: "Navigation" },
  { keys: ["B"], description: "Toggle sidebar", category: "Interface" },
  { keys: ["Esc"], description: "Close open modal or dropdown", category: "Interface" },
  { keys: ["Ctrl", "+"], description: "Zoom in", category: "Interface" },
  { keys: ["Ctrl", "-"], description: "Zoom out", category: "Interface" },
  { keys: ["Ctrl", "0"], description: "Reset zoom", category: "Interface" },
];
