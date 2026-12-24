import { AccessPage } from "@/components/admin/AccessPage";
import { NewPasswordForm } from "@/components/admin/PasswordForms";

export default function NewPasswordPage() {
  return (
    <AccessPage title="Nouveau mot de passe">
      <NewPasswordForm />
    </AccessPage>
  );
}
