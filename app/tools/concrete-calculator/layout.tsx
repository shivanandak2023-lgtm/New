import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Concrete Calculator - Free Online | CalcTools",
  description: "Calculate how much concrete you need for slabs, footings, columns, and stairs. Free concrete volume calculator in metric and imperial.",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/concrete-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
