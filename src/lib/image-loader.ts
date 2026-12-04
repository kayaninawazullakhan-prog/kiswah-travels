// Unsplash serves resized, compressed images from URL parameters, so we ask for exactly the width needed.
export default function unsplashLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  if (src.startsWith("https://images.unsplash.com/")) {
    return `${src}?auto=format&fit=crop&w=${width}&q=${quality ?? 70}`;
  }
  return src;
}
