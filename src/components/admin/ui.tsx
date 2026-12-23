"use client";

import { startTransition, useActionState, useId, type FormEvent, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import type { FormState } from "@/lib/admin/actions";
import { cn } from "@/lib/cn";

/** Envoie le formulaire sans le vider : la saisie reste en place si un champ est à corriger. */
export function useSaveForm(
  action: (state: FormState, form: FormData) => Promise<FormState>,
  prepare?: (form: FormData) => void,
) {
  const [state, run, pending] = useActionState(action, {});
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    prepare?.(form);
    startTransition(() => run(form));
  };
  return { state, pending, onSubmit };
}

export const inputClass =
  "block h-14 w-full rounded-lg border-2 border-gris-fonce/25 bg-white px-4 text-lg text-noir placeholder:text-gris-fonce/55 focus:border-bordeaux focus:outline-none aria-[invalid=true]:border-rouge";

export function Field({
  name, label, help, error, optional, multiline, suffix, ...props
}: {
  name: string;
  label: string;
  help?: string;
  error?: string;
  optional?: boolean;
  multiline?: boolean;
  suffix?: string;
  defaultValue?: string;
  placeholder?: string;
  type?: string;
  inputMode?: "numeric" | "tel" | "email" | "url" | "text";
  autoComplete?: string;
  maxLength?: number;
}) {
  const id = useId();
  const shared = {
    id,
    name,
    "aria-invalid": Boolean(error),
    "aria-describedby": cn(help && `${id}-aide`, error && `${id}-erreur`) || undefined,
    ...props,
  };
  return (
    <div>
      <label htmlFor={id} className="block text-lg font-semibold text-noir">
        {label} {optional ? <span className="text-base font-normal text-gris-fonce">(facultatif)</span> : null}
      </label>
      {help ? <p id={`${id}-aide`} className="mt-0.5 text-base text-gris-fonce">{help}</p> : null}
      <div className="relative mt-2">
        {multiline ? (
          <textarea {...shared} rows={4} className={cn(inputClass, "h-auto py-3")} />
        ) : (
          <input {...shared} className={cn(inputClass, suffix && "pr-20")} />
        )}
        {suffix ? (
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-4 flex items-center font-semibold text-gris-fonce">
            {suffix}
          </span>
        ) : null}
      </div>
      <FieldError id={`${id}-erreur`}>{error}</FieldError>
    </div>
  );
}

export function FieldError({ id, children }: { id?: string; children?: ReactNode }) {
  return children ? <p id={id} className="mt-2 text-base font-semibold text-rouge">{children}</p> : null;
}

/** Barre d'enregistrement toujours visible en bas de l'écran. */
export function SaveBar({ state, pending, label = "Enregistrer", children }: {
  state: FormState; pending: boolean; label?: string; children?: ReactNode;
}) {
  return (
    <div className="sticky bottom-0 z-10 -mx-4 mt-8 border-t border-gris-fonce/15 bg-white px-4 py-4 sm:-mx-8 sm:px-8">
      <div aria-live="polite">
        {state.message ? <p className="mb-3 text-base font-semibold text-rouge">{state.message}</p> : null}
        {state.ok && !pending ? (
          <p key={state.ok} className="menu-panel mb-3 flex items-center gap-2 text-base font-semibold text-[#17663a]">
            <Icon name="check" /> C&apos;est enregistré. Le site est à jour.
          </p>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="pressable h-14 flex-1 rounded-lg whitespace-nowrap bg-bordeaux px-4 text-lg font-semibold text-white hover:bg-rouge disabled:cursor-wait disabled:opacity-70 sm:flex-none sm:px-8"
        >
          {pending ? "Enregistrement…" : label}
        </button>
        {children}
      </div>
    </div>
  );
}

export function Switch({ name, label, on, off, defaultChecked }: {
  name: string; label: string; on: string; off: string; defaultChecked: boolean;
}) {
  return (
    <label className="group flex cursor-pointer items-center justify-between gap-4 rounded-lg border-2 border-gris-fonce/15 p-4 has-[:focus-visible]:border-bordeaux">
      <span>
        <span className="block text-lg font-semibold text-noir">{label}</span>
        <span className="hidden text-base text-gris-fonce group-has-[:checked]:block">{on}</span>
        <span className="block text-base text-gris-fonce group-has-[:checked]:hidden">{off}</span>
      </span>
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="peer sr-only" />
      <span aria-hidden="true" className="relative h-9 w-16 shrink-0 rounded-full bg-gris-fonce/35 transition-colors after:absolute after:left-1 after:top-1 after:h-7 after:w-7 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-[#1d7a46] peer-checked:after:translate-x-7" />
    </label>
  );
}
