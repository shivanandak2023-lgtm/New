import { Metadata } from "next";

export const metadata: Metadata = {
  title: "UAE Gratuity Calculator - Free Online | CalcTools",
  description: "Calculate UAE end of service gratuity (EOSB) for limited and unlimited contracts",
  alternates: { canonical: "https://icalctools.com/tools/uae-gratuity-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
