import { Metadata } from "next";

export const metadata: Metadata = {
  title: "GPA Calculator - Free Online | CalcTools",
  description: "Calculate your GPA with our free online grade point average calculator. Supports US 4.0 scale and UK degree classification.",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/gpa-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
