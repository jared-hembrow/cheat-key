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

  const loadSheets = useCallback(async () => {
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
          if (prev && files.includes(prev)) return prev;
          return files[0];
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
  }, []);

  const setActiveSheet = useCallback(
    async (name: string) => {
      setActiveSheetState(name);
      const cached = contentCache.get(name);
      if (cached !== undefined) {
        setActiveContent(cached);
        return;
      }
      try {
        setError(null);
        const content = await readCheatsheet(name);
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
    if (activeSheet) {
      setActiveSheet(activeSheet);
    }
  }, [activeSheet, setActiveSheet]);

  useEffect(() => {
    loadSheets();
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
        refresh: loadSheets,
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
