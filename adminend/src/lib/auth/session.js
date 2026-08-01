// Sessions are held only in the API's httpOnly cookie. Never persist JWTs in
// localStorage, where an XSS vulnerability could steal them.
export function getToken() {
  return null;
}

export function setToken() {
  // Kept as a no-op during the cookie-only session migration.
}

export function clearToken() {
  // Kept as a no-op during the cookie-only session migration.
}
