"use client";

import { useEffect, useId, useState, type ChangeEvent } from "react";
import Link from "next/link";
import { homeCategories } from "@/data/home";
import { saveProduct } from "@/lib/admin/actions";
import { cn } from "@/lib/cn";
import { Field, FieldError, SaveBar, Switch, useSaveForm } from "./ui";

export type AdminProduct = {
  id: string;
  name: string;
  category: string;
  price: number;
  promo_price: number | null;
  in_stock: boolean;
  is_visible: boolean;
  is_demo: boolean;
  imageUrl: string | null;
};

/** Réduit la photo dans le navigateur : envoi rapide, même avec une photo de téléphone. */
async function shrinkPhoto(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("canvas");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const toBlob = (type: string) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.85));
  let blob = await toBlob("image/webp");
  if (blob?.type !== "image/webp") {
    // Safari ne sait pas créer de WebP : JPEG sur fond blanc.
    context.globalCompositeOperation = "destination-over";
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    blob = await toBlob("image/jpeg");
  }
  if (!blob) throw new Error("conversion");
  return blob;
}

export function ProductForm({ product }: { product?: AdminProduct }) {
  const [photo, setPhoto] = useState<{ blob: Blob; url: string } | null>(null);
  const [photoState, setPhotoState] = useState<"idle" | "busy" | "error">("idle");
  const { state, pending, onSubmit } = useSaveForm(saveProduct, (form) => {
    form.delete("photo_choice");
    if (photo) form.set("photo", photo.blob, "photo");
  });
  const errors = state.errors ?? {};
  const categoryErrorId = useId();

  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo.url); }, [photo]);

  const choosePhoto = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setPhotoState("busy");
    try {
      const blob = await shrinkPhoto(file);
      setPhoto({ blob, url: URL.createObjectURL(blob) });
      setPhotoState("idle");
    } catch {
      setPhotoState("error");
    }
  };

  const preview = photo?.url ?? product?.imageUrl;

  return (
    <form method="post" onSubmit={onSubmit}>
      {product ? <input type="hidden" name="id" value={product.id} /> : null}
      <div className="space-y-8">
        {product?.is_demo ? (
          <p className="rounded-lg bg-bordeaux/8 p-4 text-base text-noir">
            <strong>Ceci est un exemple.</strong> Si vous l&apos;enregistrez, il devient un vrai produit de la
            boutique : mettez votre propre photo, votre nom et votre prix.
          </p>
        ) : null}

        <div>
          <p className="text-lg font-semibold text-noir">Photo du produit</p>
          <label className="mt-2 flex cursor-pointer flex-col items-center gap-4 rounded-xl border-2 border-dashed border-gris-fonce/35 bg-gris-clair p-5 text-center hover:border-bordeaux has-[:focus-visible]:border-bordeaux sm:flex-row sm:text-left">
            <span className="flex h-40 w-40 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white">
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element -- aperçu local ou photo déjà réduite
                <img src={preview} alt="Photo actuelle du produit" className="h-full w-full object-contain" />
              ) : (
                <span className="text-base text-gris-fonce">Pas de photo</span>
              )}
            </span>
            <span>
              <span className="inline-flex h-12 items-center rounded-lg bg-noir px-5 text-base font-semibold text-white">
                {photoState === "busy" ? "Préparation…" : preview ? "Changer la photo" : "Choisir une photo"}
              </span>
              <span className="mt-2 block text-base text-gris-fonce">
                Depuis votre téléphone ou votre ordinateur. Un fond clair donne le meilleur résultat.
              </span>
            </span>
            <input type="file" name="photo_choice" accept="image/*" onChange={choosePhoto} className="sr-only" />
          </label>
          <FieldError>
            {photoState === "error"
              ? "Cette photo ne peut pas être lue. Choisissez une photo JPG ou PNG."
              : errors.photo}
          </FieldError>
        </div>

        <Field name="name" label="Nom du produit" placeholder="Exemple : Batterie 12V 70Ah" maxLength={120} defaultValue={product?.name} error={errors.name} />

        <fieldset aria-describedby={categoryErrorId}>
          <legend className="text-lg font-semibold text-noir">Catégorie</legend>
          <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {homeCategories.map((item) => (
              <label
                key={item.slug}
                className="flex min-h-16 cursor-pointer items-center gap-3 rounded-lg border-2 border-gris-fonce/20 bg-white px-3 text-base font-medium leading-tight text-noir has-[:checked]:border-bordeaux has-[:checked]:bg-bordeaux/8 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-bordeaux"
              >
                <input type="radio" name="category" value={item.slug} defaultChecked={product?.category === item.slug} className="sr-only" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.icon} alt="" className="h-7 w-7 shrink-0" />
                {item.label}
              </label>
            ))}
          </div>
          <FieldError id={categoryErrorId}>{errors.category}</FieldError>
        </fieldset>

        <div className="grid gap-6 sm:grid-cols-2">
          <Field name="price" label="Prix" help="Le prix normal." inputMode="numeric" suffix="FCFA" placeholder="45000" defaultValue={product ? String(product.price) : undefined} error={errors.price} />
          <Field name="promo_price" label="Prix en promotion" optional help="Laissez vide s'il n'y a pas de promotion." inputMode="numeric" suffix="FCFA" defaultValue={product?.promo_price ? String(product.promo_price) : undefined} error={errors.promo_price} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Switch name="in_stock" label="En stock" on="Oui, le produit est disponible." off="Non, il est affiché « Épuisé »." defaultChecked={product?.in_stock ?? true} />
          <Switch name="is_visible" label="Visible sur le site" on="Oui, les clients le voient." off="Non, il est caché." defaultChecked={product?.is_visible ?? true} />
        </div>
      </div>
      <SaveBar state={state} pending={pending || photoState === "busy"} label={product ? "Enregistrer" : "Ajouter le produit"}>
        <Link href="/admin" className={cn("inline-flex h-14 items-center rounded-lg px-4 text-lg font-semibold text-noir hover:bg-gris-clair")}>
          Annuler
        </Link>
      </SaveBar>
    </form>
  );
}
