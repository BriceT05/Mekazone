import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/content/Breadcrumb";
import { ProductActions } from "@/components/product/ProductActions";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductCard } from "@/components/shop/ProductCard";
import { Container } from "@/components/ui/Container";
import { getCategoryLabel } from "@/data/home";
import { shopHref } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { findProduct, productHref } from "@/lib/product-url";
import { getProductDetails, getShopData } from "@/lib/shop-data";
import { getSiteUrl } from "@/lib/site-url";
import { getUnitPrice, isSoldOut } from "@/types/product";
import { whatsappHref } from "@/types/settings";

type Props = PageProps<"/produit/[slug]">;

// Un produit ajouté après la mise en ligne reçoit une page complète dès la première visite
// (texte, aperçu de partage), et une adresse inconnue un vrai statut 404.
export const ensureStatic = "navigation";

export async function generateStaticParams() {
  const { products } = await getShopData();
  // Next.js demande au moins une adresse, même quand la boutique est vide.
  return products.length > 0 ? products.map(({ slug }) => ({ slug })) : [{ slug: "aucun-produit" }];
}

async function loadProduct(params: Props["params"]) {
  const { slug } = await params;
  const shop = await getShopData();
  const product = findProduct(shop.products, slug);
  if (!product) notFound();
  return { ...shop, product, details: await getProductDetails(product.id) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { product, details } = await loadProduct(params);
  const url = productHref(product);
  const price = getUnitPrice(product);
  const text = details.description.replace(/\s+/g, " ").slice(0, 140);
  const description = [
    product.kind === "real" && price ? formatPrice(price.amount) : null,
    text || `${product.title}, ${getCategoryLabel(product.category)}, chez MEKAZONE.`,
  ].filter(Boolean).join(" · ");
  const hasPhoto = product.kind === "real" && !product.image.endsWith(".svg");
  const image = hasPhoto
    ? { url: product.image, alt: product.title }
    : { url: "/og/og-accueil.jpg", width: 1200, height: 630, alt: "MEKAZONE" };
  return {
    title: product.title,
    description,
    alternates: { canonical: url },
    // Un produit d'exemple n'a rien à faire dans Google.
    robots: product.kind === "demo" ? { index: false } : undefined,
    openGraph: { title: product.title, description, url, siteName: "MEKAZONE", type: "website", locale: "fr_SN", images: [image] },
  };
}

export default async function ProductPage({ params }: Props) {
  const { product, products, settings, details } = await loadProduct(params);
  const siteUrl = getSiteUrl() ?? "";
  const price = getUnitPrice(product);
  const soldOut = isSoldOut(product);
  const oldPrice = product.kind === "real" && product.promoPrice ? product.price : null;
  const badge = product.kind === "demo" ? "Démo" : soldOut ? "Épuisé" : oldPrice ? "Promo" : undefined;
  const photos = [...new Set([product.image, ...details.gallery])];
  const similar = products.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 4);
  const question = `Bonjour MEKAZONE, j'ai une question sur ce produit : ${product.title}\n${siteUrl}${productHref(product)}`;

  const structuredData = product.kind === "real" ? {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    image: photos.map((photo) => (photo.startsWith("/") ? `${siteUrl}${photo}` : photo)),
    description: details.description || undefined,
    offers: {
      "@type": "Offer",
      url: `${siteUrl}${productHref(product)}`,
      priceCurrency: "XOF",
      price: price?.amount,
      availability: `https://schema.org/${soldOut ? "OutOfStock" : "InStock"}`,
    },
  } : null;

  return (
    <div className="scroll-mt-60 overflow-x-clip pb-14 md:pb-20">
      {structuredData ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
        />
      ) : null}
      <Container size="wide">
        <Breadcrumb
          className="pb-5"
          items={[{ label: "Accueil", href: "/" }, { label: "Boutique", href: "/boutique" }, { label: getCategoryLabel(product.category), href: shopHref({ categorie: product.category }) }, { label: product.title }]}
        />
        <article data-product className="mt-6 grid gap-8 md:mt-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14">
          <ProductGallery photos={photos} title={product.title} badge={badge} />
          <div className="min-w-0">
            <p className="text-sm font-medium text-gris-fonce">{getCategoryLabel(product.category)}</p>
            <h1 className="mt-1 break-words text-3xl leading-tight md:text-[2.6rem]">{product.title}</h1>
            <p className="mt-4 flex flex-wrap items-baseline gap-x-3">
              <span className="font-heading text-3xl font-bold text-bordeaux md:text-4xl">
                {price ? formatPrice(price.amount) : "Prix à venir"}
              </span>
              {oldPrice ? (
                <s className="text-lg text-gris-fonce">
                  <span className="sr-only">Ancien prix : </span>
                  {formatPrice(oldPrice.amount)}
                </s>
              ) : null}
            </p>
            {product.kind === "demo" ? (
              <p className="mt-2 text-sm text-gris-fonce">
                Ce produit est un exemple : son prix est fictif et il ne peut pas être commandé.
              </p>
            ) : (
              <p className={soldOut ? "mt-2 text-sm font-semibold text-gris-fonce" : "mt-2 text-sm font-semibold text-[#17663a]"}>
                {soldOut ? "Épuisé pour le moment" : "En stock"}
              </p>
            )}
            <div className="mt-6">
              <ProductActions
                id={product.id}
                title={product.title}
                soldOut={soldOut}
                questionHref={
                  settings.whatsapp && product.kind === "real"
                    ? `${whatsappHref(settings.whatsapp)}?text=${encodeURIComponent(question)}`
                    : null
                }
              />
            </div>
            {details.description ? (
              <section className="mt-8">
                <h2 className="text-xl">Description</h2>
                <p className="mt-2 max-w-[65ch] whitespace-pre-line break-words text-base leading-relaxed text-gris-fonce">
                  {details.description}
                </p>
              </section>
            ) : null}
            {settings.delivery_zones.length > 0 || settings.payment_methods.length > 0 ? (
              <dl className="mt-8 divide-y divide-gris-fonce/15 border-y border-gris-fonce/15 text-sm">
                {settings.delivery_zones.length > 0 ? (
                  <div className="grid gap-1 py-4 sm:grid-cols-[7rem_1fr]">
                    <dt className="font-semibold text-noir">Livraison</dt>
                    <dd className="text-gris-fonce">
                      {settings.delivery_zones.slice(0, 4).map((zone) => (
                        <span key={zone.name} className="block">
                          {zone.name} : {zone.price === null ? "prix sur demande" : zone.price === 0 ? "gratuite" : formatPrice(zone.price)}
                          {zone.delay ? `, ${zone.delay}` : null}
                        </span>
                      ))}
                      <Link href="/livraison" className="mt-1 inline-flex min-h-8 items-center font-semibold text-bordeaux underline underline-offset-4">
                        Tout sur la livraison
                      </Link>
                    </dd>
                  </div>
                ) : null}
                {settings.payment_methods.length > 0 ? (
                  <div className="grid gap-1 py-4 sm:grid-cols-[7rem_1fr]">
                    <dt className="font-semibold text-noir">Paiement</dt>
                    <dd className="text-gris-fonce">{settings.payment_methods.join(", ")}</dd>
                  </div>
                ) : null}
              </dl>
            ) : null}
          </div>
        </article>
        {similar.length > 0 ? (
          <section aria-labelledby="similaires" className="mt-14 md:mt-20">
            <h2 id="similaires" className="text-2xl md:text-3xl">Dans la même catégorie</h2>
            <ul className="mt-5 grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-4">
              {similar.map((item) => (
                <li key={item.id}><ProductCard product={item} /></li>
              ))}
            </ul>
          </section>
        ) : null}
      </Container>
    </div>
  );
}
