import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Body Fat Calculator - Free Online | CalcTools",
  description: "Calculate your body fat percentage using the US Navy method. Free online body fat calculator with body composition analysis.",
  alternates: { canonical: "https://icalctools.com/tools/body-fat-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
