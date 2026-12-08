import { Metadata } from "next";

export const metadata: Metadata = {
  title: "UK Holiday Entitlement Calculator - Free Online | CalcTools",
  description: "Calculate UK statutory holiday entitlement for full-time and part-time workers. Pro-rata annual leave with bank holiday toggle.",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/uk-holiday-entitlement" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
