import { AdminCard } from "@/components/admin/AdminCard";
import { PaymentForm } from "@/components/admin/SettingsForms";
import { getSettings } from "@/lib/admin/queries";

export default async function AdminPaymentPage() {
  return (
    <AdminCard title="Vos paiements" intro="Cochez seulement les moyens de paiement que vous acceptez vraiment.">
      <PaymentForm settings={await getSettings()} />
    </AdminCard>
  );
}
