import { Metadata } from "next";

export const metadata: Metadata = {
  title: "IRPF Calculator (Brazil) - Free Online | CalcTools",
  description: "Calculate Brazilian income tax with dependents and INSS deduction",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
