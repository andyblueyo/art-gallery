const HANDLE_REGEX = /^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/;

const RESERVED_HANDLES = new Set([
  "signup",
  "login",
  "dashboard",
  "explore",
  "api",
  "admin",
  "www",
  "app",
]);

export function isValidHandle(handle: string): boolean {
  const normalized = handle.toLowerCase().trim();
  if (normalized.length < 3 || normalized.length > 30) return false;
  if (!HANDLE_REGEX.test(normalized)) return false;
  if (RESERVED_HANDLES.has(normalized)) return false;
  return true;
}

export function normalizeHandle(handle: string): string {
  return handle.toLowerCase().trim();
}

/**
 * For a handle read from the database rather than typed into a form.
 * isValidHandle() tidies its input before it checks, so on its own it would
 * let "Abc " through.
 */
export function isSafeHandle(handle: string): boolean {
  return isValidHandle(handle) && handle === normalizeHandle(handle);
}

/** Address of an artist's gallery, or null if the handle can't have one. */
export function galleryHref(handle: string): string | null {
  return isSafeHandle(handle) ? `https://${handle}.galleryclub.online` : null;
}
