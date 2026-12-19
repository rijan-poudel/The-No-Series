// The theme choice outlives a single visit. It is kept in a first-party cookie
// rather than browser storage, because the site promises to keep nothing in
// localStorage or sessionStorage, and so the server can apply it before paint.
export type ThemeMode = "auto" | "light" | "dark";

const cookie = "money-theme";
const oneYear = 31536000;

/** Runs before the first paint so a saved theme does not flash. */
export const themeScript = `(function(){try{var m=document.cookie.match(/(?:^|; )${cookie}=(light|dark)/);if(m)document.documentElement.setAttribute("data-theme",m[1])}catch(e){}})();`;

/** The theme the inline script applied, or "auto" when the reader never chose. */
export function savedTheme(): ThemeMode {
  const applied = document.documentElement.dataset.theme;
  return applied === "light" || applied === "dark" ? applied : "auto";
}

export function saveTheme(mode: ThemeMode) {
  if (mode === "auto") delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = mode;
  const secure = location.protocol === "https:" ? "; secure" : "";
  const value = mode === "auto" ? `; max-age=0` : `; max-age=${oneYear}`;
  document.cookie = `${cookie}=${mode}; path=/; samesite=lax${secure}${value}`;
}
