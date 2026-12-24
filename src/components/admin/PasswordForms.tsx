"use client";

import { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { MIN_PASSWORD_LENGTH } from "@/lib/admin/limits";
import { changePassword, requestPasswordReset } from "@/lib/admin/password";
import { Field, useSaveForm } from "./ui";

const buttonClass =
  "pressable flex h-14 w-full items-center justify-center rounded-lg bg-bordeaux text-lg font-semibold text-white hover:bg-rouge disabled:opacity-70";
const linkClass = "inline-flex min-h-11 items-center text-base font-semibold text-bordeaux underline underline-offset-4";

export function ForgotPasswordForm() {
  const { state, pending, onSubmit } = useSaveForm(requestPasswordReset);
  if (state.ok) {
    return (
      <div role="status" className="space-y-4 text-lg text-gris-fonce">
        <p className="font-semibold text-noir">Regardez votre boîte e-mail.</p>
        <p>
          Si cette adresse est celle du compte, vous allez recevoir un lien pour choisir un nouveau mot de passe. Il
          marche une seule fois, pendant une heure.
        </p>
        <p>Rien reçu ? Regardez dans les spams, puis attendez une heure avant de redemander.</p>
        <Link href="/admin/connexion" className={linkClass}>Retour à la connexion</Link>
      </div>
    );
  }
  return (
    <form method="post" onSubmit={onSubmit} className="space-y-5">
      <p className="text-lg text-gris-fonce">Écrivez votre adresse e-mail. Vous recevrez un lien pour choisir un nouveau mot de passe.</p>
      <Field name="email" label="Adresse e-mail" type="email" autoComplete="username" />
      <p role="alert" className="text-base font-semibold text-rouge empty:hidden">{state.message}</p>
      <button type="submit" disabled={pending} className={buttonClass}>{pending ? "Envoi…" : "Recevoir le lien"}</button>
      <Link href="/admin/connexion" className={linkClass}>Retour à la connexion</Link>
    </form>
  );
}

// Le lien reçu par e-mail place les jetons après le « # » : ils ne sont jamais envoyés au serveur
// dans une adresse. Ils sont lus une fois, puis retirés de la barre d'adresse et de l'historique.
let linkHash: string | null = null;
const readLink = () => (linkHash ??= window.location.hash.slice(1));
const subscribe = () => () => {};

export function NewPasswordForm() {
  const hash = useSyncExternalStore(subscribe, readLink, () => null);
  const { state, pending, onSubmit } = useSaveForm(changePassword);
  useEffect(() => {
    if (window.location.hash) window.history.replaceState(null, "", window.location.pathname);
  }, []);

  if (state.ok) {
    return (
      <div role="status" className="space-y-5 text-lg text-gris-fonce">
        <p><strong className="text-noir">Votre mot de passe est changé.</strong> Connectez-vous avec le nouveau.</p>
        <Link href="/admin/connexion" className={buttonClass}>Se connecter</Link>
      </div>
    );
  }
  if (hash === null) return <p className="text-lg text-gris-fonce">Vérification du lien…</p>;

  const link = new URLSearchParams(hash);
  const accessToken = link.get("access_token");
  const refreshToken = link.get("refresh_token");
  if (!accessToken || !refreshToken || state.expired) {
    return (
      <div role="alert" className="space-y-5 text-lg text-gris-fonce">
        <p>Ce lien n&apos;est plus valable. Il marche une seule fois, pendant une heure.</p>
        <Link href="/admin/mot-de-passe-oublie" className={buttonClass}>Demander un nouveau lien</Link>
      </div>
    );
  }
  return (
    <form method="post" onSubmit={onSubmit} className="space-y-5">
      <input type="hidden" name="access_token" value={accessToken} />
      <input type="hidden" name="refresh_token" value={refreshToken} />
      <Field
        name="password"
        label="Nouveau mot de passe"
        help={`Au moins ${MIN_PASSWORD_LENGTH} caractères. Ne l'utilisez sur aucun autre site.`}
        type="password"
        autoComplete="new-password"
        error={state.errors?.password}
      />
      <Field name="confirm" label="Écrivez-le encore une fois" type="password" autoComplete="new-password" error={state.errors?.confirm} />
      <p role="alert" className="text-base font-semibold text-rouge empty:hidden">{state.message}</p>
      <button type="submit" disabled={pending} className={buttonClass}>{pending ? "Enregistrement…" : "Changer mon mot de passe"}</button>
    </form>
  );
}
