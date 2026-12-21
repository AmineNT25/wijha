import React, { Suspense } from "react";
import { WijhaSpacesApp } from "@/components/spaces/WijhaSpacesApp";

export default function DemoPage() {
  return (
    <Suspense
      fallback={
        <div className="state-screen">Preparing the WIJHA demo…</div>
      }
    >
      <WijhaSpacesApp demoMode />
    </Suspense>
  );
}
