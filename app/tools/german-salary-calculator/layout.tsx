import { Metadata } from "next";

export const metadata: Metadata = {
  title: "German Salary Calculator - Free Online | CalcTools",
  description: "Brutto-Netto Rechner — calculate German net salary with tax classes, social contributions, and Soli",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/german-salary-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
