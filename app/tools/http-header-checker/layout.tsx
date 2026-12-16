import { Metadata } from "next";

export const metadata: Metadata = {
  title: "HTTP Header Checker - Free Online | CalcTools",
  description: "Inspect HTTP response headers and generate curl commands for analysis",
  alternates: { canonical: "https://icalctools.com/tools/http-header-checker" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
