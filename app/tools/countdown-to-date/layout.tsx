import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Countdown to Date - Free Online | CalcTools",
  description: "Live countdown timer to any date with presets for New Year, Christmas, and more",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
