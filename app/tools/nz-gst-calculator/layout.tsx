import { Metadata } from "next";

export const metadata: Metadata = {
  title: "NZ GST Calculator - Free Online | CalcTools",
  description: "Add or remove 15% GST for New Zealand goods and services",
  alternates: { canonical: "https://icalctools.com/tools/nz-gst-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
