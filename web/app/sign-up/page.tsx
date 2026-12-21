import { AuthForm } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";

export default function SignUpPage() {
  return <AuthShell language="fr" title="Créer un compte"><AuthForm mode="sign-up" /></AuthShell>;
}
