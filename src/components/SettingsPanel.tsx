import { useState, useEffect, useCallback, useRef } from "react";
import { open } from "@tauri-apps/plugin-dialog";
import {
  getSettings,
  setHotkey,
  setCheatsheetDir,
  setTheme,
  type Settings,
} from "../api/settings";
import { getCheatsheetDir } from "../api/cheatsheets";

interface SettingsPanelProps {
  onClose: () => void;
  onDirChange: () => void;
}

const MODIFIER_KEYS = new Set([
  "Control",
  "Shift",
  "Alt",
  "Meta",
  "CapsLock",
  "NumLock",
  "ScrollLock",
]);

function formatKeyCombo(e: KeyboardEvent): string | null {
  if (MODIFIER_KEYS.has(e.key)) return null;

  const parts: string[] = [];
  if (e.ctrlKey) parts.push("Ctrl");
  if (e.shiftKey) parts.push("Shift");
  if (e.altKey) parts.push("Alt");
  if (e.metaKey) parts.push("Meta");

  if (parts.length === 0) return null;

  let key = e.key;
  if (key === " ") key = "Space";
  else if (key.length === 1) key = key.toUpperCase();
  else if (key === "ArrowUp") key = "Up";
  else if (key === "ArrowDown") key = "Down";
  else if (key === "ArrowLeft") key = "Left";
  else if (key === "ArrowRight") key = "Right";

  parts.push(key);
  return parts.join("+");
}

export function SettingsPanel({ onClose, onDirChange }: SettingsPanelProps) {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [defaultDir, setDefaultDir] = useState<string>("");
  const [recording, setRecording] = useState(false);
  const [pendingHotkey, setPendingHotkey] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hotkeyInputRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    Promise.all([getSettings(), getCheatsheetDir()]).then(([s, dir]) => {
      setSettings(s);
      setDefaultDir(dir);
    });
  }, []);

  const handleThemeChange = useCallback(
    async (theme: Settings["theme"]) => {
      if (!settings) return;
      setError(null);
      try {
        await setTheme(theme);
        setSettings({ ...settings, theme });
      } catch (e) {
        setError(String(e));
      }
    },
    [settings],
  );

  const handlePickDirectory = useCallback(async () => {
    if (!settings) return;
    setError(null);
    try {
      const selected = await open({ directory: true, multiple: false });
      if (selected) {
        setSaving(true);
        await setCheatsheetDir(selected);
        setSettings({ ...settings, cheatsheetDir: selected });
        onDirChange();
        setSaving(false);
      }
    } catch (e) {
      setSaving(false);
      setError(String(e));
    }
  }, [settings, onDirChange]);

  const handleResetDirectory = useCallback(async () => {
    if (!settings) return;
    setError(null);
    try {
      setSaving(true);
      await setCheatsheetDir(null);
      setSettings({ ...settings, cheatsheetDir: null });
      onDirChange();
      setSaving(false);
    } catch (e) {
      setSaving(false);
      setError(String(e));
    }
  }, [settings, onDirChange]);

  const handleStartRecording = useCallback(() => {
    setRecording(true);
    setPendingHotkey(null);
    setError(null);
  }, []);

  useEffect(() => {
    if (!recording) return;

    const handler = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();

      if (e.key === "Escape") {
        setRecording(false);
        setPendingHotkey(null);
        return;
      }

      const combo = formatKeyCombo(e);
      if (combo) {
        setPendingHotkey(combo);
        setRecording(false);
      }
    };

    window.addEventListener("keydown", handler, true);
    return () => window.removeEventListener("keydown", handler, true);
  }, [recording]);

  const handleSaveHotkey = useCallback(async () => {
    if (!pendingHotkey || !settings) return;
    setError(null);
    try {
      setSaving(true);
      await setHotkey(pendingHotkey);
      setSettings({ ...settings, hotkey: pendingHotkey });
      setPendingHotkey(null);
      setSaving(false);
    } catch (e) {
      setSaving(false);
      setError(String(e));
    }
  }, [pendingHotkey, settings]);

  const handleCancelHotkey = useCallback(() => {
    setPendingHotkey(null);
    setRecording(false);
  }, []);

  if (!settings) {
    return (
      <div className="settings-panel">
        <div className="settings-header">
          <h2>Settings</h2>
          <button className="settings-close" onClick={onClose} type="button">
            &times;
          </button>
        </div>
        <p className="settings-loading">Loading...</p>
      </div>
    );
  }

  const displayDir = settings.cheatsheetDir ?? defaultDir;

  return (
    <div className="settings-panel">
      <div className="settings-header">
        <h2>Settings</h2>
        <button className="settings-close" onClick={onClose} type="button">
          &times;
        </button>
      </div>

      {error && <p className="settings-error">{error}</p>}

      <div className="settings-section">
        <label className="settings-label">Global Hotkey</label>
        <div className="settings-hotkey-row">
          <button
            ref={hotkeyInputRef}
            className={`settings-hotkey-display${recording ? " recording" : ""}`}
            onClick={handleStartRecording}
            type="button"
          >
            {recording
              ? "Press a key combo..."
              : pendingHotkey ?? settings.hotkey}
          </button>
          {pendingHotkey && (
            <>
              <button
                className="settings-btn settings-btn--primary"
                onClick={handleSaveHotkey}
                disabled={saving}
                type="button"
              >
                Save
              </button>
              <button
                className="settings-btn"
                onClick={handleCancelHotkey}
                type="button"
              >
                Cancel
              </button>
            </>
          )}
        </div>
        <p className="settings-hint">Click to record a new hotkey</p>
      </div>

      <div className="settings-section">
        <label className="settings-label">Cheatsheet Directory</label>
        <div className="settings-dir-row">
          <code className="settings-dir-path">{displayDir}</code>
          {settings.cheatsheetDir && (
            <span className="settings-badge">custom</span>
          )}
        </div>
        <div className="settings-dir-actions">
          <button
            className="settings-btn"
            onClick={handlePickDirectory}
            disabled={saving}
            type="button"
          >
            Choose Folder...
          </button>
          {settings.cheatsheetDir && (
            <button
              className="settings-btn"
              onClick={handleResetDirectory}
              disabled={saving}
              type="button"
            >
              Reset to Default
            </button>
          )}
        </div>
      </div>

      <div className="settings-section">
        <label className="settings-label">Theme</label>
        <div className="settings-theme-row">
          {(["system", "light", "dark"] as const).map((t) => (
            <button
              key={t}
              className={`settings-theme-btn${settings.theme === t ? " active" : ""}`}
              onClick={() => handleThemeChange(t)}
              type="button"
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
