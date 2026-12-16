import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Soil Calculator - Free Online | CalcTools",
  description: "Calculate how much topsoil, garden soil, or compost you need in cubic yards and bags",
  alternates: { canonical: "https://icalctools.com/tools/soil-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
