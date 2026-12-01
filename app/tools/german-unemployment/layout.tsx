import { Metadata } from "next";

export const metadata: Metadata = {
  title: "German Unemployment Benefit Calculator - Free Online | CalcTools",
  description: "ALG I Rechner — calculate Arbeitslosengeld I with tax class, children bonus, and duration",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
