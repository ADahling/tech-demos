const PREFIX = 'ask-dahling:'

export function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw === null ? fallback : (JSON.parse(raw) as T)
  } catch {
    return fallback
  }
}

export function saveJSON(key: string, value: unknown): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    // storage full or unavailable — demo keeps working in memory
  }
}

export function removeKey(key: string): void {
  try {
    localStorage.removeItem(PREFIX + key)
  } catch {
    // ignore
  }
}

export function clearAllDemoData(): void {
  try {
    const doomed: string[] = []
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (k?.startsWith(PREFIX) && k !== PREFIX + 'settings' && k !== PREFIX + 'theme') doomed.push(k)
    }
    doomed.forEach((k) => localStorage.removeItem(k))
  } catch {
    // ignore
  }
}

export interface LiveSettings {
  apiKey: string
  baseUrl: string
  model: string
}

export const DEFAULT_SETTINGS: LiveSettings = {
  apiKey: '',
  baseUrl: 'https://api.openai.com/v1',
  model: 'gpt-4o-mini',
}

export const loadSettings = (): LiveSettings => ({ ...DEFAULT_SETTINGS, ...loadJSON<Partial<LiveSettings>>('settings', {}) })
export const saveSettings = (s: LiveSettings): void => saveJSON('settings', s)
