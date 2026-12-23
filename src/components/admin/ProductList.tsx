"use client";

import { useOptimistic, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { getCategoryLabel } from "@/data/home";
import { deleteExamples, deleteProduct, setProductFlag } from "@/lib/admin/actions";
import { productHref, productSlug } from "@/lib/product-url";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/cn";
import type { AdminProduct } from "./ProductForm";

const FAILED = "Le changement n'a pas marché. Vérifiez votre connexion internet, puis réessayez.";

function StatusButton({ product, field, onText, offText, onError }: {
  product: AdminProduct;
  field: "in_stock" | "is_visible";
  onText: string;
  offText: string;
  onError: (message: string) => void;
}) {
  const [value, setValue] = useOptimistic(product[field]);
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={value}
      aria-label={`${product.name} : ${field === "in_stock" ? "en stock" : "visible sur le site"}`}
      disabled={pending}
      onClick={() =>
        start(async () => {
          onError("");
          setValue(!value);
          if (!(await setProductFlag(product.id, field, !value))) onError(FAILED);
        })
      }
      className={cn(
        "inline-flex h-11 min-w-28 items-center justify-center gap-2 rounded-full border-2 px-4 text-base font-semibold",
        value ? "border-[#1d7a46] bg-[#1d7a46]/10 text-[#17663a]" : "border-gris-fonce/40 bg-white text-gris-fonce",
      )}
    >
      <span aria-hidden="true" className={cn("h-2.5 w-2.5 rounded-full", value ? "bg-[#1d7a46]" : "bg-gris-fonce/50")} />
      {value ? onText : offText}
    </button>
  );
}

type Confirm = { title: string; text: string; run: () => Promise<boolean> };

export function ProductList({ products }: { products: AdminProduct[] }) {
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [deleting, startDelete] = useTransition();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const examples = products.filter((product) => product.is_demo).length;
  const shown = products.filter((product) => product.name.toLowerCase().includes(search.trim().toLowerCase()));

  const ask = (next: Confirm) => {
    setConfirm(next);
    dialogRef.current?.showModal();
  };

  return (
    <>
      {examples > 0 ? (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-bordeaux/8 p-5">
          <p className="max-w-md text-base text-noir">
            <strong>{examples} produit{examples > 1 ? "s sont des exemples" : " est un exemple"}</strong> avec des prix
            inventés. Supprimez-les quand vos vrais produits sont prêts.
          </p>
          <button
            type="button"
            onClick={() =>
              ask({
                title: "Supprimer tous les exemples ?",
                text: "Vos vrais produits ne seront pas touchés. Les exemples ne pourront pas être récupérés.",
                run: deleteExamples,
              })
            }
            className="h-12 rounded-lg border-2 border-bordeaux px-5 text-base font-semibold text-bordeaux hover:bg-white"
          >
            Supprimer les exemples
          </button>
        </div>
      ) : null}

      {products.length > 5 ? (
        <input
          type="search"
          aria-label="Chercher un produit"
          placeholder="Chercher un produit…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="mb-4 h-14 w-full rounded-lg border-2 border-gris-fonce/25 bg-white px-4 text-lg focus:border-bordeaux focus:outline-none"
        />
      ) : null}
      <p role="alert" className="mb-4 text-base font-semibold text-rouge empty:hidden">{error}</p>

      {shown.length === 0 ? (
        <p className="rounded-xl bg-white p-8 text-center text-lg text-gris-fonce">
          {products.length === 0 ? "Aucun produit pour l'instant. Ajoutez le premier." : "Aucun produit ne porte ce nom."}
        </p>
      ) : (
        <ul className="space-y-3">
          {shown.map((product) => (
            <li key={product.id} className="rounded-xl bg-white p-4 ring-1 ring-gris-fonce/15 sm:flex sm:items-center sm:gap-5">
              <div className="flex min-w-0 flex-1 items-center gap-4">
                <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-gris-clair p-1">
                  {product.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element -- photo déjà réduite à l'envoi
                    <img src={product.imageUrl} alt="" loading="lazy" className="h-full w-full object-contain" />
                  ) : (
                    <span className="text-center text-xs text-gris-fonce">Pas de photo</span>
                  )}
                </span>
                <div className="min-w-0">
                  <p className="text-lg font-semibold leading-snug text-noir">{product.name}</p>
                  <p className="text-base text-gris-fonce">
                    {formatPrice(product.promo_price ?? product.price)}
                    {product.promo_price ? <s className="ml-2">{formatPrice(product.price)}</s> : null}
                  </p>
                  <p className="text-sm text-gris-fonce">
                    {getCategoryLabel(product.category)}
                    {product.is_demo ? <strong className="ml-2 text-rouge">Exemple</strong> : null}
                  </p>
                  {product.is_visible ? (
                    <a
                      href={productHref({ slug: productSlug(product.name, product.id) })}
                      target="_blank"
                      aria-label={`Voir la page de ${product.name}`}
                      className="inline-flex min-h-8 items-center text-base font-semibold text-bordeaux underline underline-offset-4"
                    >
                      Voir la page
                    </a>
                  ) : null}
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2 sm:mt-0 sm:max-w-[17rem] sm:justify-end">
                <StatusButton product={product} field="in_stock" onText="En stock" offText="Épuisé" onError={setError} />
                <StatusButton product={product} field="is_visible" onText="Visible" offText="Caché" onError={setError} />
                <Link
                  href={`/admin/produits/${product.id}`}
                  aria-label={`Modifier ${product.name}`}
                  className="inline-flex h-11 min-w-28 items-center justify-center rounded-lg bg-noir px-4 text-base font-semibold text-white hover:bg-gris-fonce"
                >
                  Modifier
                </Link>
                <button
                  type="button"
                  aria-label={`Supprimer ${product.name}`}
                  onClick={() =>
                    ask({
                      title: `Supprimer « ${product.name} » ?`,
                      text: "Le produit ne pourra pas être récupéré. Pour le retirer du site sans le perdre, choisissez plutôt « Caché ».",
                      run: () => deleteProduct(product.id),
                    })
                  }
                  className="inline-flex h-11 min-w-28 items-center justify-center rounded-lg px-4 text-base font-semibold text-rouge hover:bg-rouge/8"
                >
                  Supprimer
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <dialog
        ref={dialogRef}
        aria-labelledby="confirm-title"
        className="m-auto w-[min(92vw,28rem)] rounded-xl bg-white p-6 text-noir shadow-elevated backdrop:bg-noir/60"
      >
        <h2 id="confirm-title" className="text-2xl">{confirm?.title}</h2>
        <p className="mt-3 text-lg text-gris-fonce">{confirm?.text}</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row-reverse">
          <button
            type="button"
            disabled={deleting}
            onClick={() =>
              startDelete(async () => {
                setError("");
                if (confirm && !(await confirm.run())) setError(FAILED);
                dialogRef.current?.close();
              })
            }
            className="h-14 flex-1 rounded-lg bg-rouge px-5 text-lg font-semibold text-white disabled:opacity-70"
          >
            {deleting ? "Suppression…" : "Oui, supprimer"}
          </button>
          <button
            type="button"
            autoFocus
            onClick={() => dialogRef.current?.close()}
            className="h-14 flex-1 rounded-lg border-2 border-gris-fonce/30 px-5 text-lg font-semibold"
          >
            Non, garder
          </button>
        </div>
      </dialog>
    </>
  );
}
