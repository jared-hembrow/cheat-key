import { useEffect, useCallback } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";

interface UseKeyboardNavOptions {
  sheets: string[];
  activeSheet: string | null;
  onSelect: (name: string) => void;
  onToggleSettings: () => void;
  showSettings: boolean;
}

export function useKeyboardNav({
  sheets,
  activeSheet,
  onSelect,
  onToggleSettings,
  showSettings,
}: UseKeyboardNavOptions) {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      // Escape hides the window (or closes settings if open)
      if (e.key === "Escape") {
        if (showSettings) {
          onToggleSettings();
        } else {
          getCurrentWindow().hide();
        }
        e.preventDefault();
        return;
      }

      // Don't handle navigation keys when settings is open or no sheets
      if (showSettings || sheets.length === 0) return;

      const currentIndex = activeSheet
        ? sheets.indexOf(activeSheet)
        : -1;

      // Arrow Left / Shift+Tab: previous tab
      if (
        e.key === "ArrowLeft" ||
        (e.key === "Tab" && e.shiftKey)
      ) {
        if (currentIndex > 0) {
          onSelect(sheets[currentIndex - 1]);
        } else {
          onSelect(sheets[sheets.length - 1]);
        }
        e.preventDefault();
        return;
      }

      // Arrow Right / Tab: next tab
      if (
        e.key === "ArrowRight" ||
        (e.key === "Tab" && !e.shiftKey)
      ) {
        if (currentIndex < sheets.length - 1) {
          onSelect(sheets[currentIndex + 1]);
        } else {
          onSelect(sheets[0]);
        }
        e.preventDefault();
        return;
      }

      // Number keys 1-9: jump to tab by index
      if (e.key >= "1" && e.key <= "9" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const index = parseInt(e.key) - 1;
        if (index < sheets.length) {
          onSelect(sheets[index]);
          e.preventDefault();
        }
        return;
      }

      // Comma opens settings
      if (e.key === "," && (e.ctrlKey || e.metaKey)) {
        onToggleSettings();
        e.preventDefault();
        return;
      }
    },
    [sheets, activeSheet, onSelect, onToggleSettings, showSettings],
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);
}
