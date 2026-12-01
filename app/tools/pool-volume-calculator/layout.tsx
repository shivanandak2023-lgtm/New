import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pool Volume Calculator - Free Online | CalcTools",
  description: "Calculate swimming pool volume in gallons with chemical and fill time estimates",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
