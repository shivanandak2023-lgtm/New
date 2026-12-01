import { Metadata } from "next";

export const metadata: Metadata = {
  title: "SIP Calculator - Free Online | CalcTools",
  description: "Calculate returns on your Systematic Investment Plan (SIP)",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
