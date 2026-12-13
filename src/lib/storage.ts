/**
 * localStorage wrappers that never throw. Storage can be unavailable, for
 * example in some private-browsing modes or with a full quota.
 */
export function readString(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function writeString(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Not being able to save a preference is not worth surfacing.
  }
}
