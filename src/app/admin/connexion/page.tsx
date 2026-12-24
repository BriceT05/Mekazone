import { AccessPage } from "@/components/admin/AccessPage";
import { LoginForm } from "@/components/admin/LoginForm";

export default function LoginPage() {
  return (
    <AccessPage title="Gérer le site">
      <LoginForm />
    </AccessPage>
  );
}
