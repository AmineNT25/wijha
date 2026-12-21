import { AuthForm } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";

export default function SignInPage() {
  return <AuthShell language="fr" title="Se connecter"><AuthForm mode="sign-in" /></AuthShell>;
}
