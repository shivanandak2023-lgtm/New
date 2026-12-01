import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Flip a Coin - Free Online | CalcTools",
  description: "Flip a virtual coin with animations, stats tracking, and multi-coin mode",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
