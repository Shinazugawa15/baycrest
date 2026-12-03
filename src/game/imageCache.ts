/** Shared image decode cache. Prevents duplicate decode work across scene changes. */
const imageLoads = new Map<string, Promise<void>>();

export function getImageRequestUrl(src: string, refreshKey = 0, attempt = 0): string {
  if (refreshKey === 0 && attempt === 0) return src;
  const url = new URL(src, window.location.href);
  if (refreshKey > 0) url.searchParams.set('image-refresh', String(refreshKey));
  if (attempt > 0) url.searchParams.set('image-retry', String(attempt));
  return url.href;
}

export function preloadImage(src: string): Promise<void> {
  const cached = imageLoads.get(src);
  if (cached) return cached;

  const load = new Promise<void>((resolve, reject) => {
    const image = new Image();
    image.decoding = 'async';
    let settled = false;
    const finish = (error?: Error) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      if (error) reject(error);
      else resolve();
    };
    const confirmDecoded = () => {
      if (typeof image.decode !== 'function') {
        finish();
        return;
      }
      void image.decode().then(
        () => finish(),
        () => {
          // Some Android WebViews reject decode() after onload even when the
          // image is complete and has valid dimensions. Treat that as ready.
          if (image.complete && image.naturalWidth > 0) finish();
          else finish(new Error(`Could not decode game image: ${src}`));
        }
      );
    };
    const timeout = window.setTimeout(
      () => finish(new Error(`Timed out loading game image: ${src}`)),
      4000
    );
    image.onload = confirmDecoded;
    image.onerror = () => finish(new Error(`Could not load game image: ${src}`));
    image.src = src;
    if (image.complete && image.naturalWidth > 0) confirmDecoded();
  });

  imageLoads.set(src, load);
  load.catch(() => imageLoads.delete(src));
  return load;
}

export async function preloadImageWithRetry(
  src: string,
  refreshKey: number,
  maxAttempts = 3
): Promise<number | null> {
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    try {
      await preloadImage(getImageRequestUrl(src, refreshKey, attempt));
      return attempt;
    } catch {
      if (attempt + 1 < maxAttempts) {
        await new Promise<void>((resolve) => window.setTimeout(resolve, 300 * (attempt + 1)));
      }
    }
  }
  return null;
}
