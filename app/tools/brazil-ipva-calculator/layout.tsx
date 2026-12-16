import { Metadata } from "next";

export const metadata: Metadata = {
  title: "IPVA Calculator 2026 - Calculadora IPVA por Estado | CalcTools",
  description: "Calculate IPVA 2026 by state for cars and motorcycles. Free IPVA calculator with payment calendar and early payment discounts.",
  alternates: { canonical: "https://icalctools.com/tools/brazil-ipva-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
