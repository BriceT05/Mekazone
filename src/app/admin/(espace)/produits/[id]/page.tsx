import Link from "next/link";
import { AdminCard } from "@/components/admin/AdminCard";
import { ProductForm } from "@/components/admin/ProductForm";
import { getProduct } from "@/lib/admin/queries";

export default async function EditProductPage({ params }: PageProps<"/admin/produits/[id]">) {
  const product = await getProduct((await params).id);
  if (!product) {
    return (
      <AdminCard title="Ce produit n'existe plus">
        <Link href="/admin" className="text-lg font-semibold text-bordeaux underline">Revenir à vos produits</Link>
      </AdminCard>
    );
  }
  return (
    <AdminCard title="Modifier le produit">
      <ProductForm key={product.id} product={product} />
    </AdminCard>
  );
}
