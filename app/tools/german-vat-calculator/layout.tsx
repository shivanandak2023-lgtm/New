import { Metadata } from "next";

export const metadata: Metadata = {
  title: "German VAT Calculator - Free Online | CalcTools",
  description: "Mehrwertsteuer Rechner — calculate German VAT at 19% or 7% reduced rate",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
