import Link from "next/link";
import { Container } from "@/components/ui/Container";

export default function NotFound() {
  return (
    <section className="py-16 md:py-24">
      <Container>
        <div className="max-w-2xl">
          <h1 className="font-heading text-3xl font-bold text-noir md:text-4xl">
            Page introuvable
          </h1>
          <p className="mt-4 text-base leading-relaxed text-gris-fonce">
            La page que vous recherchez n&apos;existe pas ou a été déplacée.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center rounded-md bg-bordeaux px-4 text-sm font-medium text-white transition-colors hover:bg-bordeaux/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bordeaux"
            >
              Retour à l&apos;accueil
            </Link>
            <Link
              href="/#categories-heading"
              className="inline-flex min-h-11 items-center rounded-md border border-gris-fonce/20 px-4 text-sm font-medium text-noir transition-colors hover:border-bordeaux hover:text-bordeaux focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bordeaux"
            >
              Voir les catégories
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
