import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dog Age Calculator - Free Online | CalcTools",
  description: "Convert dog years to human years based on breed size",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
