"use client";

import { UtensilsCrossed } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useImageSrc } from "@/lib/images";
import { cn } from "@/lib/utils";

/** Image with shimmer placeholder and graceful fallback, themed via menu CSS variables. */
export function MenuImage({ src, alt, className, eager }: { src: string | null; alt: string; className?: string; eager?: boolean }) {
  const url = useImageSrc(src);
  const imgRef = useRef<HTMLImageElement>(null);
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const loaded = !!url && loadedUrl === url;
  const failed = !src || (!!url && failedUrl === url);

  // Images rendered in static HTML may finish loading before React hydrates and attaches onLoad.
  useEffect(() => {
    const el = imgRef.current;
    if (url && el && el.complete && el.naturalWidth > 0) setLoadedUrl(url);
  }, [url]);

  return (
    <div
      className={cn(
        !className?.includes("absolute") && "relative",
        "overflow-hidden bg-[color-mix(in_srgb,var(--m-text)_6%,transparent)]",
        className,
      )}
    >
      {!failed && url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={imgRef}
          src={url}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          onLoad={() => setLoadedUrl(url)}
          onError={() => setFailedUrl(url)}
          className={cn("absolute inset-0 size-full object-cover transition-opacity duration-500", loaded ? "opacity-100" : "opacity-0")}
        />
      )}
      {!loaded && !failed && <div className="skeleton absolute inset-0" />}
      {failed && (
        <div className="absolute inset-0 grid place-items-center text-[var(--m-muted)]">
          <UtensilsCrossed className="size-6 opacity-60" />
        </div>
      )}
    </div>
  );
}
