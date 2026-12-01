import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mulch Calculator - Free Online | CalcTools",
  description: "Calculate cubic yards and bags of mulch needed",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
