import { AdminCard } from "@/components/admin/AdminCard";
import { DeliveryForm } from "@/components/admin/SettingsForms";
import { getSettings } from "@/lib/admin/queries";

export default async function AdminDeliveryPage() {
  return (
    <AdminCard title="Votre livraison" intro="Indiquez où vous livrez, à quel prix et en combien de temps.">
      <DeliveryForm settings={await getSettings()} />
    </AdminCard>
  );
}
