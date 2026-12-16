import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Decking Calculator - Free Online | CalcTools",
  description: "Calculate boards, joists, screws, and cost for your deck project",
  alternates: { canonical: "https://icalctools.com/tools/decking-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
