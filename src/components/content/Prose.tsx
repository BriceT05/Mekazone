import { cn } from "@/lib/cn";

type ProseProps = {
  children: React.ReactNode;
  size?: "sm" | "md" | "lg";
  className?: string;
};

const sizeClasses: Record<NonNullable<ProseProps["size"]>, string> = {
  sm: "text-sm leading-relaxed",
  md: "text-base leading-relaxed",
  lg: "text-lg leading-relaxed",
};

export function Prose({ children, size = "md", className }: ProseProps) {
  return (
    <div className={cn("max-w-2xl text-noir [&_h2+p]:mt-3 [&_h2:not(:first-child)]:mt-10 [&_li]:mt-1.5 [&_li]:marker:text-bordeaux [&_p]:mt-4 [&_ul]:mt-3", sizeClasses[size], className)}>
      {children}
    </div>
  );
}
