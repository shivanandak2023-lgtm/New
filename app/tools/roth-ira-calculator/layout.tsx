import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Roth IRA Calculator - Free Online | CalcTools",
  description: "Calculate tax-free retirement growth and Roth vs Traditional IRA",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/roth-ira-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
