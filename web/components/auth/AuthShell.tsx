"use client";

import Link from "next/link";
import Image from "next/image";
import { ReactNode } from "react";
import { WijhaLoader } from "@/components/loading/WijhaLoader";
import type { Language } from "@/types/career";

export function AuthShell({
  language,
  title,
  children,
  footer,
}: {
  language: Language;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <main className="auth-page" dir={language === "ar" ? "rtl" : "ltr"} lang={language}>
      <div className="auth-card">
        <Link className="auth-brand" href="/">
          <Image src="/wijha-icon.png" alt="" width={32} height={32} />
          <strong>WIJHA</strong>
        </Link>
        <WijhaLoader size={64} label={title} />
        <h1>{title}</h1>
        {children}
        {footer}
      </div>
    </main>
  );
}
