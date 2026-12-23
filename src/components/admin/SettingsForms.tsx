"use client";

import { useState } from "react";
import { saveContact, saveDelivery, savePayment } from "@/lib/admin/actions";
import { PAYMENT_METHODS, type SiteSettings } from "@/types/settings";
import { Field, FieldError, SaveBar, inputClass, useSaveForm } from "./ui";

export function ContactForm({ settings }: { settings: SiteSettings }) {
  const { state, pending, onSubmit } = useSaveForm(saveContact);
  const errors = state.errors ?? {};
  return (
    <form method="post" onSubmit={onSubmit}>
      <div className="space-y-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <Field name="phone" label="Téléphone" help="Affiché sur le site." type="tel" inputMode="tel" placeholder="77 123 45 67" defaultValue={settings.phone} error={errors.phone} />
          <Field name="whatsapp" label="WhatsApp" help="Vous y recevrez les commandes." type="tel" inputMode="tel" placeholder="77 123 45 67" defaultValue={settings.whatsapp} error={errors.whatsapp} />
        </div>
        <Field name="email" label="E-mail" inputMode="email" placeholder="contact@exemple.com" defaultValue={settings.email} error={errors.email} />
        <Field name="address" label="Adresse de la boutique" placeholder="Rue, quartier, ville" maxLength={300} defaultValue={settings.address} />
        <Field name="hours" label="Horaires" placeholder="Lundi à samedi, 9h à 18h" maxLength={200} defaultValue={settings.hours} />
        <h2 className="border-t border-gris-fonce/15 pt-6 text-xl">Réseaux sociaux</h2>
        <Field name="facebook" label="Facebook" help="Collez le lien de votre page." defaultValue={settings.facebook} error={errors.facebook} />
        <Field name="instagram" label="Instagram" help="Collez le lien, ou écrivez le nom du compte." defaultValue={settings.instagram} error={errors.instagram} />
        <Field name="tiktok" label="TikTok" help="Collez le lien, ou écrivez le nom du compte." defaultValue={settings.tiktok} error={errors.tiktok} />
      </div>
      <SaveBar state={state} pending={pending} />
    </form>
  );
}

export function DeliveryForm({ settings }: { settings: SiteSettings }) {
  const { state, pending, onSubmit } = useSaveForm(saveDelivery);
  const errors = state.errors ?? {};
  const [rows, setRows] = useState(() =>
    (settings.delivery_zones.length ? settings.delivery_zones : [{ name: "", price: null, delay: "" }]).map(
      (zone, key) => ({ key, ...zone }),
    ),
  );
  const [nextKey, setNextKey] = useState(rows.length);
  return (
    <form method="post" onSubmit={onSubmit}>
      <ul className="space-y-4">
        {rows.map((row, index) => (
          <li key={row.key} className="rounded-xl border-2 border-gris-fonce/15 p-4">
            <div className="grid gap-4 sm:grid-cols-[2fr_1fr_1fr]">
              <label className="text-base font-semibold">
                Zone
                <input name="zone_name" defaultValue={row.name} maxLength={100} placeholder="Exemple : Dakar" aria-invalid={Boolean(errors[`zone_${index}`])} className={`${inputClass} mt-1`} />
              </label>
              <label className="text-base font-semibold">
                Prix (FCFA)
                <input name="zone_price" inputMode="numeric" defaultValue={row.price ?? ""} placeholder="2000" className={`${inputClass} mt-1`} />
              </label>
              <label className="text-base font-semibold">
                Délai
                <input name="zone_delay" defaultValue={row.delay} maxLength={60} placeholder="1 à 2 jours" className={`${inputClass} mt-1`} />
              </label>
            </div>
            <FieldError>{errors[`zone_${index}`]}</FieldError>
            <button
              type="button"
              aria-label={`Retirer la zone ${row.name || index + 1}`}
              onClick={() => setRows(rows.filter((item) => item.key !== row.key))}
              className="mt-2 h-11 rounded-lg px-3 text-base font-semibold text-rouge hover:bg-rouge/8"
            >
              Retirer cette zone
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => {
          setRows([...rows, { key: nextKey, name: "", price: null, delay: "" }]);
          setNextKey(nextKey + 1);
        }}
        className="mt-4 h-14 w-full rounded-lg border-2 border-dashed border-gris-fonce/40 text-lg font-semibold text-noir hover:border-bordeaux hover:text-bordeaux"
      >
        + Ajouter une zone
      </button>
      <p className="mt-3 text-base text-gris-fonce">
        Écrivez 0 si la livraison est gratuite. Laissez le prix vide pour afficher « Sur demande ».
      </p>
      <div className="mt-8">
        <Field name="delivery_note" label="Autre information" optional help="Par exemple : retrait possible à la boutique." multiline maxLength={1000} defaultValue={settings.delivery_note} />
      </div>
      <SaveBar state={state} pending={pending} />
    </form>
  );
}

export function PaymentForm({ settings }: { settings: SiteSettings }) {
  const { state, pending, onSubmit } = useSaveForm(savePayment);
  return (
    <form method="post" onSubmit={onSubmit}>
      <fieldset>
        <legend className="text-lg font-semibold">Moyens de paiement acceptés</legend>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {PAYMENT_METHODS.map((method) => (
            <label key={method} className="flex min-h-16 cursor-pointer items-center gap-4 rounded-lg border-2 border-gris-fonce/20 px-4 text-lg font-medium has-[:checked]:border-bordeaux has-[:checked]:bg-bordeaux/8">
              <input type="checkbox" name="payment_methods" value={method} defaultChecked={settings.payment_methods.includes(method)} className="h-6 w-6 accent-bordeaux" />
              {method}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-8">
        <Field name="payment_note" label="Autre information" optional help="Par exemple : le numéro où envoyer le paiement. Ce texte est visible par tout le monde." multiline maxLength={1000} defaultValue={settings.payment_note} />
      </div>
      <SaveBar state={state} pending={pending} />
    </form>
  );
}
