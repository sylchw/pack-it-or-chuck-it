/** Settings that stay on the player's own device. Works with storage turned off. */
export function loadSetting(key: string): string | null {
  try {
    return localStorage.getItem(`pic.${key}`);
  } catch {
    return null;
  }
}

export function saveSetting(key: string, value: string): void {
  try {
    localStorage.setItem(`pic.${key}`, value);
  } catch {
    // Storage is off; the setting lasts for this visit only.
  }
}
