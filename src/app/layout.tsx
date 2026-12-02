import type { Metadata } from "next";
import localFont from "next/font/local";

import "./globals.css";

// Plus Jakarta Sans (OFL-1.1) servida pelo próprio painel: o build não baixa nada do Google Fonts.
const jakarta = localFont({
  src: "./fontes/plus-jakarta-sans-latin.woff2",
  variable: "--font-nomos-sans",
  weight: "200 800",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

export const metadata: Metadata = {
  title: {
    default: "Painel interno · Nomos",
    template: "%s · Painel interno · Nomos",
  },
  description: "Operação interna do Nomos: escritórios, usuários, processos e convites.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={jakarta.variable}>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
