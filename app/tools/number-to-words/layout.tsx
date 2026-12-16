import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Number to Words - Free Online | CalcTools",
  description: "Convert numbers to English words with Indian numbering and currency support",
  alternates: { canonical: "https://icalctools.com/tools/number-to-words" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
