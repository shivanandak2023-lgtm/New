import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign PDF - Add Signature to PDF Free | CalcTools",
  description: "Sign PDF documents online for free. Draw, type, or upload your signature and place it on any page. No signup needed.",
  alternates: { canonical: "https://icalctools.com/tools/sign-pdf" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
