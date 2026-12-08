import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Singapore CPF Calculator - Free Online | CalcTools",
  description: "Calculate Singapore CPF contributions, OA/SA/MA allocation, and take-home pay by age group",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/singapore-cpf-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
