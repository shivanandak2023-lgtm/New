import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Superannuation Calculator - Free Online | CalcTools",
  description: "Project your Australian super balance at retirement with employer contributions",
  alternates: { canonical: "https://icalctools.com/tools/australia-super-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
