import { Metadata } from "next";
export const metadata: Metadata = {
  title: "Brazil Compound Interest Calculator - Juros Compostos | CalcTools",
  description: "Calculate compound interest on Brazilian investments including CDI, Selic, CDB, LCI/LCA, and Poupança with income tax.",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/brazil-compound-interest" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return <>{children}</>; }
