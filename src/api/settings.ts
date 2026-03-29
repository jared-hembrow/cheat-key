import { load } from "@tauri-apps/plugin-store";
import { invoke } from "@tauri-apps/api/core";

export interface Settings {
  hotkey: string;
  cheatsheetDir: string | null;
  theme: "system" | "light" | "dark";
}

const DEFAULTS: Settings = {
  hotkey: "Ctrl+Shift+Space",
  cheatsheetDir: null,
  theme: "system",
};

let storeInstance: Awaited<ReturnType<typeof load>> | null = null;

async function getStore() {
  if (!storeInstance) {
    storeInstance = await load("settings.json", {
      defaults: {
        hotkey: DEFAULTS.hotkey,
        theme: DEFAULTS.theme,
      },
      autoSave: true,
    });
  }
  return storeInstance;
}

export async function getSettings(): Promise<Settings> {
  const store = await getStore();
  const hotkey = ((await store.get("hotkey")) as string) ?? DEFAULTS.hotkey;
  const cheatsheetDir =
    ((await store.get("cheatsheetDir")) as string | null) ??
    DEFAULTS.cheatsheetDir;
  const theme =
    ((await store.get("theme")) as Settings["theme"]) ?? DEFAULTS.theme;
  return { hotkey, cheatsheetDir, theme };
}

export async function setHotkey(hotkey: string): Promise<void> {
  await invoke("update_hotkey", { hotkey });
  const store = await getStore();
  await store.set("hotkey", hotkey);
}

export async function setCheatsheetDir(dir: string | null): Promise<void> {
  const store = await getStore();
  if (dir) {
    await invoke("update_cheatsheet_dir", { dir });
    await store.set("cheatsheetDir", dir);
  } else {
    await store.delete("cheatsheetDir");
  }
}

export async function setTheme(theme: Settings["theme"]): Promise<void> {
  const store = await getStore();
  await store.set("theme", theme);
}
