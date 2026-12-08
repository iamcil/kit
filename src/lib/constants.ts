import type { ToolCategory, ToolDefinition } from "../types/kit";

export const CATEGORY_META: Record<
  ToolCategory,
  { label: string; group: "primary" | "more" }
> = {
  // Everyday primary tools (Time at top)
  time: { label: "Time", group: "primary" },
  calculators: { label: "Calculators", group: "primary" },
  converters: { label: "Converters", group: "primary" },
  passwords: { label: "Passwords", group: "primary" },
  writing: { label: "Writing", group: "primary" },

  // Developer tools tucked under "More"
  "dev-formats": { label: "Code & Data", group: "more" },
  "dev-utilities": { label: "Dev Utilities", group: "more" },
  "dev-time": { label: "Timestamps & Cron", group: "more" },
};

export const TOOLS: ToolDefinition[] = [
  // Time (Single unified view)
  { id: "time-workspace", title: "Time", category: "time" },

  // Calculators (Everyday)
  { id: "scientific-calc", title: "Calculator", category: "calculators" },
  { id: "percentage-ratio", title: "Percentage & Ratio", category: "calculators" },
  { id: "finance-calc", title: "Compound & Margin", category: "calculators" },

  // Converters (Everyday)
  { id: "unit-converter", title: "Units", category: "converters" },

  // Passwords (Everyday)
  { id: "password-gen", title: "Password & Passphrase", category: "passwords" },

  // Writing (Everyday)
  { id: "rich-text-studio", title: "Rich Text & Markdown", category: "writing" },

  // More -> Code & Data (Developer)
  { id: "json-formatter", title: "JSON & CSV", category: "dev-formats" },
  { id: "code-formatter", title: "SQL, HTML & CSS", category: "dev-formats" },
  { id: "encoder-jwt", title: "Base64, URL & JWT", category: "dev-formats" },
  { id: "diff-case", title: "Diff & Case", category: "dev-formats" },

  // More -> Dev Utilities (Developer)
  { id: "id-slug-gen", title: "UUID, ULID & Slug", category: "dev-utilities" },
  { id: "hash-gen", title: "Hash", category: "dev-utilities" },
  { id: "mock-lorem-gen", title: "Lorem & JSON", category: "dev-utilities" },
  { id: "css-scale-calc", title: "PX / REM & Scale", category: "dev-utilities" },
  { id: "color-converter", title: "Color & Contrast", category: "dev-utilities" },
  { id: "base-converter", title: "Number Base", category: "dev-utilities" },
  { id: "data-converter", title: "Data & Speed", category: "dev-utilities" },

  // More -> Timestamps & Cron (Developer)
  { id: "timestamp-conv", title: "Unix Timestamp", category: "dev-time" },
  { id: "cron-explainer", title: "Cron Explainer", category: "dev-time" },
  { id: "date-calc", title: "Date Calculator", category: "dev-time" },
];

export interface KeybindItem {
  keys: string[];
  description: string;
  category: "Navigation" | "Interface";
}

export const KEYBINDS: KeybindItem[] = [
  { keys: ["1"], description: "Open Time", category: "Navigation" },
  { keys: ["2"], description: "Open Calculators", category: "Navigation" },
  { keys: ["3"], description: "Open Converters", category: "Navigation" },
  { keys: ["4"], description: "Open Passwords", category: "Navigation" },
  { keys: ["5"], description: "Open Writing", category: "Navigation" },
  { keys: ["K"], description: "Open Keybinds", category: "Navigation" },
  { keys: [","], description: "Open Settings", category: "Navigation" },
  { keys: ["B"], description: "Toggle sidebar", category: "Interface" },
  { keys: ["Esc"], description: "Close open modal or dropdown", category: "Interface" },
  { keys: ["Ctrl", "+"], description: "Zoom in", category: "Interface" },
  { keys: ["Ctrl", "-"], description: "Zoom out", category: "Interface" },
  { keys: ["Ctrl", "0"], description: "Reset zoom", category: "Interface" },
];
