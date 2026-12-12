"use client";

import Image from "next/image";
import { Sprout } from "lucide-react";
import { useState } from "react";

type Props = {
  src?: string | null;
  alt: string;
  width: number;
  height: number;
  sizes?: string;
  className?: string;
  iconClassName?: string;
};

/** Image with a graceful in-place fallback when the photo is missing or fails to load. */
export function CropImage({
  src,
  alt,
  width,
  height,
  sizes,
  className,
  iconClassName = "h-10 w-10",
}: Props) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = failedSrc === src;

  if (!src || failed) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-forest-100 text-forest-400">
        <Sprout className={iconClassName} aria-hidden />
        <span className="sr-only">{alt}</span>
      </div>
    );
  }

  const local = src.startsWith("/");

  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      sizes={sizes}
      className={className}
      unoptimized={local}
      onError={() => setFailedSrc(src ?? null)}
    />
  );
}
