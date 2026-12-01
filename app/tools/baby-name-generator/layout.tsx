import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Baby Name Generator - Free Online | CalcTools",
  description: "Find the perfect baby name with meanings from cultures worldwide",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
