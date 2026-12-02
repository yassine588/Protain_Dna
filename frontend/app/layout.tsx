import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "HelixForge — Cloud Bioinformatics Workbench for Universities & Research Labs",
  description:
    "Modern browser-based molecular biology workbench: DNA/Protein analysis, 6-frame peptide-to-gene epitope scanning, MSA, PCR primers, 3D protein structures, and publication-ready figures.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body className={`${inter.variable} ${jetbrainsMono.variable} bg-[#060b14] text-slate-100 antialiased font-sans`}>
        {children}
      </body>
    </html>
  );
}
