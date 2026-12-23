"use client";

import { Fragment, useEffect, useState, type ReactNode } from "react";

/**
 * Next.js garde en mémoire les pages quittées. Dans l'admin, on repart toujours d'un
 * formulaire neuf : le contenu est recréé dès que la page est masquée.
 */
export function Fresh({ children }: { children: ReactNode }) {
  const [visit, setVisit] = useState(0);
  useEffect(() => () => setVisit((value) => value + 1), []);
  return <Fragment key={visit}>{children}</Fragment>;
}
