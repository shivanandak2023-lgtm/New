import { Metadata } from "next";

export const metadata: Metadata = {
  title: "CPP Calculator (Canada) - Free Online | CalcTools",
  description: "Calculate Canada Pension Plan contributions and retirement benefits",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
