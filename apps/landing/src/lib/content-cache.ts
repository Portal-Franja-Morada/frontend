const FRESH = "public, max-age=0, s-maxage=60, stale-while-revalidate=300";

/** Cache corta en el CDN: el admin publica y se ve sin redeploy del frontend. */
export function applyContentCache(headers: Headers, isError: boolean) {
  headers.set("Cache-Control", isError ? "no-store" : FRESH);
}
