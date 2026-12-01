import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Saudi Arabia VAT Calculator - Free Online | CalcTools",
  description: "Calculate Saudi Arabia 15% VAT on any amount in SAR with EN/AR support",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
