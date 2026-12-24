"use client";

import Link from "next/link";
import { login } from "@/lib/admin/actions";
import { Field, useSaveForm } from "./ui";

export function LoginForm() {
  const { state, pending, onSubmit } = useSaveForm(login);
  return (
    <form method="post" onSubmit={onSubmit} className="space-y-5">
      <Field name="email" label="Adresse e-mail" type="email" autoComplete="username" />
      <Field name="password" label="Mot de passe" type="password" autoComplete="current-password" />
      <p role="alert" className="text-base font-semibold text-rouge empty:hidden">{state.message}</p>
      <button
        type="submit"
        disabled={pending}
        className="pressable h-14 w-full rounded-lg bg-bordeaux text-lg font-semibold text-white hover:bg-rouge disabled:opacity-70"
      >
        {pending ? "Connexion…" : "Se connecter"}
      </button>
      <Link href="/admin/mot-de-passe-oublie" className="inline-flex min-h-11 items-center text-base font-semibold text-bordeaux underline underline-offset-4">
        Mot de passe oublié ?
      </Link>
    </form>
  );
}
