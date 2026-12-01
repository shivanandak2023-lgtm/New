import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Concrete Calculator - Free Online | CalcTools",
  description: "Calculate how much concrete you need in cubic yards and bags",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
