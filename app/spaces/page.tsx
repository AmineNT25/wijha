import React, { Suspense } from "react";
import { WijhaSpacesApp } from "@/components/spaces/WijhaSpacesApp";

export default function SpacesRoutePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white text-[#10285F]">
          Préparation de ton espace…
        </div>
      }
    >
      <WijhaSpacesApp />
    </Suspense>
  );
}
