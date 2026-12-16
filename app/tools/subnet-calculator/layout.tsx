import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Subnet Calculator - Free Online | CalcTools",
  description: "Calculate subnet mask, network address, broadcast, and host range",
  alternates: { canonical: "https://icalctools.com/tools/subnet-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
