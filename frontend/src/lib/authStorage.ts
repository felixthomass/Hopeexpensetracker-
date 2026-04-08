/** Session storage keys — bump version if you need to invalidate all clients. */
export const STORAGE_USER = "expense_tracker_user_v1";
export const STORAGE_TOKEN = "expense_tracker_token_v1";

/** Legacy keys from older builds; remove so old sessions (e.g. deleted accounts) disappear. */
export function clearLegacyAuthStorage() {
  localStorage.removeItem("user");
  localStorage.removeItem("token");
}
