import { redirect } from "next/navigation";

// The interactive demo has been removed. Any lingering link to /demo now
// sends visitors to the landing page.
export default function DemoPage() {
  redirect("/");
}
