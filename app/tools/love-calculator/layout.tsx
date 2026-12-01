import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Love Calculator - Free Online | CalcTools",
  description: "Test your love compatibility with fun percentage and rating",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
