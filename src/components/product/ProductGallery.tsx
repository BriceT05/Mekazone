"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/cn";

export function ProductGallery({ photos, title, badge }: { photos: string[]; title: string; badge?: string }) {
  const [index, setIndex] = useState(0);
  const current = photos[index] ?? photos[0];
  return (
    <div>
      <div className="relative overflow-hidden rounded-xl bg-white p-6 ring-1 ring-gris-fonce/15 sm:p-10">
        <div data-product-photo className="relative aspect-square w-full lg:aspect-[5/4]">
          <Image
            key={current}
            src={current}
            alt={photos.length > 1 ? `${title}, photo ${index + 1} sur ${photos.length}` : title}
            fill
            preload={index === 0}
            sizes="(min-width: 1440px) 720px, (min-width: 1024px) 50vw, 90vw"
            className={cn("object-contain", current.startsWith("/images/products/") && "drop-shadow-[0_18px_16px_rgb(0_0_0/0.22)]")}
          />
        </div>
        {badge ? (
          <span className={cn("absolute right-4 top-4 rounded-sm px-3 py-1 text-sm font-bold text-white", badge === "Épuisé" ? "bg-gris-fonce" : "bg-rouge")}>
            {badge}
          </span>
        ) : null}
      </div>
      {photos.length > 1 ? (
        <ul className="mt-3 grid grid-cols-5 gap-2 sm:gap-3">
          {photos.map((photo, position) => (
            <li key={photo}>
              <button
                type="button"
                aria-label={`Voir la photo ${position + 1}`}
                aria-pressed={position === index}
                onClick={() => setIndex(position)}
                className={cn(
                  "relative block aspect-square w-full overflow-hidden rounded-lg bg-white ring-inset transition-shadow",
                  position === index ? "ring-2 ring-bordeaux" : "ring-1 ring-gris-fonce/20 hover:ring-gris-fonce/60",
                )}
              >
                <Image src={photo} alt="" fill sizes="140px" className="object-contain p-1.5" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
