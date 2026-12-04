import React from "react";
import {
  ArrowLeftRight,
  Calculator,
  Clock,
  FileCode2,
  Keyboard,
  Settings,
  Sparkles,
  X,
} from "lucide-react";
import type { AppPage } from "../types/kit";
import { IconButton } from "./ui/IconButton";

interface SidebarProps {
  activePage: AppPage;
  onNavigate: (page: AppPage) => void;
  desktopOpen: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  id: AppPage;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

export function Sidebar({
  activePage,
  onNavigate,
  desktopOpen,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const primaryNav: NavItem[] = [
    { id: "converters", label: "Converters", icon: ArrowLeftRight },
    { id: "calculators", label: "Calculators", icon: Calculator },
    { id: "generators", label: "Generators", icon: Sparkles },
    { id: "formatters", label: "Formatters", icon: FileCode2 },
    { id: "time", label: "Time", icon: Clock },
  ];

  const footerNav: NavItem[] = [
    { id: "keybinds", label: "Keybinds", icon: Keyboard },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  const handleSelect = (page: AppPage) => {
    onNavigate(page);
    onCloseMobile();
  };

  const sidebarBody = (
    <aside className="w-[220px] shrink-0 h-full bg-sidebar border-r border-line flex flex-col select-none">
      <div className="h-12 px-5 flex items-center justify-between border-b border-line-subtle shrink-0">
        <button
          type="button"
          onClick={() => handleSelect("converters")}
          className="font-display text-base font-bold tracking-tight text-ink-strong cursor-pointer"
        >
          Kit
        </button>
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
        {primaryNav.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors cursor-pointer ${
                isActive
                  ? "bg-hover-strong text-ink-strong font-medium"
                  : "text-ink-muted hover:bg-hover hover:text-ink-strong"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="px-3 py-3 border-t border-line-subtle space-y-0.5 shrink-0">
        {footerNav.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors cursor-pointer ${
                isActive
                  ? "bg-hover-strong text-ink-strong font-medium"
                  : "text-ink-muted hover:bg-hover hover:text-ink-strong"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              <span>{item.label}</span>
            </button>
          );
        })}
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
