import { cn } from "@/lib/cn";

const sizeClasses = {
  default: "max-w-7xl",
  // Largeur de la maquette d'accueil (header, hero, catalogue).
  wide: "max-w-[1440px]",
} as const;

export function Container({
  className,
  children,
  size = "default",
  ...props
}: React.ComponentProps<"div"> & { size?: keyof typeof sizeClasses }) {
  return (
    <div
      className={cn("mx-auto w-full px-4 sm:px-6 lg:px-8", sizeClasses[size], className)}
      {...props}
    >
      {children}
    </div>
  );
}
