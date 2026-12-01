import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Calorie Calculator - Free Online | CalcTools",
  description: "Calculate daily calorie needs based on age, weight, height, and activity level",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
