import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Paycheck Calculator by State - Free Online | CalcTools",
  description: "Calculate take-home pay after federal and state taxes",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
