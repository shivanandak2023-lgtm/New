import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Spin the Wheel - Free Online | CalcTools",
  description: "Custom spinning wheel for random decisions with smooth animation",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
