export function toQueryString(params: Record<string, string | number | boolean | undefined | null>) {
  const search = new URLSearchParams()

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") {
      continue
    }

    search.set(key, String(value))
  }

  const serialized = search.toString()
  return serialized ? `?${serialized}` : ""
}
