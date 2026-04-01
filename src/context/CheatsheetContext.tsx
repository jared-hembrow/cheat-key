import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import {
  listCheatsheets,
  readCheatsheet,
  getCheatsheetDir,
} from "../api/cheatsheets";
import { listen } from "@tauri-apps/api/event";

export const INDEX_TAB = "__index__";

interface CheatsheetState {
  sheets: string[];
  activeSheet: string | null;
  activeContent: string | null;
  cheatsheetDir: string | null;
  loading: boolean;
  error: string | null;
  setActiveSheet: (name: string) => void;
  refresh: () => void;
}

const CheatsheetContext = createContext<CheatsheetState | null>(null);

export function CheatsheetProvider({ children }: { children: ReactNode }) {
  const [sheets, setSheets] = useState<string[]>([]);
  const [activeSheet, setActiveSheetState] = useState<string | null>(null);
  const [activeContent, setActiveContent] = useState<string | null>(null);
  const [cheatsheetDir, setCheatsheetDir] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const contentCache = useState(() => new Map<string, string>())[0];
  const MAX_CACHE = 20;

  const loadSheets = useCallback(async (clearCache = false) => {
    if (clearCache) {
      contentCache.clear();
    }
    setLoading(true);
    setError(null);
    try {
      const [dir, files] = await Promise.all([
        getCheatsheetDir(),
        listCheatsheets(),
      ]);
      setCheatsheetDir(dir);
      setSheets(files);

      if (files.length > 0) {
        setActiveSheetState((prev) => {
          if (prev === INDEX_TAB) return prev;
          if (prev && files.includes(prev)) return prev;
          return INDEX_TAB;
        });
      } else {
        setActiveSheetState(null);
        setActiveContent(null);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, [contentCache]);

  const setActiveSheet = useCallback(
    async (name: string) => {
      if (name === INDEX_TAB) {
        setActiveSheetState(INDEX_TAB);
        setActiveContent(null);
        return;
      }
      setActiveSheetState(name);
      const cached = contentCache.get(name);
      if (cached !== undefined) {
        setActiveContent(cached);
        return;
      }
      try {
        setError(null);
        const content = await readCheatsheet(name);
        if (contentCache.size >= MAX_CACHE) {
          const oldest = contentCache.keys().next().value;
          if (oldest !== undefined) contentCache.delete(oldest);
        }
        contentCache.set(name, content);
        setActiveContent(content);
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
        setActiveContent(null);
      }
    },
    [contentCache],
  );

  // Load content when activeSheet changes via loadSheets
  useEffect(() => {
    if (activeSheet && activeSheet !== INDEX_TAB) {
      setActiveSheet(activeSheet);
    }
  }, [activeSheet, setActiveSheet]);

  useEffect(() => {
    loadSheets();
  }, [loadSheets]);

  // Listen for filesystem changes and refresh with cache cleared
  useEffect(() => {
    const unlisten = listen("cheatsheet-files-changed", () => {
      loadSheets(true);
    });
    return () => {
      unlisten.then((fn) => fn());
    };
  }, [loadSheets]);

  return (
    <CheatsheetContext.Provider
      value={{
        sheets,
        activeSheet,
        activeContent,
        cheatsheetDir,
        loading,
        error,
        setActiveSheet,
        refresh: () => loadSheets(true),
      }}
    >
      {children}
    </CheatsheetContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCheatsheets(): CheatsheetState {
  const ctx = useContext(CheatsheetContext);
  if (!ctx) {
    throw new Error("useCheatsheets must be used within a CheatsheetProvider");
  }
  return ctx;
}
