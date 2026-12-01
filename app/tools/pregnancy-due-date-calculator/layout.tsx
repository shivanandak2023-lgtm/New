import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pregnancy Due Date Calculator - Free Online | CalcTools",
  description: "Calculate your baby's due date based on last period or conception date",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
