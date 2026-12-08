import { Metadata } from "next";
export const metadata: Metadata = {
  title: "UK Self-Assessment Tax Calculator - Free Online | CalcTools",
  description: "Free UK self-assessment tax calculator for self-employed. Calculate income tax, Class 2 and Class 4 National Insurance, and payments on account for 2024-25.",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/uk-self-assessment" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
