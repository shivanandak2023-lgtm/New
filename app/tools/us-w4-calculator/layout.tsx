import { Metadata } from "next";

export const metadata: Metadata = {
  title: "W-4 Tax Withholding Calculator - Free Online | CalcTools",
  description: "Calculate recommended federal withholding per paycheck using 2024 tax brackets",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/us-w4-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
