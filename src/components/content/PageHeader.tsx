import { cn } from "@/lib/cn";

type PageHeaderProps = {
  title: string;
  intro?: string;
  eyebrow?: string;
  updatedAt?: string;
  className?: string;
};

export function PageHeader({ title, intro, eyebrow, updatedAt, className }: PageHeaderProps) {
  return (
    <header className={cn("mb-8", className)}>
      {eyebrow ? (
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-bordeaux">
          {eyebrow}
        </p>
      ) : null}
      <h1 className="font-heading text-3xl font-bold text-noir md:text-4xl">{title}</h1>
      {intro ? (
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-gris-fonce md:text-lg">
          {intro}
        </p>
      ) : null}
      {updatedAt ? (
        <p className="mt-4 text-xs font-medium text-gris-fonce/70">
          Dernière mise à jour : {updatedAt}
        </p>
      ) : null}
    </header>
  );
}
