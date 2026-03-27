#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use serde::Serialize;
use std::fs;
use std::path::PathBuf;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct FileEntry {
    name: String,
    kind: &'static str,
    size: Option<u64>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct DirectoryListing {
    directory: String,
    entries: Vec<FileEntry>,
}

#[tauri::command]
fn list_current_dir() -> Result<DirectoryListing, String> {
    let current_dir = std::env::current_dir().map_err(|error| error.to_string())?;
    let mut entries = read_entries(&current_dir).map_err(|error| error.to_string())?;

    entries.sort_by(|left, right| left.name.to_lowercase().cmp(&right.name.to_lowercase()));

    Ok(DirectoryListing {
        directory: current_dir.display().to_string(),
        entries,
    })
}

fn read_entries(path: &PathBuf) -> std::io::Result<Vec<FileEntry>> {
    let mut entries = Vec::new();

    for entry in fs::read_dir(path)? {
        let entry = entry?;
        let metadata = entry.metadata()?;
        let file_type = metadata.file_type();
        let kind = if file_type.is_dir() {
            "directory"
        } else if file_type.is_file() {
            "file"
        } else {
            "other"
        };

        entries.push(FileEntry {
            name: entry.file_name().to_string_lossy().into_owned(),
            kind,
            size: if file_type.is_file() {
                Some(metadata.len())
            } else {
                None
            },
        });
    }

    Ok(entries)
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![list_current_dir])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
