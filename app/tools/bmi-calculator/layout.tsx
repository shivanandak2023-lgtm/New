import { Metadata } from "next";

export const metadata: Metadata = {
  title: "BMI Calculator - Free Online | CalcTools",
  description: "Calculate your Body Mass Index and check your health category",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
