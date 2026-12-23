import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gestion du site",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <div className="min-h-screen bg-gris-clair">{children}</div>;
}
