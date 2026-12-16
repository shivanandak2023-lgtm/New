import { Metadata } from "next";

export const metadata: Metadata = {
  title: "RRSP Calculator - Free Online | CalcTools",
  description: "Project Canadian RRSP retirement savings growth and tax savings",
  alternates: { canonical: "https://icalctools.com/tools/canada-rrsp-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
