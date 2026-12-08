import { Metadata } from "next";

export const metadata: Metadata = {
  title: "INSS Calculator (Brazil) - Free Online | CalcTools",
  description: "Calculate Brazilian social security contribution with 2024 progressive rates",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/brazil-inss-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
