import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mulch Calculator - Free Online | CalcTools",
  description: "Calculate cubic yards and bags of mulch needed",
  alternates: { canonical: "https://icalctools.com/tools/mulch-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
