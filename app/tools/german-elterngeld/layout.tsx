import { Metadata } from "next";

export const metadata: Metadata = {
  title: "German Parental Allowance Calculator - Free Online | CalcTools",
  description: "Elterngeldrechner — calculate Basiselterngeld or ElterngeldPlus based on net income",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
