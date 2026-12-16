import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Feet to Meters Converter - Free Online | CalcTools",
  description: "Convert feet to meters and meters to feet with inches support",
  alternates: { canonical: "https://icalctools.com/tools/feet-to-meters" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
