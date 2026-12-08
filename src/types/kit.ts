export type PrimaryCategory =
  | "time"
  | "calculators"
  | "converters"
  | "passwords"
  | "writing";

export type MoreCategory =
  | "dev-formats"
  | "dev-utilities"
  | "dev-time";

export type ToolCategory = PrimaryCategory | MoreCategory;

export type AppPage =
  | ToolCategory
  | "keybinds"
  | "settings";

export interface ToolDefinition {
  id: string;
  title: string;
  category: ToolCategory;
}
