import React from "react";
import { CATEGORY_META, TOOLS } from "../lib/constants";
import type { ToolCategory } from "../types/kit";
import { ConvertersSuite } from "../tools/converters/ConvertersSuite";
import { CalculatorsSuite } from "../tools/calculators/CalculatorsSuite";
import { GeneratorsSuite } from "../tools/generators/GeneratorsSuite";
import { FormattersSuite } from "../tools/formatters/FormattersSuite";
import { TimeSuite } from "../tools/time/TimeSuite";

interface ToolDetailPageProps {
  category: ToolCategory;
  toolId: string;
  onSelectTool: (id: string) => void;
}

export function ToolDetailPage({
  category,
  toolId,
  onSelectTool,
}: ToolDetailPageProps) {
  const siblings = TOOLS.filter((t) => t.category === category);

  const renderTool = () => {
    switch (category) {
      case "converters":
        return <ConvertersSuite toolId={toolId} />;
      case "calculators":
        return <CalculatorsSuite toolId={toolId} />;
      case "generators":
        return <GeneratorsSuite toolId={toolId} />;
      case "formatters":
        return <FormattersSuite toolId={toolId} />;
      case "time":
        return <TimeSuite toolId={toolId} />;
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="space-y-4">
        <h1 className="font-display text-2xl font-bold text-ink-strong tracking-tight">
          {CATEGORY_META[category].label}
        </h1>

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
      </div>

      <div>{renderTool()}</div>
    </div>
  );
}
