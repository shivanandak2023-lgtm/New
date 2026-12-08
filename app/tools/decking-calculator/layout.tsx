import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Decking Calculator - Free Online | CalcTools",
  description: "Calculate boards, joists, screws, and cost for your deck project",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/decking-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
