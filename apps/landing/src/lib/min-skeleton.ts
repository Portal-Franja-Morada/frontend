// Al reintentar, el esqueleto se muestra al menos este tiempo. Sin esto, una
// respuesta rápida lo haría aparecer y desaparecer en un parpadeo.
export const MIN_SKELETON_MS = 400;

export async function withMinSkeleton<T>(work: Promise<T>): Promise<T> {
  const [result] = await Promise.all([
    work,
    new Promise<void>((resolve) => window.setTimeout(resolve, MIN_SKELETON_MS)),
  ]);
  return result;
}
