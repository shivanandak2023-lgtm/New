import { Metadata } from "next";

export const metadata: Metadata = {
  title: "GST Calculator - Free Online | CalcTools",
  description: "Calculate GST amount and total price with CGST & SGST breakdown",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/gst-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
