import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Time Card Calculator - Free Online | CalcTools",
  description: "Calculate work hours and overtime from clock in/out times",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
