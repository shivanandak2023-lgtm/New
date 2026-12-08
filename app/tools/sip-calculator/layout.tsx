import { Metadata } from "next";

export const metadata: Metadata = {
  title: "SIP Calculator - Free Online | CalcTools",
  description: "Calculate returns on your Systematic Investment Plan (SIP)",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/sip-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
