import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Steps to KM Converter - Free Online | CalcTools",
  description: "Convert steps to kilometers, miles, and calories burned with goal tracking",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/steps-to-km" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
