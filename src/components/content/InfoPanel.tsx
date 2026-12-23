import { cn } from "@/lib/cn";

type InfoPanelProps = {
  title?: string;
  tone?: "info" | "warning";
  children: React.ReactNode;
  className?: string;
};

const toneClasses: Record<NonNullable<InfoPanelProps["tone"]>, string> = {
  info: "border-bordeaux/20 bg-bordeaux/5",
  warning: "border-rouge/30 bg-rouge/5",
};

export function InfoPanel({ title, tone = "info", children, className }: InfoPanelProps) {
  return (
    <aside
      role="note"
      className={cn("max-w-3xl rounded-lg border p-5 md:p-6", toneClasses[tone], className)}
    >
      {title ? <p className="mb-2 font-semibold text-noir">{title}</p> : null}
      <div className="text-sm leading-relaxed text-gris-fonce">{children}</div>
    </aside>
  );
}
