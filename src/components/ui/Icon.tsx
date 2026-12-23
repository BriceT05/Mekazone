import type { IconName } from "@/data/home";
import { cn } from "@/lib/cn";

/**
 * Icône monochrome décorative issue de public/icons/ui.
 * Rendue par masque CSS : elle prend la couleur du texte courant (`currentColor`),
 * ce qu'une balise <img> ne permet pas (icônes blanches sur fond sombre, etc.).
 */
export function Icon({ name, className }: { name: IconName; className?: string }) {
  const url = `url(/icons/ui/${name}.svg)`;
  return (
    <span
      aria-hidden="true"
      className={cn("inline-block h-5 w-5 shrink-0 bg-current", className)}
      style={{
        maskImage: url,
        WebkitMaskImage: url,
        maskSize: "contain",
        WebkitMaskSize: "contain",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        maskPosition: "center",
        WebkitMaskPosition: "center",
      }}
    />
  );
}
