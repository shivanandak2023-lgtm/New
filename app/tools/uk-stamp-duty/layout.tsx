import { Metadata } from "next";

export const metadata: Metadata = {
  title: "UK Stamp Duty Calculator - Free Online | CalcTools",
  description: "Calculate Stamp Duty Land Tax (SDLT) for UK property purchases with band-by-band breakdown",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
