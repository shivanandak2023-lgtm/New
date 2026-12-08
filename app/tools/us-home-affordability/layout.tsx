import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Home Affordability Calculator - Free Online | CalcTools",
  description: "Find how much house you can afford using the 28/36 DTI rule with scenario comparison",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/us-home-affordability" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
