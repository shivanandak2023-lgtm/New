import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Volume Calculator - Free Online | CalcTools",
  description: "Calculate volume of cube, cylinder, sphere, cone, and more shapes",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
