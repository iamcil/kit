import React from "react";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { IconButton } from "./ui/IconButton";

interface TopBarProps {
  desktopSidebarOpen: boolean;
  onToggleDesktopSidebar: () => void;
  onOpenMobileSidebar: () => void;
}

export function TopBar({
  desktopSidebarOpen,
  onToggleDesktopSidebar,
  onOpenMobileSidebar,
}: TopBarProps) {
  return (
    <div className="h-12 shrink-0 px-4 lg:px-8 flex items-center gap-3 bg-canvas">
      <div className="hidden md:flex items-center gap-2.5">
        <IconButton
          variant="ghost"
          size="sm"
          onClick={onToggleDesktopSidebar}
          title={desktopSidebarOpen ? "Hide sidebar (B)" : "Show sidebar (B)"}
          aria-label={desktopSidebarOpen ? "Hide sidebar" : "Show sidebar"}
        >
          {desktopSidebarOpen ? (
            <PanelLeftClose className="w-4 h-4" strokeWidth={1.75} />
          ) : (
            <PanelLeftOpen className="w-4 h-4" strokeWidth={1.75} />
          )}
        </IconButton>
        {!desktopSidebarOpen && (
          <span className="font-display text-sm font-semibold text-ink-strong tracking-tight">
            Kit
          </span>
        )}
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
