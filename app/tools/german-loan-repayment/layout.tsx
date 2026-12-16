import { Metadata } from "next";

export const metadata: Metadata = {
  title: "German Loan Repayment Calculator - Free Online | CalcTools",
  description: "Tilgungsrechner — calculate German mortgage repayment with Annuität, Restschuld, and Tilgungsplan",
  alternates: { canonical: "https://icalctools.com/tools/german-loan-repayment" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
