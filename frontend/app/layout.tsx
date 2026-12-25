import type { Metadata } from "next";
import "./globals.css";
import Providers from "./provider";

export const metadata: Metadata = {
  title: "Order Print — Percetakan online tanpa ribet",
  description:
    "Pesan kebutuhan cetak dari mana saja, kami kerjakan dan kirim sampai ke tempatmu.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full scroll-smooth antialiased">
      <body className="min-h-full bg-[#c] font-sans text-[#17201d]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
