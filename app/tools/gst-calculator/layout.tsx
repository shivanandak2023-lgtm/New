import { Metadata } from "next";

export const metadata: Metadata = {
  title: "GST Calculator - Free Online | CalcTools",
  description: "Calculate GST amount and total price with CGST & SGST breakdown",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
