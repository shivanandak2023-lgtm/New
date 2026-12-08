import { Metadata } from "next";
export const metadata: Metadata = {
  title: "UK Corporation Tax Calculator - Free Online | CalcTools",
  description: "Free UK corporation tax calculator for 2024-25. Calculate corporation tax with small profits rate 19%, main rate 25%, and marginal relief for profits £50K-£250K.",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/uk-corporation-tax" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
