import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Love Calculator - Free Online | CalcTools",
  description: "Test your love compatibility with fun percentage and rating",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/love-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
