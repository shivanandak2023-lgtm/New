import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cm to Inches Converter - Free Online | CalcTools",
  description: "Convert centimeters to inches and inches to centimeters",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/cm-to-inches" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
