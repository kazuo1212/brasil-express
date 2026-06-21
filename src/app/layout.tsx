import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: {
    default: "Brasil Express | Transporte de Produtos Importados",
    template: "%s | Brasil Express",
  },
  description:
    "Transportadora especializada em produtos importados. Rastreie seu envio em tempo real do porto até a entrega.",
  keywords: [
    "transportadora",
    "importação",
    "rastreamento",
    "logística internacional",
    "Brasil Express",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${inter.variable} h-full scroll-smooth`}>
      <body className="min-h-full flex flex-col font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
