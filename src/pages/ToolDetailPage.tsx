import React from "react";
import { CATEGORY_META, TOOLS } from "../lib/constants";
import type { ToolCategory } from "../types/kit";
import {
  BaseConverterTool,
  ColorConverterTool,
  ConvertersSuite,
  DataConverterTool,
} from "../tools/converters/ConvertersSuite";
import {
  CalculatorsSuite,
  CssScaleCalcTool,
} from "../tools/calculators/CalculatorsSuite";
import {
  HashGenTool,
  IdSlugGenTool,
  MockLoremGenTool,
  PasswordGenTool,
} from "../tools/generators/GeneratorsSuite";
import { FormattersSuite } from "../tools/formatters/FormattersSuite";
import { RichTextStudio } from "../tools/formatters/RichTextStudio";
import { DevTimeSuite, TimeSuite } from "../tools/time/TimeSuite";

interface ToolDetailPageProps {
  category: ToolCategory;
  toolId: string;
  onSelectTool: (id: string) => void;
}

function DevUtilitiesSuite({ toolId }: { toolId: string }) {
  switch (toolId) {
    case "hash-gen":
      return <HashGenTool />;
    case "mock-lorem-gen":
      return <MockLoremGenTool />;
    case "css-scale-calc":
      return <CssScaleCalcTool />;
    case "color-converter":
      return <ColorConverterTool />;
    case "base-converter":
      return <BaseConverterTool />;
    case "data-converter":
      return <DataConverterTool />;
    default:
      return <IdSlugGenTool />;
  }
}

export function ToolDetailPage({
  category,
  toolId,
  onSelectTool,
}: ToolDetailPageProps) {
  const siblings = TOOLS.filter((t) => t.category === category);

  const renderTool = () => {
    switch (category) {
      case "time":
        return <TimeSuite />;
      case "calculators":
        return <CalculatorsSuite toolId={toolId} />;
      case "converters":
        return <ConvertersSuite toolId={toolId} />;
      case "passwords":
        return <PasswordGenTool />;
      case "writing":
        return <RichTextStudio />;
      case "dev-formats":
        return <FormattersSuite toolId={toolId} />;
      case "dev-utilities":
        return <DevUtilitiesSuite toolId={toolId} />;
      case "dev-time":
        return <DevTimeSuite toolId={toolId} />;
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="space-y-4">
        <div className="flex items-baseline gap-2.5">
          <h1 className="font-display text-2xl font-bold text-ink-strong tracking-tight">
            {CATEGORY_META[category].label}
          </h1>
          {CATEGORY_META[category].group === "more" && (
            <span className="text-xs font-mono text-ink-faint">Developer</span>
          )}
        </div>

        {siblings.length > 1 ? (
          <div className="flex items-center gap-6 overflow-x-auto no-scrollbar border-b border-line">
            {siblings.map((sib) => {
              const active = sib.id === toolId;
              return (
                <button
                  key={sib.id}
                  type="button"
                  onClick={() => onSelectTool(sib.id)}
                  className={`pb-2.5 text-sm whitespace-nowrap border-b-2 -mb-px transition-colors cursor-pointer ${
                    active
                      ? "border-ink-strong text-ink-strong font-medium"
                      : "border-transparent text-ink-subtle hover:text-ink-strong"
                  }`}
                >
                  {sib.title}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="border-b border-line" />
        )}
      </div>

      <div>{renderTool()}</div>
    </div>
  );
}
