import { Metadata } from "next";
export const metadata: Metadata = {
  title: "UK Mortgage Affordability Calculator - Free Online | CalcTools",
  description: "Free UK mortgage affordability calculator. Find out how much you can borrow based on income, outgoings, and deposit with stress test at higher rates.",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/uk-mortgage-affordability" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
