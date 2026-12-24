import { AccessPage } from "@/components/admin/AccessPage";
import { ForgotPasswordForm } from "@/components/admin/PasswordForms";

export default function ForgotPasswordPage() {
  return (
    <AccessPage title="Mot de passe oublié">
      <ForgotPasswordForm />
    </AccessPage>
  );
}
