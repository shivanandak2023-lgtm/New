import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dog Age Calculator - Free Online | CalcTools",
  description: "Calculate your dog's age in human years based on breed size. Modern dog age calculator with life stage guide and health tips.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
