mod commands;
mod watcher;

use tauri::{Emitter, Manager};
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Modifiers, Shortcut};
use tauri_plugin_store::StoreExt;

/// Parse a hotkey string like "Ctrl+Shift+Space" into a Shortcut.
fn parse_hotkey(hotkey: &str) -> Option<Shortcut> {
    let parts: Vec<&str> = hotkey.split('+').map(|s| s.trim()).collect();
    let mut mods = Modifiers::empty();
    let mut key_code: Option<Code> = None;

    for part in &parts {
        match part.to_lowercase().as_str() {
            "ctrl" | "control" => mods |= Modifiers::CONTROL,
            "shift" => mods |= Modifiers::SHIFT,
            "alt" | "option" => mods |= Modifiers::ALT,
            "meta" | "super" | "cmd" | "command" => mods |= Modifiers::META,
            other => {
                key_code = match other {
                    "space" => Some(Code::Space),
                    "enter" | "return" => Some(Code::Enter),
                    "escape" | "esc" => Some(Code::Escape),
                    "tab" => Some(Code::Tab),
                    "backspace" => Some(Code::Backspace),
                    "a" => Some(Code::KeyA),
                    "b" => Some(Code::KeyB),
                    "c" => Some(Code::KeyC),
                    "d" => Some(Code::KeyD),
                    "e" => Some(Code::KeyE),
                    "f" => Some(Code::KeyF),
                    "g" => Some(Code::KeyG),
                    "h" => Some(Code::KeyH),
                    "i" => Some(Code::KeyI),
                    "j" => Some(Code::KeyJ),
                    "k" => Some(Code::KeyK),
                    "l" => Some(Code::KeyL),
                    "m" => Some(Code::KeyM),
                    "n" => Some(Code::KeyN),
                    "o" => Some(Code::KeyO),
                    "p" => Some(Code::KeyP),
                    "q" => Some(Code::KeyQ),
                    "r" => Some(Code::KeyR),
                    "s" => Some(Code::KeyS),
                    "t" => Some(Code::KeyT),
                    "u" => Some(Code::KeyU),
                    "v" => Some(Code::KeyV),
                    "w" => Some(Code::KeyW),
                    "x" => Some(Code::KeyX),
                    "y" => Some(Code::KeyY),
                    "z" => Some(Code::KeyZ),
                    "0" => Some(Code::Digit0),
                    "1" => Some(Code::Digit1),
                    "2" => Some(Code::Digit2),
                    "3" => Some(Code::Digit3),
                    "4" => Some(Code::Digit4),
                    "5" => Some(Code::Digit5),
                    "6" => Some(Code::Digit6),
                    "7" => Some(Code::Digit7),
                    "8" => Some(Code::Digit8),
                    "9" => Some(Code::Digit9),
                    "f1" => Some(Code::F1),
                    "f2" => Some(Code::F2),
                    "f3" => Some(Code::F3),
                    "f4" => Some(Code::F4),
                    "f5" => Some(Code::F5),
                    "f6" => Some(Code::F6),
                    "f7" => Some(Code::F7),
                    "f8" => Some(Code::F8),
                    "f9" => Some(Code::F9),
                    "f10" => Some(Code::F10),
                    "f11" => Some(Code::F11),
                    "f12" => Some(Code::F12),
                    "/" => Some(Code::Slash),
                    "\\" => Some(Code::Backslash),
                    "'" => Some(Code::Quote),
                    "`" => Some(Code::Backquote),
                    _ => None,
                };
            }
        }
    }

    let code = key_code?;
    let modifier = if mods.is_empty() { None } else { Some(mods) };
    Some(Shortcut::new(modifier, code))
}

const DEFAULT_HOTKEY: &str = "Ctrl+Shift+Space";

#[tauri::command]
fn update_hotkey(app: tauri::AppHandle, hotkey: String) -> Result<(), String> {
    let new_shortcut = parse_hotkey(&hotkey)
        .ok_or_else(|| format!("Invalid hotkey: {hotkey}"))?;

    // Unregister all existing shortcuts, then register the new one
    app.global_shortcut()
        .unregister_all()
        .map_err(|e| format!("Failed to unregister shortcuts: {e}"))?;

    app.global_shortcut()
        .register(new_shortcut)
        .map_err(|e| format!("Failed to register hotkey '{hotkey}': {e}"))?;

    Ok(())
}

#[tauri::command]
fn update_cheatsheet_dir(app: tauri::AppHandle, dir: String) -> Result<(), String> {
    let path = std::path::PathBuf::from(&dir);
    if !path.is_dir() {
        return Err(format!("Directory does not exist: {dir}"));
    }

    // Restart the file watcher on the new directory
    watcher::start_watcher(app.clone(), path);

    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_store::Builder::default().build())
        .plugin(tauri_plugin_dialog::init())
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(|app, _shortcut, event| {
                    if event.state() == tauri_plugin_global_shortcut::ShortcutState::Pressed {
                        if let Some(window) = app.get_webview_window("main") {
                            if window.is_visible().unwrap_or(false)
                                && window.is_focused().unwrap_or(false)
                            {
                                // Window is visible and focused — hide it
                                let _ = window.hide();
                                let _ = window.emit("window-visibility", false);
                            } else {
                                // Window is hidden or not focused — show and bring to front
                                let _ = window.show();
                                let _ = window.set_focus();
                                let _ = window.emit("window-visibility", true);
                            }
                        }
                    }
                })
                .build(),
        )
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }

            // Load stored hotkey or use default
            let store = app.store("settings.json")
                .map_err(|e| {
                    log::error!("Failed to open settings store: {e}");
                    e
                })?;

            let hotkey_str = store
                .get("hotkey")
                .and_then(|v| v.as_str().map(|s| s.to_string()))
                .unwrap_or_else(|| DEFAULT_HOTKEY.to_string());

            let shortcut = parse_hotkey(&hotkey_str)
                .unwrap_or_else(|| {
                    log::error!("Invalid stored hotkey '{hotkey_str}', falling back to default");
                    parse_hotkey(DEFAULT_HOTKEY).unwrap()
                });

            app.global_shortcut().register(shortcut).map_err(|e| {
                log::error!("Failed to register global shortcut: {e}");
                e
            })?;

            // Determine which cheatsheet directory to watch
            let handle = app.handle().clone();
            let custom_dir = store
                .get("cheatsheetDir")
                .and_then(|v| v.as_str().map(|s| s.to_string()));

            let watch_dir = if let Some(ref dir) = custom_dir {
                let path = std::path::PathBuf::from(dir);
                if path.is_dir() {
                    Some(path)
                } else {
                    log::error!("Custom cheatsheet dir does not exist: {dir}");
                    commands::get_cheatsheet_dir_path(&handle).ok()
                }
            } else {
                commands::get_cheatsheet_dir_path(&handle).ok()
            };

            if let Some(dir) = watch_dir {
                watcher::start_watcher(handle, dir);
            }

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::get_cheatsheet_dir,
            commands::list_cheatsheets,
            commands::read_cheatsheet,
            update_hotkey,
            update_cheatsheet_dir,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
