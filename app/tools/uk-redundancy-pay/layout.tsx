import { Metadata } from "next";

export const metadata: Metadata = {
  title: "UK Redundancy Pay Calculator - Free Online | CalcTools",
  description: "Calculate UK statutory redundancy pay based on age, years of service, and weekly pay. Includes notice period calculation.",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/uk-redundancy-pay" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
