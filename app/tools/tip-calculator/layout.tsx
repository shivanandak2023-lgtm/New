import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tip Calculator - Free Online | CalcTools",
  description: "Calculate tip amount and split the bill between friends",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
