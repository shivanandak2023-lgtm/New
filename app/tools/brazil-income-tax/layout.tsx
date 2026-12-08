import { Metadata } from "next";

export const metadata: Metadata = {
  title: "IRPF Calculator (Brazil) - Free Online | CalcTools",
  description: "Calculate Brazilian income tax with dependents and INSS deduction",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/brazil-income-tax" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
