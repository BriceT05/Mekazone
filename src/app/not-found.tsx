import Image from "next/image";
import Link from "next/link";
import { SiteShell } from "@/components/layout/SiteShell";
import { Container } from "@/components/ui/Container";

export default function NotFound() {
  return (
    <SiteShell>
    <section className="bg-noir py-16 text-white md:py-24">
      <Container size="wide" className="flex flex-col items-center text-center">
        <p
          aria-hidden="true"
          className="flex items-center font-wide text-[clamp(6rem,24vw,15rem)] font-extrabold italic leading-none"
        >
          4
          <Image
            src="/images/products/demo/roue-alliage.webp"
            alt=""
            width={900}
            height={900}
            sizes="(min-width: 768px) 260px, 24vw"
            priority
            className="mx-[0.02em] w-[1.05em] rounded-full motion-safe:animate-[spin_1.6s_cubic-bezier(0.15,0.8,0.2,1)_1]"
          />
          4
        </p>
        <h1 className="mt-8 text-3xl md:text-4xl">Page introuvable</h1>
        <p className="mt-3 max-w-md text-base leading-relaxed text-white/80">
          Cette page n&apos;existe pas ou a changé d&apos;adresse. Repartez de l&apos;accueil ou d&apos;une catégorie.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="pressable inline-flex h-12 items-center rounded-full bg-bordeaux px-7 font-semibold hover:bg-rouge focus-visible:outline-white"
          >
            Retour à l&apos;accueil
          </Link>
          <Link
            href="/#categories"
            className="pressable inline-flex h-12 items-center rounded-full px-7 font-semibold ring-1 ring-white/35 hover:bg-white/10 focus-visible:outline-white"
          >
            Voir les catégories
          </Link>
        </div>
      </Container>
    </section>
    </SiteShell>
  );
}
