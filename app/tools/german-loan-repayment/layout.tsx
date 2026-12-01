import { Metadata } from "next";

export const metadata: Metadata = {
  title: "German Loan Repayment Calculator - Free Online | CalcTools",
  description: "Tilgungsrechner — calculate German mortgage repayment with Annuität, Restschuld, and Tilgungsplan",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
