import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Home Affordability Calculator - Free Online | CalcTools",
  description: "Find how much house you can afford using the 28/36 DTI rule with scenario comparison",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
