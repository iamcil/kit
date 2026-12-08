import React, { useCallback, useEffect, useState } from "react";
import type { AppPage, ToolCategory } from "../types/kit";
import type { ThemeMode } from "../lib/storage";
import { TopBar } from "./TopBar";
import { Sidebar } from "./Sidebar";
import { ToolDetailPage } from "../pages/ToolDetailPage";
import { KeybindsPage } from "../pages/KeybindsPage";
import { SettingsPage } from "../pages/SettingsPage";

interface AppShellProps {
  theme: ThemeMode;
  onChangeTheme: (theme: ThemeMode) => void;
  zoom: number;
  onChangeZoom: (zoom: number) => void;
}

const SUITE_DEFAULTS: Record<ToolCategory, string> = {
  time: "time-workspace",
  calculators: "scientific-calc",
  converters: "unit-converter",
  passwords: "password-gen",
  writing: "rich-text-studio",
  "dev-formats": "json-formatter",
  "dev-utilities": "id-slug-gen",
  "dev-time": "timestamp-conv",
};

export function AppShell({
  theme,
  onChangeTheme,
  zoom,
  onChangeZoom,
}: AppShellProps) {
  const [activePage, setActivePage] = useState<AppPage>("time");
  const [selectedToolBySuite, setSelectedToolBySuite] =
    useState<Record<ToolCategory, string>>(SUITE_DEFAULTS);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const navigate = useCallback((page: AppPage) => {
    setActivePage(page);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      if (isEditing || e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === "b" || e.key === "B") {
        e.preventDefault();
        setDesktopSidebarOpen((o) => !o);
        return;
      }

      const map: Record<string, AppPage> = {
        "1": "time",
        "2": "calculators",
        "3": "converters",
        "4": "passwords",
        "5": "writing",
        k: "keybinds",
        K: "keybinds",
        ",": "settings",
      };

      if (map[e.key]) {
        e.preventDefault();
        navigate(map[e.key]);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [navigate]);

  const renderMainContent = () => {
    if (activePage === "keybinds") return <KeybindsPage />;
    if (activePage === "settings") {
      return (
        <SettingsPage
          theme={theme}
          onChangeTheme={onChangeTheme}
          zoom={zoom}
          onChangeZoom={onChangeZoom}
        />
      );
    }

    return (
      <ToolDetailPage
        category={activePage}
        toolId={selectedToolBySuite[activePage]}
        onSelectTool={(id) =>
          setSelectedToolBySuite((prev) => ({ ...prev, [activePage]: id }))
        }
      />
    );
  };

  return (
    <div className="h-full w-full flex bg-canvas text-ink-primary overflow-hidden">
      <Sidebar
        activePage={activePage}
        onNavigate={navigate}
        desktopOpen={desktopSidebarOpen}
        onToggleDesktop={() => setDesktopSidebarOpen((o) => !o)}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        <TopBar
          desktopSidebarOpen={desktopSidebarOpen}
          onOpenDesktopSidebar={() => setDesktopSidebarOpen(true)}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
        />

        <main
          className={`flex-1 min-w-0 overflow-y-auto px-6 pb-10 lg:px-10 ${
            desktopSidebarOpen ? "pt-4 md:pt-8" : "pt-2"
          }`}
        >
          {renderMainContent()}
        </main>
      </div>
    </div>
  );
}
