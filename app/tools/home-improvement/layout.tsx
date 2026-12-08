import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Home Improvement Calculators - Free Online | CalcTools",
  description: "Free calculators for all your home projects",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/home-improvement" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
