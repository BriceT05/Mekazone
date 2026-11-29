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
    <div className={cn("max-w-2xl text-noir", sizeClasses[size], className)}>
      {children}
    </div>
  );
}
