"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

type DrawerProps = {
  id: string;
  title: string;
  side?: "left" | "right";
  onClose: () => void;
  triggerRef: React.RefObject<HTMLElement | null>;
  /** Ferme automatiquement le tiroir au passage en desktop (menu mobile). */
  closeOnDesktop?: boolean;
  children: ReactNode;
  footer?: ReactNode;
};

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea, select, [tabindex]:not([tabindex="-1"])';

const DESKTOP_QUERY = "(min-width: 768px)";

/**
 * Tiroir modal accessible (dialogue) rendu dans un portail : verrouillage du défilement,
 * contenu environnant rendu `inert`, piège de focus, fermeture par Escape, clic sur le
 * voile ou changement de route, restitution du focus au déclencheur.
 */
export function Drawer({
  id,
  title,
  side = "left",
  onClose,
  triggerRef,
  closeOnDesktop = false,
  children,
  footer,
}: DrawerProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const pathname = usePathname();
  const openedOnPath = useRef(pathname);

  // Référence stable : les effets ne sont pas relancés quand le parent recrée onClose.
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (pathname !== openedOnPath.current) onCloseRef.current();
  }, [pathname]);

  useEffect(() => {
    if (!closeOnDesktop) return;
    const mq = window.matchMedia(DESKTOP_QUERY);
    if (mq.matches) {
      onCloseRef.current();
      return;
    }
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) onCloseRef.current();
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [closeOnDesktop]);

  // Verrouille le défilement du document et restaure la position exacte au démontage.
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const scrollY = window.scrollY;
    const previous = {
      htmlOverflow: html.style.overflow,
      htmlGutter: html.style.scrollbarGutter,
      bodyPosition: body.style.position,
      bodyTop: body.style.top,
      bodyWidth: body.style.width,
    };

    html.style.overflow = "hidden";
    html.style.scrollbarGutter = "stable";
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.width = "100%";

    return () => {
      html.style.overflow = previous.htmlOverflow;
      html.style.scrollbarGutter = previous.htmlGutter;
      body.style.position = previous.bodyPosition;
      body.style.top = previous.bodyTop;
      body.style.width = previous.bodyWidth;
      window.scrollTo({ top: scrollY, left: 0, behavior: "instant" });
    };
  }, []);

  // Rend inerte tout ce qui entoure le tiroir.
  useEffect(() => {
    const root = panelRef.current?.closest<HTMLElement>("[data-drawer-root]");
    const trigger = triggerRef.current;
    const neighbours = Array.from(document.body.children).filter(
      (element): element is HTMLElement =>
        element instanceof HTMLElement &&
        element !== root &&
        !element.hasAttribute("inert") &&
        // La région aria-live globale doit rester active pour annoncer les actions du panier.
        !element.hasAttribute("data-live-region"),
    );
    neighbours.forEach((element) => element.setAttribute("inert", ""));

    return () => {
      neighbours.forEach((element) => element.removeAttribute("inert"));
      if (trigger && trigger.isConnected && trigger.offsetParent !== null) trigger.focus();
    };
  }, [triggerRef]);

  // Focus initial, piège de tabulation, Escape et garde-fou focusin.
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;

    const focusTimer = window.setTimeout(() => closeButtonRef.current?.focus(), 0);

    const getFocusable = () =>
      Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (element) => element.offsetParent !== null || element === document.activeElement,
      );

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = getFocusable();
      if (focusable.length === 0) return;
      event.preventDefault();
      const index = focusable.indexOf(document.activeElement as HTMLElement);
      const next = event.shiftKey
        ? focusable[index <= 0 ? focusable.length - 1 : index - 1]
        : focusable[index === -1 || index === focusable.length - 1 ? 0 : index + 1];
      next.focus();
    };

    const onFocusIn = (event: FocusEvent) => {
      if (panel.contains(event.target as Node)) return;
      closeButtonRef.current?.focus();
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("focusin", onFocusIn);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("focusin", onFocusIn);
    };
  }, []);

  return createPortal(
    <div data-drawer-root className={cn("fixed inset-0 z-[60]", closeOnDesktop && "md:hidden")}>
      <div
        className="drawer-veil absolute inset-0 bg-noir/60"
        aria-hidden="true"
        onClick={() => onCloseRef.current()}
      />
      <div
        ref={panelRef}
        id={id}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          "absolute inset-y-0 flex h-[100dvh] max-h-[100dvh] w-80 max-w-[88vw] flex-col bg-white shadow-elevated",
          side === "left" ? "drawer-panel-left left-0" : "drawer-panel-right right-0 sm:w-96",
        )}
      >
        <div className="flex h-16 shrink-0 items-center justify-between bg-noir px-4 text-white">
          <h2 id={titleId} className="font-heading text-lg font-bold">
            {title}
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Fermer"
            onClick={() => onCloseRef.current()}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-white hover:bg-white/10"
          >
            <Icon name="close" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain">{children}</div>
        {footer ? <div className="shrink-0 border-t border-gris-fonce/10 p-4">{footer}</div> : null}
      </div>
    </div>,
    document.body,
  );
}
