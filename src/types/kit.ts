export type ToolCategory =
  | "converters"
  | "calculators"
  | "generators"
  | "formatters"
  | "time";

export type AppPage =
  | ToolCategory
  | "keybinds"
  | "settings";

export interface ToolDefinition {
  id: string;
  title: string;
  category: ToolCategory;
}
