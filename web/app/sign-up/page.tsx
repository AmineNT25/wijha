import { Suspense } from "react";
import { AuthForm } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";
import { WijhaLoader } from "@/components/loading/WijhaLoader";

// Basic page content (brand, title, intro) is server-rendered. Only the
// interactive form, which reads the URL search params on the client, is
// deferred behind a Suspense boundary with a localized loader.
export default function SignUpPage() {
  return (
    <AuthShell language="fr" title="Créer un compte">
      <p className="auth-copy">
        Crée ton compte WIJHA pour enregistrer tes notes, découvrir des
        filières adaptées et suivre tes objectifs.
      </p>
      <Suspense
        fallback={<WijhaLoader label="Chargement du formulaire…" size={64} />}
      >
        <AuthForm mode="sign-up" />
      </Suspense>
    </AuthShell>
  );
}
