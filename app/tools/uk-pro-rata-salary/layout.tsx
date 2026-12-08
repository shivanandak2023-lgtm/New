import { Metadata } from "next";

export const metadata: Metadata = {
  title: "UK Pro-Rata Salary Calculator - Free Online | CalcTools",
  description: "Calculate part-time pro-rata salary, hourly rate, and holiday entitlement from full-time equivalent",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/uk-pro-rata-salary" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
