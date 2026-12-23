import Image from "next/image";
import { cn } from "@/lib/cn";

type PageHeaderProps = {
  title: string;
  intro?: string;
  updatedAt?: string;
  className?: string;
};

export function PageHeader({ title, intro, updatedAt, className }: PageHeaderProps) {
  return (
    <header className={cn("mb-10 relative isolate before:absolute before:-inset-x-[50vw] before:-top-px before:bottom-0 before:-z-10 before:bg-noir pb-10 pt-4 text-white md:mb-14 md:pb-14", className)}>
      {/* Rappel de la photo du hero, fondue dans le bandeau */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -top-16 bottom-0 -z-10 hidden w-[36rem] overflow-hidden mix-blend-lighten [mask-image:linear-gradient(to_right,transparent,black_45%)] lg:block"
      >
        <Image src="/images/hero/hero-mobile-on.jpg" alt="" fill sizes="576px" className="object-cover object-[50%_35%]" />
      </div>
      <h1 className="max-w-[20ch] font-wide text-[2.1rem] font-extrabold italic leading-[1.05] tracking-[-0.02em] md:text-[3.25rem]">{title}</h1>
      {intro ? (
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/80 md:text-lg">
          {intro}
        </p>
      ) : null}
      {updatedAt ? (
        <p className="mt-4 text-xs font-medium text-white/65">
          Dernière mise à jour : {updatedAt}
        </p>
      ) : null}
    </header>
  );
}
