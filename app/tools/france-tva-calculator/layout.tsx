import { Metadata } from "next";

export const metadata: Metadata = {
  title: "France TVA Calculator - Free Online | CalcTools",
  description: "Calculate French VAT at 20%, 10%, 5.5%, and 2.1% rates with HT/TTC conversion",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/france-tva-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
