import { Metadata } from "next";

export const metadata: Metadata = {
  title: "France Income Tax Calculator - Free Online | CalcTools",
  description: "Calculate French IRPP with 2024 brackets, quotient familial, and effective tax rate",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/france-income-tax" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
