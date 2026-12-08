import React, { useState } from "react";
import {
  ArrowLeftRight,
  Calculator,
  ChevronDown,
  ChevronRight,
  Clock,
  FileCode2,
  FileText,
  KeyRound,
  Keyboard,
  MoreHorizontal,
  PanelLeftClose,
  Settings,
  Terminal,
  Wrench,
  X,
} from "lucide-react";
import type { AppPage } from "../types/kit";
import { IconButton } from "./ui/IconButton";

interface SidebarProps {
  activePage: AppPage;
  onNavigate: (page: AppPage) => void;
  desktopOpen: boolean;
  onToggleDesktop: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  id: AppPage;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

const MORE_IDS = new Set<AppPage>(["dev-formats", "dev-utilities", "dev-time"]);

export function Sidebar({
  activePage,
  onNavigate,
  desktopOpen,
  onToggleDesktop,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const [moreOpen, setMoreOpen] = useState(false);

  const primaryNav: NavItem[] = [
    { id: "time", label: "Time", icon: Clock },
    { id: "calculators", label: "Calculators", icon: Calculator },
    { id: "converters", label: "Converters", icon: ArrowLeftRight },
    { id: "passwords", label: "Passwords", icon: KeyRound },
    { id: "writing", label: "Writing", icon: FileText },
  ];

  const moreNav: NavItem[] = [
    { id: "dev-formats", label: "Code & Data", icon: FileCode2 },
    { id: "dev-utilities", label: "Dev Utilities", icon: Wrench },
    { id: "dev-time", label: "Timestamps & Cron", icon: Terminal },
  ];

  const footerNav: NavItem[] = [
    { id: "keybinds", label: "Keybinds", icon: Keyboard },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  const isMoreExpanded = moreOpen || MORE_IDS.has(activePage);

  const handleSelect = (page: AppPage) => {
    onNavigate(page);
    onCloseMobile();
  };

  const renderItem = (item: NavItem, nested = false) => {
    const Icon = item.icon;
    const isActive = activePage === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleSelect(item.id)}
        className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors cursor-pointer whitespace-nowrap ${
          nested ? "pl-3.5 text-[13px]" : ""
        } ${
          isActive
            ? "bg-hover-strong text-ink-strong font-medium"
            : "text-ink-muted hover:bg-hover hover:text-ink-strong"
        }`}
      >
        <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
        <span className="truncate">{item.label}</span>
      </button>
    );
  };

  const sidebarBody = (
    <aside className="w-[228px] shrink-0 h-full bg-sidebar border-r border-line flex flex-col select-none">
      <div className="h-12 px-4 flex items-center justify-between border-b border-line-subtle shrink-0">
        <button
          type="button"
          onClick={() => handleSelect("time")}
          className="font-display text-base font-bold tracking-tight text-ink-strong cursor-pointer px-1"
        >
          Kit
        </button>

        <div className="hidden md:flex items-center">
          <IconButton
            variant="ghost"
            size="sm"
            onClick={onToggleDesktop}
            title="Hide sidebar (B)"
            aria-label="Hide sidebar"
          >
            <PanelLeftClose className="w-4 h-4" strokeWidth={1.75} />
          </IconButton>
        </div>

        <div className="md:hidden">
          <IconButton
            variant="ghost"
            size="sm"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
          >
            <X className="w-4 h-4" strokeWidth={1.75} />
          </IconButton>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
        {primaryNav.map((item) => renderItem(item))}

        <div className="pt-2 mt-2 border-t border-line-subtle">
          <button
            type="button"
            onClick={() => setMoreOpen((o) => !o)}
            aria-expanded={isMoreExpanded}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm transition-colors cursor-pointer ${
              MORE_IDS.has(activePage)
                ? "text-ink-strong font-medium"
                : "text-ink-subtle hover:bg-hover hover:text-ink-strong"
            }`}
          >
            <span className="flex items-center gap-3">
              <MoreHorizontal className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              <span>More</span>
            </span>
            {isMoreExpanded ? (
              <ChevronDown className="w-3.5 h-3.5 text-ink-faint" strokeWidth={1.75} />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-ink-faint" strokeWidth={1.75} />
            )}
          </button>

          {isMoreExpanded && (
            <div className="mt-0.5 space-y-0.5">
              {moreNav.map((item) => renderItem(item, true))}
            </div>
          )}
        </div>
      </nav>

      <div className="px-3 py-3 border-t border-line-subtle space-y-0.5 shrink-0">
        {footerNav.map((item) => renderItem(item))}
      </div>
    </aside>
  );

  return (
    <>
      {desktopOpen && <div className="hidden md:flex h-full">{sidebarBody}</div>}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 md:hidden flex bg-backdrop backdrop-blur-xs"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onCloseMobile();
          }}
        >
          {sidebarBody}
        </div>
      )}
    </>
  );
}
