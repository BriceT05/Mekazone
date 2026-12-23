"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import type { IconName } from "@/data/home";
import { cn } from "@/lib/cn";

const items: { href: string; label: string; icon: IconName }[] = [
  { href: "/admin", label: "Produits", icon: "package" },
  { href: "/admin/contact", label: "Contact", icon: "headset" },
  { href: "/admin/livraison", label: "Livraison", icon: "truck" },
  { href: "/admin/paiement", label: "Paiement", icon: "credit-card" },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Gestion du site" className="bg-gris-fonce">
      <ul className="mx-auto grid max-w-4xl grid-cols-4">
        {items.map((item) => {
          const active =
            item.href === "/admin" ? pathname === "/admin" || pathname.startsWith("/admin/produits") : pathname === item.href;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-16 flex-col items-center justify-center gap-1 text-sm font-semibold text-white focus-visible:-outline-offset-4 focus-visible:outline-white sm:flex-row sm:gap-3 sm:text-lg",
                  active ? "bg-bordeaux" : "hover:bg-white/10",
                )}
              >
                <Icon name={item.icon} className="h-6 w-6" />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
