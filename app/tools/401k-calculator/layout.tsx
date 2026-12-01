import { Metadata } from "next";

export const metadata: Metadata = {
  title: "401k Calculator - Free Online | CalcTools",
  description: "Calculate your 401k retirement savings with employer match",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
