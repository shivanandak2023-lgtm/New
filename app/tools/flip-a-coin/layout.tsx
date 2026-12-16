import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Flip a Coin - Free Online | CalcTools",
  description: "Flip a virtual coin with animations, stats tracking, and multi-coin mode",
  alternates: { canonical: "https://icalctools.com/tools/flip-a-coin" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
