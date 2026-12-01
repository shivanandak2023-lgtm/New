import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Roth IRA Calculator - Free Online | CalcTools",
  description: "Calculate tax-free retirement growth and Roth vs Traditional IRA",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
