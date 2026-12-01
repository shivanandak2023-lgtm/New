import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Square Footage Calculator - Free Online | CalcTools",
  description: "Calculate square footage of rooms, floors, and land area",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
