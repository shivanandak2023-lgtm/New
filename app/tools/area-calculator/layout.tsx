import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Area Calculator - Free Online | CalcTools",
  description: "Calculate area of rectangle, circle, triangle, and more shapes",
  alternates: { canonical: "https://icalctools.com/tools/area-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
