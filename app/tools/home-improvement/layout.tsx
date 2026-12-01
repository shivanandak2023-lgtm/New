import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Home Improvement Calculators - Free Online | CalcTools",
  description: "Free calculators for all your home projects",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
