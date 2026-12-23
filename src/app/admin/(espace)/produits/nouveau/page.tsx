import { AdminCard } from "@/components/admin/AdminCard";
import { ProductForm } from "@/components/admin/ProductForm";
import { requireAdmin } from "@/lib/admin/auth";

export default async function NewProductPage() {
  await requireAdmin();
  return (
    <AdminCard title="Ajouter un produit">
      <ProductForm />
    </AdminCard>
  );
}
