import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ovulation Calculator - Free Online | CalcTools",
  description: "Track your fertile window and ovulation date",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
