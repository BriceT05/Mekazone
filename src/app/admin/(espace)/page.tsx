import Link from "next/link";
import { ProductList } from "@/components/admin/ProductList";
import { Icon } from "@/components/ui/Icon";
import { getSettings, listProducts } from "@/lib/admin/queries";
import { hasContact } from "@/types/settings";

const DONE: Record<string, string> = {
  ajoute: "Le produit est ajouté.",
  modifie: "Le produit est enregistré.",
};

export default async function AdminProductsPage({ searchParams }: PageProps<"/admin">) {
  const [products, settings, { fait }] = await Promise.all([listProducts(), getSettings(), searchParams]);
  const missing = [
    !hasContact(settings) && { href: "/admin/contact", label: "Ajouter votre téléphone" },
    settings.delivery_zones.length === 0 && { href: "/admin/livraison", label: "Ajouter vos zones de livraison" },
    settings.payment_methods.length === 0 && { href: "/admin/paiement", label: "Choisir vos moyens de paiement" },
  ].filter((item) => item !== false);
  const done = typeof fait === "string" ? DONE[fait] : undefined;

  return (
    <>
      {done ? (
        <p role="status" className="menu-panel mb-6 flex items-center gap-3 rounded-xl bg-[#1d7a46] p-4 text-lg font-semibold text-white">
          <Icon name="check" className="h-6 w-6" /> {done} Le site est à jour.
        </p>
      ) : null}
      {missing.length > 0 ? (
        <section aria-labelledby="missing" className="mb-8 rounded-xl bg-white p-5 ring-1 ring-gris-fonce/15">
          <h2 id="missing" className="text-xl">Il reste à compléter</h2>
          <ul className="mt-3 flex flex-wrap gap-3">
            {missing.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-gris-clair px-4 text-base font-semibold text-bordeaux hover:bg-bordeaux hover:text-white">
                  {item.label} <Icon name="arrow-right" className="h-4 w-4" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl">Vos produits</h1>
        <Link href="/admin/produits/nouveau" className="pressable inline-flex h-14 w-full items-center justify-center gap-3 rounded-lg bg-bordeaux px-6 text-lg font-semibold text-white hover:bg-rouge sm:w-auto">
          <Icon name="plus" /> Ajouter un produit
        </Link>
      </div>
      <ProductList products={products} />
      {products.length > 0 ? (
        <section aria-labelledby="backup" className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-white p-5 ring-1 ring-gris-fonce/15">
          <div className="max-w-lg">
            <h2 id="backup" className="text-xl">Sauvegarde</h2>
            <p className="mt-1 text-base text-gris-fonce">
              Une copie de tous vos produits avec leurs photos. Gardez-la sur votre ordinateur, et refaites-la après
              chaque changement important.
            </p>
          </div>
          {/* Lien natif : c'est un fichier à télécharger, pas une page. */}
          <a href="/admin/sauvegarde" className="pressable inline-flex min-h-14 w-full items-center justify-center rounded-lg bg-noir px-6 text-lg font-semibold text-white hover:bg-gris-fonce sm:w-auto">
            Télécharger mes produits
          </a>
        </section>
      ) : null}
    </>
  );
}
