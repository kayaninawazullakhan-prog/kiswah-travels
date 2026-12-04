"use client";
import Image from "next/image";
import { useState } from "react";
import { ImageOff } from "lucide-react";
import { IMAGES, imageAlt, imageBase, isImageKey } from "@/lib/images";

type Props = {
  k?: string | null;
  src?: string | null;
  alt?: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  label?: string;
};

/** Responsive, lazy-loaded photo with an honest fallback tile if the image can't load or isn't available. */
export function Photo({ k, src, alt, sizes = "(max-width: 768px) 100vw, 33vw", priority, className = "", label }: Props) {
  const [failed, setFailed] = useState(false);
  const url = isImageKey(k) ? imageBase(k) : src?.startsWith("https://") ? src : null;
  const text = alt ?? (isImageKey(k) ? imageAlt(k) : label ?? "");
  if (!url || failed) {
    return (
      <div className={`${className.includes("absolute") ? "" : "relative"} flex items-center justify-center bg-gradient-to-br from-sky to-white text-muted ${className}`} role="img" aria-label={text || "Photo coming soon"}>
        <div className="flex flex-col items-center gap-1 text-xs"><ImageOff size={22} aria-hidden /><span>{label ?? "Photo coming soon"}</span></div>
      </div>
    );
  }
  return (
    <div className={`${className.includes("absolute") ? "" : "relative"} overflow-hidden bg-sky ${className}`}>
      <Image src={url} alt={text} fill sizes={sizes} priority={priority} loading={priority ? "eager" : "lazy"} onError={() => setFailed(true)} className="object-cover" />
    </div>
  );
}

export { IMAGES };
