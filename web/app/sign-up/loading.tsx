import { WijhaLoader } from "@/components/loading/WijhaLoader";

// Route-level loader for /sign-up, localized to the page language (French).
export default function SignUpLoading() {
  return <WijhaLoader fullScreen size={92} label="Chargement de l’inscription…" />;
}
