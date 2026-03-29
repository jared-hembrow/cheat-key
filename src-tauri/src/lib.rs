mod commands;
mod watcher;

use tauri::{Emitter, Manager};
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Modifiers, Shortcut};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .plugin(
      tauri_plugin_global_shortcut::Builder::new()
        .with_handler(|app, _shortcut, event| {
          if event.state() == tauri_plugin_global_shortcut::ShortcutState::Pressed {
            if let Some(window) = app.get_webview_window("main") {
              if window.is_visible().unwrap_or(false) {
                let _ = window.hide();
                let _ = window.emit("window-visibility", false);
              } else {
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

      // Register global hotkey: Ctrl+Shift+Space
      let shortcut = Shortcut::new(Some(Modifiers::CONTROL | Modifiers::SHIFT), Code::Space);
      app.global_shortcut().register(shortcut).map_err(|e| {
        log::error!("Failed to register global shortcut: {e}");
        e
      })?;

      // Start filesystem watcher on the cheatsheet directory
      let handle = app.handle().clone();
      if let Ok(dir) = commands::get_cheatsheet_dir_path(&handle) {
        watcher::start_watcher(handle, dir);
      }

      Ok(())
    })
    .invoke_handler(tauri::generate_handler![
      commands::get_cheatsheet_dir,
      commands::list_cheatsheets,
      commands::read_cheatsheet,
    ])
    .run(tauri::generate_context!())
    .expect("error while running tauri application");
}
