import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hourly to Salary Converter - Free Online | CalcTools",
  description: "Convert hourly wage to annual salary and vice versa",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/hourly-to-salary-converter" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
