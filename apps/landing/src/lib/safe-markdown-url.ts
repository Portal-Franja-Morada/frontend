const ALLOWED_ABSOLUTE_PROTOCOLS = new Set(["http:", "https:", "mailto:"]);

/** Sanitiza URLs de enlaces en Markdown (react-markdown `urlTransform`). */
export function safeMarkdownUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) {
    return "";
  }

  if (trimmed.startsWith("#")) {
    return trimmed;
  }

  if (trimmed.startsWith("/")) {
    if (trimmed.startsWith("//")) {
      return "";
    }
    return trimmed;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return "";
  }

  const protocol = parsed.protocol.toLowerCase();
  if (!ALLOWED_ABSOLUTE_PROTOCOLS.has(protocol)) {
    return "";
  }

  return trimmed;
}
