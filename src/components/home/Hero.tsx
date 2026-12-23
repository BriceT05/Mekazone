import { getImageProps } from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { heroContent } from "@/data/home";

/** Photo recadrée par écran : la voiture est à droite sur grand écran, sous le texte sur mobile. */
function HeroPhoto({ lights, alt, className }: { lights: "on" | "off"; alt: string; className?: string }) {
  const common = { alt, sizes: "100vw", loading: "eager", fetchPriority: "high" } as const;
  const { props: desktop } = getImageProps({
    ...common,
    src: `/images/hero/hero-phares-${lights}.jpg`,
    width: 2880,
    height: 1240,
    quality: 75,
  });
  const { props: mobile } = getImageProps({
    ...common,
    src: `/images/hero/hero-mobile-${lights}.jpg`,
    width: 1400,
    height: 847,
    quality: 75,
  });
  return (
    <picture className={className}>
      <source media="(min-width: 768px)" srcSet={desktop.srcSet} sizes="100vw" />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- alt fourni par getImageProps */}
      <img
        {...mobile}
        className="absolute inset-x-0 bottom-0 h-auto w-full md:inset-0 md:h-full md:object-cover md:object-[100%_45%]"
      />
    </picture>
  );
}

/** D. Bannière hero : les phares de la voiture s'allument à l'arrivée et éclairent la marque. */
export function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-[#040405] text-white">
      <div className="absolute inset-0 -z-10">
        <HeroPhoto lights="off" alt="" />
        <HeroPhoto lights="on" alt={heroContent.imageAlt} className="hero-lights absolute inset-0" />
        {/* Tablette : la voiture passe sous le texte, on assombrit la gauche pour la lisibilité */}
        <div className="absolute inset-0 hidden bg-gradient-to-r from-[#040405] from-15% via-[#040405]/75 via-45% to-transparent to-70% md:block lg:hidden" />
      </div>
      <Container
        size="wide"
        className="flex flex-col pb-[72vw] pt-10 md:min-h-[min(40vw,620px)] md:justify-center md:pb-28 md:pt-16"
      >
        <h1>
          <span className="hero-brand block font-wide text-[clamp(2.6rem,12.2vw,3.6rem)] font-extrabold italic leading-none tracking-[-0.03em] md:text-[clamp(3.4rem,6.1vw,5.75rem)]">
            {heroContent.brandStart}
            <span className="text-rouge">{heroContent.brandEnd}</span>
          </span>
          <span className="hero-copy mt-4 block max-w-[16ch] font-heading text-[1.7rem] font-bold leading-tight md:max-w-[18ch] md:text-[clamp(1.9rem,2.7vw,2.6rem)]">
            {heroContent.title}
          </span>
        </h1>
        <div className="hero-copy">
          <ul className="mt-4 flex max-w-md flex-wrap text-base leading-relaxed text-white/85 md:text-lg">
            {heroContent.universes.map((universe, index) => (
              <li key={universe} className="whitespace-nowrap">
                {universe}
                {index < heroContent.universes.length - 1 ? (
                  <span aria-hidden="true" className="px-2 text-white/50">
                    •
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
          <Link
            href={heroContent.ctaHref}
            className="pressable group mt-7 inline-flex h-14 items-center gap-3 rounded-full bg-bordeaux px-8 text-lg font-semibold text-white ring-1 ring-white/15 hover:bg-rouge focus-visible:outline-white"
          >
            {heroContent.cta}
            <Icon
              name="arrow-right"
              className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
            />
          </Link>
        </div>
      </Container>
    </section>
  );
}
