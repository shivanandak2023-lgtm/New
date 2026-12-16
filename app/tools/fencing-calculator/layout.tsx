import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Fencing Calculator - Free Online | CalcTools",
  description: "Calculate posts, rails, panels, and cost for your fence",
  alternates: { canonical: "https://icalctools.com/tools/fencing-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
