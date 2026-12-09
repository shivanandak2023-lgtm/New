import { Metadata } from "next";
export const metadata: Metadata = {
  title: "Online Zwischenablage — Text & Dateien teilen | CalcTools",
  description: "Teilen Sie Text, PDFs und Dateien zwischen Geräten mit einem 4-stelligen Code. Kostenlos, ohne Anmeldung.",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/de-clipboard" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return <>{children}</>; }
