import { Metadata } from "next";
export const metadata: Metadata = {
  title: "TDEE Calculator - Free Online | CalcTools",
  description: "Calculate your Total Daily Energy Expenditure with 3 formulas. Free TDEE calculator with macro breakdown and calorie targets.",
};
export default function Layout({ children }: { children: React.ReactNode }) { return <>{children}</>; }
