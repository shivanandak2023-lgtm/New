import { Metadata } from "next";

export const metadata: Metadata = {
  title: "UK Universal Credit Calculator 2024/25 - Free Online | CalcTools",
  description: "Calculate your UK Universal Credit entitlement with housing, children, and income",
  alternates: { canonical: "https://icalctools.com/tools/uk-universal-credit" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
