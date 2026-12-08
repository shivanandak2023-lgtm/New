import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Finland Income Tax Calculator - Free Online | CalcTools",
  description: "Calculate Finnish income tax with progressive state tax, municipal tax, and social contributions",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/finland-income-tax" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
