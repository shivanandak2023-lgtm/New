import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gravel Calculator - Free Online | CalcTools",
  description: "Calculate cubic yards, tons, and bags of gravel needed",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
