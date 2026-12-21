import { AuthForm } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";

export default function ResetPasswordPage() {
  return <AuthShell language="fr" title="Réinitialiser le mot de passe"><AuthForm mode="reset" /></AuthShell>;
}
