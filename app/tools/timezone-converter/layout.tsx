import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Time Zone Converter - Free Online | CalcTools",
  description: "Convert time between different time zones worldwide",
  alternates: { canonical: "https://icalctools.com/tools/timezone-converter" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
