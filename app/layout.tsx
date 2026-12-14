import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "WIJHA | وجهة — AI Career Guide",
  description:
    "An intelligent school and career guidance companion, from childhood to employment. Starting in Morocco, supporting French, Arabic, and English.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full scroll-smooth antialiased">
      <body className="min-h-full flex flex-col bg-[#0A1638] text-white selection:bg-[#C8E028] selection:text-[#0E1E4A]">
        {children}
      </body>
    </html>
  );
}
