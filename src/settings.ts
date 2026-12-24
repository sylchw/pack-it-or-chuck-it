const memory = new Map<string, string>();

/** Settings that stay on the player's own device. With storage off they last for this visit. */
export function loadSetting(key: string): string | null {
  try {
    return localStorage.getItem(`pic.${key}`);
  } catch {
    return memory.get(key) ?? null;
  }
}

export function saveSetting(key: string, value: string): void {
  try {
    localStorage.setItem(`pic.${key}`, value);
  } catch {
    memory.set(key, value);
  }
}
