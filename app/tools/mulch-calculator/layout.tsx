import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mulch Calculator - Free Online | CalcTools",
  description: "Calculate cubic yards and bags of mulch needed",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/mulch-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
