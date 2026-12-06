"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

export function ProductGallery({ imagenes, nombre }: { imagenes: string[]; nombre: string }) {
  const [actual, setActual] = useState(0);
  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-muted ring-1 ring-foreground/10">
        <Image
          key={imagenes[actual]}
          src={imagenes[actual]}
          alt={`${nombre} — foto ${actual + 1}`}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover animate-in fade-in-0 duration-300"
        />
      </div>
      {imagenes.length > 1 && (
        <div className="flex gap-2">
          {imagenes.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setActual(i)}
              aria-label={`Ver foto ${i + 1}`}
              aria-current={i === actual}
              className={cn(
                "relative size-20 overflow-hidden rounded-lg ring-2 transition",
                i === actual ? "ring-primary" : "ring-transparent opacity-70 hover:opacity-100",
              )}
            >
              <Image src={src} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
