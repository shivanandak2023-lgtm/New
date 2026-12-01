import { Metadata } from "next";

export const metadata: Metadata = {
  title: "UK Inheritance Tax Calculator - Free Online | CalcTools",
  description: "Calculate UK Inheritance Tax with nil-rate band, residence nil-rate band, and taper relief on gifts",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
