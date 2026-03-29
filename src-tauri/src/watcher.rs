use notify_debouncer_mini::{new_debouncer, DebouncedEventKind};
use std::path::PathBuf;
use std::sync::mpsc;
use std::time::Duration;
use tauri::Emitter;

pub fn start_watcher(app_handle: tauri::AppHandle, dir: PathBuf) {
    std::thread::spawn(move || {
        let (tx, rx) = mpsc::channel();

        let mut debouncer = match new_debouncer(Duration::from_millis(500), tx) {
            Ok(d) => d,
            Err(e) => {
                log::error!("Failed to create file watcher: {e}");
                return;
            }
        };

        if let Err(e) = debouncer
            .watcher()
            .watch(&dir, notify::RecursiveMode::NonRecursive)
        {
            log::error!("Failed to watch directory: {e}");
            return;
        }

        log::info!("File watcher started for: {}", dir.display());

        loop {
            match rx.recv() {
                Ok(Ok(events)) => {
                    let mut changed = false;
                    for event in &events {
                        if event.kind == DebouncedEventKind::Any {
                            let path = &event.path;
                            if path
                                .extension()
                                .and_then(|e| e.to_str())
                                .map(|e| e == "md")
                                .unwrap_or(false)
                            {
                                changed = true;
                            }
                        }
                    }
                    if changed {
                        let _ = app_handle.emit("cheatsheet-files-changed", ());
                    }
                }
                Ok(Err(e)) => {
                    log::error!("File watcher error: {e:?}");
                }
                Err(_) => {
                    log::info!("File watcher channel closed, stopping");
                    break;
                }
            }
        }
    });
}
