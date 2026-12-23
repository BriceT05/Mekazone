import { AdminCard } from "@/components/admin/AdminCard";
import { ContactForm } from "@/components/admin/SettingsForms";
import { getSettings } from "@/lib/admin/queries";

export default async function AdminContactPage() {
  return (
    <AdminCard title="Vos coordonnées" intro="Remplissez ce que vous voulez montrer aux clients. Une case vide n'apparaît pas sur le site.">
      <ContactForm settings={await getSettings()} />
    </AdminCard>
  );
}
