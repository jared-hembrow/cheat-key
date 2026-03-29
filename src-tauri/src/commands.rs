use std::fs;
use std::path::PathBuf;
use tauri::Manager;
use tauri_plugin_store::StoreExt;

/// Returns the default cheatsheet directory path (~Documents/cheat-key/).
fn default_cheatsheet_dir(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let document_dir = app
        .path()
        .document_dir()
        .map_err(|e| format!("Failed to resolve documents directory: {e}"))?;
    Ok(document_dir.join("cheat-key"))
}

/// Returns the effective cheatsheet directory, checking the store for a custom path.
fn cheatsheet_dir(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    if let Ok(store) = app.store("settings.json") {
        if let Some(custom) = store.get("cheatsheetDir").and_then(|v| v.as_str().map(|s| s.to_string())) {
            let path = PathBuf::from(&custom);
            if path.is_dir() {
                return Ok(path);
            }
        }
    }
    default_cheatsheet_dir(app)
}

const WELCOME_CHEATSHEET: &str = include_str!("welcome.md");

/// Ensures the cheatsheet directory exists, creating it if necessary.
/// Seeds a welcome cheatsheet if the directory is empty.
fn ensure_cheatsheet_dir(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let dir = cheatsheet_dir(app)?;
    let created = !dir.exists();
    if created {
        fs::create_dir_all(&dir)
            .map_err(|e| format!("Failed to create cheatsheet directory: {e}"))?;
    }

    // Seed welcome cheatsheet if the directory has no .md files
    let has_md = fs::read_dir(&dir)
        .ok()
        .map(|entries| {
            entries.filter_map(|e| e.ok()).any(|e| {
                e.path()
                    .extension()
                    .and_then(|ext| ext.to_str())
                    == Some("md")
            })
        })
        .unwrap_or(false);

    if !has_md {
        let welcome_path = dir.join("Welcome.md");
        let _ = fs::write(&welcome_path, WELCOME_CHEATSHEET);
    }

    Ok(dir)
}

/// Returns the cheatsheet directory path for internal use (non-command).
pub fn get_cheatsheet_dir_path(app: &tauri::AppHandle) -> Result<std::path::PathBuf, String> {
    ensure_cheatsheet_dir(app)
}

#[tauri::command]
pub fn get_cheatsheet_dir(app: tauri::AppHandle) -> Result<String, String> {
    let dir = ensure_cheatsheet_dir(&app)?;
    dir.to_str()
        .map(|s| s.to_string())
        .ok_or_else(|| "Cheatsheet directory path contains invalid UTF-8".to_string())
}

#[tauri::command]
pub fn list_cheatsheets(app: tauri::AppHandle) -> Result<Vec<String>, String> {
    let dir = ensure_cheatsheet_dir(&app)?;

    let mut files: Vec<String> = fs::read_dir(&dir)
        .map_err(|e| format!("Failed to read cheatsheet directory: {e}"))?
        .filter_map(|entry| {
            let entry = entry.ok()?;
            let path = entry.path();
            if path.is_file() && path.extension().and_then(|e| e.to_str()) == Some("md") {
                path.file_name()
                    .and_then(|n| n.to_str())
                    .map(|s| s.to_string())
            } else {
                None
            }
        })
        .collect();

    files.sort();
    Ok(files)
}

#[tauri::command]
pub fn read_cheatsheet(app: tauri::AppHandle, name: String) -> Result<String, String> {
    // Prevent path traversal
    if name.contains('/') || name.contains('\\') || name.contains("..") {
        return Err("Invalid cheatsheet name".to_string());
    }

    if !name.ends_with(".md") {
        return Err("Cheatsheet must be a .md file".to_string());
    }

    let dir = ensure_cheatsheet_dir(&app)?;
    let file_path = dir.join(&name);

    // Verify the resolved path is still within the cheatsheet directory
    let canonical_dir = dir
        .canonicalize()
        .map_err(|e| format!("Failed to resolve cheatsheet directory: {e}"))?;
    let canonical_file = file_path
        .canonicalize()
        .map_err(|_| format!("Cheatsheet not found: {name}"))?;

    if !canonical_file.starts_with(&canonical_dir) {
        return Err("Invalid cheatsheet name".to_string());
    }

    fs::read_to_string(&canonical_file)
        .map_err(|e| format!("Failed to read cheatsheet '{name}': {e}"))
}
