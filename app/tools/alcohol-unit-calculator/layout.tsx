import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Alcohol Unit Calculator - Free Online | CalcTools",
  description: "Calculate UK alcohol units and calories for your drinks. Free alcohol unit calculator with NHS weekly limit tracking.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
