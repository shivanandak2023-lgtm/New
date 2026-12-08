import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Miles Per Gallon Calculator - Free Online | CalcTools",
  description: "Calculate your vehicle's fuel efficiency in MPG",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/miles-per-gallon-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
