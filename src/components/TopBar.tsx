import React from "react";
import { PanelLeftOpen } from "lucide-react";
import { IconButton } from "./ui/IconButton";

interface TopBarProps {
  desktopSidebarOpen: boolean;
  onOpenDesktopSidebar: () => void;
  onOpenMobileSidebar: () => void;
}

export function TopBar({
  desktopSidebarOpen,
  onOpenDesktopSidebar,
  onOpenMobileSidebar,
}: TopBarProps) {
  return (
    <div
      className={`h-12 shrink-0 px-4 lg:px-8 flex items-center gap-3 bg-canvas ${
        desktopSidebarOpen ? "md:hidden" : ""
      }`}
    >
      <div className="hidden md:flex items-center gap-2.5">
        <IconButton
          variant="ghost"
          size="sm"
          onClick={onOpenDesktopSidebar}
          title="Show sidebar (B)"
          aria-label="Show sidebar"
        >
          <PanelLeftOpen className="w-4 h-4" strokeWidth={1.75} />
        </IconButton>
        <span className="font-display text-sm font-semibold text-ink-strong tracking-tight">
          Kit
        </span>
      </div>

      <div className="md:hidden flex items-center gap-2.5">
        <IconButton
          variant="ghost"
          size="sm"
          onClick={onOpenMobileSidebar}
          aria-label="Open navigation menu"
        >
          <PanelLeftOpen className="w-4 h-4" strokeWidth={1.75} />
        </IconButton>
        <span className="font-display text-sm font-semibold text-ink-strong tracking-tight">
          Kit
        </span>
      </div>
    </div>
  );
}
