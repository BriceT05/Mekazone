import Link from "next/link";
import { cn } from "@/lib/cn";

type RelatedLink = { label: string; href: string };

type RelatedLinksProps = {
  links: RelatedLink[];
  title?: string;
  className?: string;
};

export function RelatedLinks({ links, title = "À lire aussi", className }: RelatedLinksProps) {
  if (!links.length) return null;
  return (
    <nav aria-labelledby="related-links-heading" className={cn("mt-10", className)}>
      <h2
        id="related-links-heading"
        className="text-xl font-bold text-noir"
      >
        {title}
      </h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="inline-flex min-h-11 items-center rounded-full border border-gris-fonce/25 px-5 text-sm font-medium text-noir transition-colors hover:border-bordeaux hover:text-bordeaux focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bordeaux"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
