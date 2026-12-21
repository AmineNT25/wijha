import { AuthShell } from "@/components/auth/AuthShell";

export default async function ConfirmPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  return (
    <AuthShell language="fr" title={params.error ? "Lien invalide" : "Vérifie ton adresse"}>
      <p className="auth-copy">
        {params.error
          ? "Ce lien est invalide ou a expiré."
          : "Ouvre le lien reçu par e-mail pour confirmer ton compte."}
      </p>
    </AuthShell>
  );
}
