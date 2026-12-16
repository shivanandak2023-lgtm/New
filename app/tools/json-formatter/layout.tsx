import { Metadata } from "next";

export const metadata: Metadata = {
  title: "JSON Formatter - Free Online | CalcTools",
  description: "Format, validate, and beautify JSON data",
  alternates: { canonical: "https://icalctools.com/tools/json-formatter" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
