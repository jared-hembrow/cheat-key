import { invoke } from "@tauri-apps/api/core";

export async function getCheatsheetDir(): Promise<string> {
  return invoke<string>("get_cheatsheet_dir");
}

export async function listCheatsheets(): Promise<string[]> {
  return invoke<string[]>("list_cheatsheets");
}

export async function readCheatsheet(name: string): Promise<string> {
  return invoke<string>("read_cheatsheet", { name });
}
