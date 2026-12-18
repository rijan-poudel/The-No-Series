export function appendSearchParams(
  targetPath: string,
  query: Record<string, string | string[] | undefined>,
  defaults?: Record<string, string>,
): string {
  const params = new URLSearchParams();
  if (defaults) {
    for (const [k, v] of Object.entries(defaults)) {
      params.set(k, v);
    }
  }
  for (const [k, v] of Object.entries(query)) {
    if (typeof v === "string" && v !== "") {
      params.set(k, v);
    } else if (Array.isArray(v) && v[0]) {
      params.set(k, v[0]);
    }
  }
  const str = params.toString();
  return str ? `${targetPath}?${str}` : targetPath;
}
