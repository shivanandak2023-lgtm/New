import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Concrete Calculator - Free Online | CalcTools",
  description: "Calculate how much concrete you need for slabs, footings, columns, and stairs. Free concrete volume calculator in metric and imperial.",
  alternates: { canonical: "https://icalctools.com/tools/concrete-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
