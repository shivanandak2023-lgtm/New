import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Flip a Coin - Free Online | CalcTools",
  description: "Flip a virtual coin with animations, stats tracking, and multi-coin mode",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/flip-a-coin" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
