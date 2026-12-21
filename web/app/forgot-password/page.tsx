import { AuthForm } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";

export default function ForgotPasswordPage() {
  return <AuthShell language="fr" title="Mot de passe oublié"><AuthForm mode="forgot" /></AuthShell>;
}
